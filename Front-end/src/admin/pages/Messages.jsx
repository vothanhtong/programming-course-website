import React, { useEffect, useState, useRef } from 'react';
import { Input, Button, Tooltip, message as antdMsg, Modal } from 'antd';
import {
  SearchOutlined, SendOutlined, PhoneOutlined, MailOutlined,
  MoreOutlined, DeleteOutlined, InfoCircleOutlined, UserOutlined
} from '@ant-design/icons';
import adminApi from '../api/adminApi';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';

dayjs.extend(relativeTime);
dayjs.locale('vi');

const { TextArea } = Input;

// ── Theme constants (Haze Dashboard Dark) ─────────────
const THEME = {
  bgSide: '#151c2c',
  bgMain: '#0f1523',
  border: 'rgba(255,255,255,0.08)',
  textMain: '#f1f5f9',
  textMuted: '#94a3b8',
  primary: '#10b981', // Green like in the image
  bubbleAdmin: '#059669', // Darker green for bubbles
  bubbleUser: '#1e293b', // Slate for user bubbles
  hoverSide: 'rgba(255,255,255,0.05)',
  activeSide: 'rgba(16, 185, 129, 0.1)',
};

// ── Shared components ─────────────────────────────────
const Avatar = ({ name, isOnline, size = 40 }) => (
  <div style={{ position: 'relative', flexShrink: 0 }}>
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontWeight: 600, fontSize: size * 0.4
    }}>
      {name ? name[0].toUpperCase() : 'U'}
    </div>
    {isOnline && (
      <div style={{
        position: 'absolute', bottom: 0, right: 0,
        width: size * 0.25, height: size * 0.25, borderRadius: '50%',
        background: '#10b981', border: `2px solid ${THEME.bgSide}`
      }} />
    )}
  </div>
);

// ── Main Chat Dashboard ───────────────────────────────
const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all, unread
  
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);
  
  const chatEndRef = useRef(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      // Get a large chunk to act as a local contact list
      const res = await adminApi.getMessages({ page: 1, perPage: 100 });
      setMessages(res.messages || []);
    } catch {
      antdMsg.error('Không thể tải danh sách liên hệ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  // Scroll to bottom when selecting a chat
  useEffect(() => {
    if (selectedMsg) {
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [selectedMsg]);

  const handleSelectChat = async (record) => {
    setSelectedMsg(record);
    setReplyText(record.adminReply || '');
    if (!record.isRead) {
      try {
        await adminApi.markMessageRead(record._id);
        // Update local state without refetching all
        setMessages(prev => prev.map(m => m._id === record._id ? { ...m, isRead: true } : m));
        setSelectedMsg(prev => ({ ...prev, isRead: true }));
      } catch {}
    }
  };

  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    setReplying(true);
    try {
      const res = await adminApi.replyMessage(selectedMsg._id, replyText.trim());
      antdMsg.success('Đã gửi phản hồi');
      const updatedMsg = res.data;
      setSelectedMsg(updatedMsg);
      setMessages(prev => prev.map(m => m._id === updatedMsg._id ? updatedMsg : m));
      setReplyText('');
    } catch (err) {
      antdMsg.error(err?.message || 'Không thể gửi phản hồi');
    } finally {
      setReplying(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  };

  const handleDelete = (id) => {
    Modal.confirm({
      title: 'Xóa cuộc hội thoại',
      content: 'Bạn có chắc chắn muốn xóa toàn bộ tin nhắn với người dùng này?',
      okText: 'Xóa', cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await adminApi.deleteMessage(id);
          antdMsg.success('Đã xóa cuộc hội thoại');
          setMessages(prev => prev.filter(m => m._id !== id));
          if (selectedMsg?._id === id) setSelectedMsg(null);
        } catch {
          antdMsg.error('Không thể xóa cuộc hội thoại');
        }
      },
    });
  };

  const filteredMessages = messages.filter(m => {
    const matchSearch = m.name?.toLowerCase().includes(search.toLowerCase()) || 
                        m.email?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'unread' ? !m.isRead : true;
    return matchSearch && matchFilter;
  });

  return (
    <div style={{
      display: 'flex',
      height: 'calc(100vh - 112px)', // Assuming header is 64px and padding is 24px top/bottom (112px)
      background: THEME.bgMain,
      borderRadius: 16,
      border: `1px solid ${THEME.border}`,
      overflow: 'hidden',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      minWidth: 0,
    }}>
      {/* ── Left Sidebar (Contacts) ── */}
      <div style={{
        width: 'clamp(260px, 35%, 340px)',
        flexShrink: 0,
        background: THEME.bgSide,
        borderRight: `1px solid ${THEME.border}`,
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}>
        {/* Header */}
        <div style={{ padding: '20px 16px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ color: THEME.textMain, fontSize: 20, fontWeight: 700, margin: 0 }}>Chat</h2>
            <div style={{ display: 'flex', gap: 4 }}>
              <Button type="text" style={{ color: THEME.textMuted }} icon={<MoreOutlined />} />
            </div>
          </div>
          
          <Input
            prefix={<SearchOutlined style={{ color: THEME.textMuted }} />}
            placeholder="Tìm kiếm..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: `1px solid ${THEME.border}`,
              borderRadius: 20,
              color: THEME.textMain,
            }}
          />
        </div>

        {/* Contact List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 12px' }}>
          {filteredMessages.map(msg => {
            const isActive = selectedMsg?._id === msg._id;
            return (
              <div
                key={msg._id}
                onClick={() => handleSelectChat(msg)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '12px',
                  borderRadius: 12,
                  cursor: 'pointer',
                  background: isActive ? THEME.activeSide : 'transparent',
                  marginBottom: 4,
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = THEME.hoverSide; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
              >
                <Avatar name={msg.name} isOnline={!msg.isRead} />
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <span style={{ 
                      color: THEME.textMain, fontSize: 14, fontWeight: isActive ? 600 : 500, 
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, paddingRight: 8
                    }}>
                      {msg.name}
                    </span>
                    <span style={{ color: isActive ? THEME.primary : THEME.textMuted, fontSize: 11, flexShrink: 0, whiteSpace: 'nowrap' }}>
                      {dayjs(msg.createdAt).fromNow(true)}
                    </span>
                  </div>
                  <div style={{
                    color: !msg.isRead ? THEME.textMain : THEME.textMuted,
                    fontSize: 13,
                    fontWeight: !msg.isRead ? 600 : 400,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {msg.message}
                  </div>
                </div>

                {!msg.isRead && (
                  <div style={{
                    width: 18, height: 18, borderRadius: '50%',
                    background: THEME.primary, color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: 700, flexShrink: 0
                  }}>1</div>
                )}
              </div>
            );
          })}
          {filteredMessages.length === 0 && (
            <div style={{ textAlign: 'center', color: THEME.textMuted, marginTop: 40, fontSize: 14 }}>
              Không tìm thấy cuộc trò chuyện nào
            </div>
          )}
        </div>
      </div>

      {/* ── Right Pane (Chat View) ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: THEME.bgMain }}>
        {selectedMsg ? (
          <>
            {/* Header */}
            <div style={{
              height: 72,
              borderBottom: `1px solid ${THEME.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0 24px',
              background: 'rgba(21,28,44,0.5)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, paddingRight: 16 }}>
                <Avatar name={selectedMsg.name} isOnline={true} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ 
                    color: THEME.textMain, fontSize: 16, fontWeight: 600, 
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' 
                  }}>
                    {selectedMsg.name}
                  </div>
                  <div style={{ color: THEME.primary, fontSize: 13 }}>Đang trực tuyến</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 16 }}>
                <Tooltip title={selectedMsg.email}>
                  <Button type="text" icon={<MailOutlined />} style={{ color: THEME.textMuted }} href={`mailto:${selectedMsg.email}`} />
                </Tooltip>
                {selectedMsg.phone && (
                  <Tooltip title={selectedMsg.phone}>
                    <Button type="text" icon={<PhoneOutlined />} style={{ color: THEME.textMuted }} href={`tel:${selectedMsg.phone}`} />
                  </Tooltip>
                )}
                <Tooltip title="Xóa cuộc trò chuyện">
                  <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(selectedMsg._id)} />
                </Tooltip>
              </div>
            </div>

            {/* Chat Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <span style={{
                  background: 'rgba(255,255,255,0.05)', color: THEME.textMuted,
                  padding: '4px 12px', borderRadius: 12, fontSize: 12
                }}>
                  {dayjs(selectedMsg.createdAt).format('DD MMMM, YYYY')}
                </span>
              </div>

              {/* User Bubble */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 24, maxWidth: '80%' }}>
                <Avatar name={selectedMsg.name} size={36} />
                <div>
                  <div style={{ color: THEME.textMuted, fontSize: 12, marginBottom: 6, marginLeft: 4 }}>
                    {selectedMsg.name} • {dayjs(selectedMsg.createdAt).format('HH:mm')}
                  </div>
                  <div style={{
                    background: THEME.bubbleUser,
                    color: THEME.textMain,
                    padding: '12px 16px',
                    borderRadius: '0 16px 16px 16px',
                    fontSize: 15,
                    lineHeight: 1.5,
                    border: `1px solid ${THEME.border}`,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word'
                  }}>
                    {selectedMsg.message}
                  </div>
                </div>
              </div>

              {/* Admin Bubble */}
              {selectedMsg.adminReply && (
                <div style={{ display: 'flex', gap: 12, marginBottom: 24, maxWidth: '80%', alignSelf: 'flex-end', marginLeft: 'auto', flexDirection: 'row-reverse' }}>
                  <Avatar name="Admin" size={36} isOnline={false} />
                  <div>
                    <div style={{ color: THEME.textMuted, fontSize: 12, marginBottom: 6, marginRight: 4, textAlign: 'right' }}>
                      Admin • {dayjs(selectedMsg.repliedAt || Date.now()).format('HH:mm')}
                    </div>
                    <div style={{
                      background: THEME.bubbleAdmin,
                      color: '#fff',
                      padding: '12px 16px',
                      borderRadius: '16px 0 16px 16px',
                      fontSize: 15,
                      lineHeight: 1.5,
                      boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word'
                    }}>
                      {selectedMsg.adminReply}
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={chatEndRef} />
            </div>

            {/* Input Area */}
            <div style={{
              padding: '20px 24px',
              borderTop: `1px solid ${THEME.border}`,
              background: 'rgba(21,28,44,0.5)',
            }}>
              {selectedMsg.adminReply && (
                <div style={{ color: THEME.textMuted, fontSize: 12, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <InfoCircleOutlined /> Bạn đã phản hồi tin nhắn này. Gửi nội dung mới sẽ ghi đè nội dung cũ.
                </div>
              )}
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
                <TextArea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="Type a message..."
                  autoSize={{ minRows: 1, maxRows: 5 }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendReply();
                    }
                  }}
                  style={{
                    flex: 1,
                    background: 'rgba(255,255,255,0.05)',
                    border: `1px solid ${THEME.border}`,
                    color: THEME.textMain,
                    borderRadius: 20,
                    padding: '10px 16px',
                    resize: 'none',
                    fontSize: 15,
                  }}
                />
                <Button
                  type="primary"
                  shape="circle"
                  icon={<SendOutlined />}
                  loading={replying}
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                  style={{
                    background: THEME.primary,
                    borderColor: THEME.primary,
                    width: 44,
                    height: 44,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                  }}
                />
              </div>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: THEME.textMuted }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'rgba(255,255,255,0.02)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 20
            }}>
              <MessageOutlined style={{ fontSize: 32, opacity: 0.5 }} />
            </div>
            <h3 style={{ color: THEME.textMain, fontSize: 20, margin: '0 0 8px' }}>Chat Dashboard</h3>
            <p style={{ margin: 0 }}>Chọn một tin nhắn từ danh sách bên trái để bắt đầu</p>
          </div>
        )}
      </div>

      <style>{`
        /* Override Antd Input defaults */
        .ant-input::placeholder { color: rgba(255,255,255,0.3) !important; }
        .ant-input:focus, .ant-input-focused { 
          box-shadow: none !important;
          border-color: ${THEME.primary} !important;
        }
        /* Custom scrollbar for chat */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>
    </div>
  );
};

// Added MessageOutlined for the empty state
import { MessageOutlined } from '@ant-design/icons';

export default Messages;
