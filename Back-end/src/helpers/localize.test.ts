import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import { localize } from './localize';

describe('localize', () => {
  it('chọn đúng ngôn ngữ cho field {vi, en}', () => {
    expect(localize({ title: { vi: 'Xin chào', en: 'Hello' } }, 'en')).toEqual({ title: 'Hello' });
    expect(localize({ title: { vi: 'Xin chào', en: 'Hello' } }, 'vi')).toEqual({ title: 'Xin chào' });
  });

  it('fallback về tiếng Việt khi bản dịch rỗng', () => {
    expect(localize({ title: { vi: 'Xin chào', en: '' } }, 'en')).toEqual({ title: 'Xin chào' });
  });

  it('giữ nguyên ObjectId và Date để JSON serialize đúng', () => {
    const id = new mongoose.Types.ObjectId();
    const date = new Date('2026-01-01T00:00:00Z');
    const out = localize({ _id: id, createdAt: date, items: [{ _id: id, name: { vi: 'a', en: 'b' } }] }, 'en');
    expect(JSON.parse(JSON.stringify(out))).toEqual({
      _id: id.toHexString(),
      createdAt: '2026-01-01T00:00:00.000Z',
      items: [{ _id: id.toHexString(), name: 'b' }],
    });
  });
});
