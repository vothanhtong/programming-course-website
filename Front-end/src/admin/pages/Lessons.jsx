import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Table, Button, Space, Modal, Form, Input, InputNumber, Select, Switch,
  Typography, Popconfirm, message, Card, Row, Col, Tooltip, Tag, Empty,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, PlayCircleOutlined, MinusCircleOutlined } from '@ant-design/icons';
import adminApi from '../api/adminApi';

const { Title, Text } = Typography;
const { TextArea } = Input;

const pickLang = (v) => (v && typeof v === 'object' ? v.vi || v.en || '' : v || '');
const toLocalized = (v) => (v && typeof v === 'object' ? { vi: v.vi || '', en: v.en || '' } : { vi: v || '', en: v || '' });

/** Chuẩn hóa payload gửi lên API (khớp lessonSchema ở backend) */
const toPayload = (values, courseId) => ({
  courseId,
  title: { vi: values.title?.vi?.trim() || '', en: values.title?.en?.trim() || '' },
  description: { vi: values.description?.vi || '', en: values.description?.en || '' },
  videoUrl: values.videoUrl?.trim() || '',
  duration: Number(values.duration) || 0,
  order: Number(values.order) || 1,
  isFree: !!values.isFree,
  isPublished: !!values.isPublished,
  resources: (values.resources || []).filter((r) => r?.url),
});

const Lessons = () => {
  const [params, setParams] = useSearchParams();
  const courseId = params.get('courseId') || '';
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    adminApi.getCourses({ page: 1, perPage: 100 })
      .then((res) => setCourses(res.courses || []))
      .catch(() => message.error('Không thể tải danh sách khóa học'));
  }, []);

  const fetchLessons = useCallback(async () => {
    if (!courseId) { setLessons([]); return; }
    setLoading(true);
    try {
      const res = await adminApi.getLessons(courseId);
      setLessons(res.lessons || []);
    } catch {
      message.error('Không thể tải bài học');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => { fetchLessons(); }, [fetchLessons]);

  const openAdd = () => {
    setEditing(null);
    form.resetFields();
    const nextOrder = lessons.reduce((m, l) => Math.max(m, l.order || 0), 0) + 1;
    form.setFieldsValue({ order: nextOrder, duration: 10, isFree: false, isPublished: true, resources: [] });
    setModalOpen(true);
  };

  const openEdit = (lesson) => {
    setEditing(lesson);
    form.setFieldsValue({
      ...lesson,
      title: toLocalized(lesson.title),
      description: toLocalized(lesson.description),
      resources: lesson.resources || [],
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = toPayload(values, courseId);
      if (editing) {
        await adminApi.updateLesson(editing._id, payload);
        message.success('Đã cập nhật bài học');
      } else {
        await adminApi.addLesson(payload);
        message.success('Đã thêm bài học');
      }
      setModalOpen(false);
      fetchLessons();
    } catch (err) {
      message.error(err?.message || 'Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  const togglePublished = async (lesson, isPublished) => {
    try {
      await adminApi.updateLesson(lesson._id, toPayload({ ...lesson, title: toLocalized(lesson.title), description: toLocalized(lesson.description), isPublished }, courseId));
      setLessons((prev) => prev.map((l) => (l._id === lesson._id ? { ...l, isPublished } : l)));
    } catch (err) {
      message.error(err?.message || 'Cập nhật thất bại');
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteLesson(id);
      message.success('Đã xóa bài học');
      fetchLessons();
    } catch { message.error('Xóa thất bại'); }
  };

  const columns = [
    { title: '#', dataIndex: 'order', width: 60, sorter: (a, b) => a.order - b.order, defaultSortOrder: 'ascend' },
    {
      title: 'Bài học', key: 'title',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{pickLang(r.title)}</div>
          {r.title?.en && r.title.en !== r.title.vi && <Text type="secondary" style={{ fontSize: 12 }}>EN: {r.title.en}</Text>}
        </div>
      ),
    },
    { title: 'Thời lượng', dataIndex: 'duration', width: 110, render: (v) => `${v || 0} phút` },
    {
      title: 'Video', dataIndex: 'videoUrl', width: 90,
      render: (v) => (v
        ? <Tooltip title={v}><a href={v} target="_blank" rel="noopener noreferrer"><PlayCircleOutlined style={{ fontSize: 18 }} /></a></Tooltip>
        : <Tag>Chưa có</Tag>),
    },
    { title: 'Học thử', dataIndex: 'isFree', width: 90, render: (v) => (v ? <Tag color="green">Miễn phí</Tag> : <Tag>Trả phí</Tag>) },
    {
      title: 'Xuất bản', dataIndex: 'isPublished', width: 100,
      render: (v, r) => <Switch size="small" checked={v} onChange={(checked) => togglePublished(r, checked)} />,
    },
    {
      title: 'Hành động', key: 'action', width: 110,
      render: (_, r) => (
        <Space>
          <Tooltip title="Chỉnh sửa"><Button icon={<EditOutlined />} size="small" onClick={() => openEdit(r)} /></Tooltip>
          <Popconfirm title="Xóa bài học này?" onConfirm={() => handleDelete(r._id)} okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}>
            <Tooltip title="Xóa"><Button icon={<DeleteOutlined />} size="small" danger /></Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const totalMinutes = lessons.filter((l) => l.isPublished).reduce((s, l) => s + (l.duration || 0), 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
        <Title level={4} style={{ margin: 0 }}>Quản lý bài học</Title>
        <Space wrap>
          <Select
            showSearch
            placeholder="Chọn khóa học"
            style={{ minWidth: 280 }}
            value={courseId || undefined}
            onChange={(v) => setParams(v ? { courseId: v } : {})}
            optionFilterProp="label"
            options={courses.map((c) => ({ value: c._id, label: pickLang(c.title) }))}
          />
          <Button type="primary" icon={<PlusOutlined />} disabled={!courseId} onClick={openAdd} style={{ borderRadius: 8 }}>
            Thêm bài học
          </Button>
        </Space>
      </div>

      <Card style={{ borderRadius: 12, border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        {!courseId ? (
          <Empty description="Chọn một khóa học để quản lý bài học" />
        ) : (
          <>
            <div style={{ marginBottom: 12 }}>
              <Text type="secondary">
                {lessons.length} bài · {lessons.filter((l) => l.isPublished).length} đã xuất bản · tổng {totalMinutes} phút
              </Text>
            </div>
            <Table columns={columns} dataSource={lessons} rowKey="_id" loading={loading} pagination={false} scroll={{ x: 'max-content' }} />
          </>
        )}
      </Card>

      <Modal
        title={editing ? 'Chỉnh sửa bài học' : 'Thêm bài học mới'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width="100%"
        style={{ maxWidth: 760, top: 20 }}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name={['title', 'vi']} label="Tiêu đề (VI)" rules={[{ required: true, min: 2, message: 'Tiêu đề ít nhất 2 ký tự' }]}>
                <Input placeholder="VD: Giới thiệu về React Hooks" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name={['title', 'en']} label="Title (EN)">
                <Input placeholder="e.g. Introduction to React Hooks" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="videoUrl"
            label="Link video"
            extra="Hỗ trợ YouTube, Vimeo hoặc link file .mp4"
            rules={[{ pattern: /^(https?:\/\/|\/uploads\/)/i, message: 'Link phải bắt đầu bằng http(s)://' }]}
          >
            <Input placeholder="https://www.youtube.com/watch?v=..." />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={12} md={6}>
              <Form.Item name="order" label="Thứ tự" rules={[{ required: true }]}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="duration" label="Thời lượng (phút)">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="isFree" label="Cho học thử" valuePropName="checked"><Switch /></Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="isPublished" label="Xuất bản" valuePropName="checked"><Switch /></Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name={['description', 'vi']} label="Mô tả (VI)"><TextArea rows={4} /></Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name={['description', 'en']} label="Description (EN)"><TextArea rows={4} /></Form.Item>
            </Col>
          </Row>

          <Text strong>Tài liệu đính kèm</Text>
          <Form.List name="resources">
            {(fields, { add, remove }) => (
              <div style={{ marginTop: 8 }}>
                {fields.map(({ key, name, ...rest }) => (
                  <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline" wrap>
                    <Form.Item {...rest} name={[name, 'name']} style={{ marginBottom: 0 }}><Input placeholder="Tên tài liệu" /></Form.Item>
                    <Form.Item {...rest} name={[name, 'url']} style={{ marginBottom: 0 }} rules={[{ required: true, message: 'Nhập URL' }]}>
                      <Input placeholder="https://..." style={{ width: 260 }} />
                    </Form.Item>
                    <Form.Item {...rest} name={[name, 'type']} style={{ marginBottom: 0 }} initialValue="link">
                      <Select style={{ width: 100 }} options={[{ value: 'link' }, { value: 'pdf' }, { value: 'zip' }, { value: 'other' }]} />
                    </Form.Item>
                    <MinusCircleOutlined onClick={() => remove(name)} />
                  </Space>
                ))}
                <Button type="dashed" onClick={() => add({ type: 'link' })} icon={<PlusOutlined />}>Thêm tài liệu</Button>
              </div>
            )}
          </Form.List>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
            <Button onClick={() => setModalOpen(false)}>Hủy</Button>
            <Button type="primary" htmlType="submit" loading={saving}>{editing ? 'Lưu thay đổi' : 'Thêm mới'}</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Lessons;
