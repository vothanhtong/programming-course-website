import mongoose, { Document, Schema, Types } from 'mongoose';

// Localized string type for Vietnamese and English translations
export type LocalizedString = { vi: string; en: string };

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export interface IInstructor {
  name: LocalizedString;
  avatar: string;
  bio: string;
}

export interface ICourse extends Document {
  title: LocalizedString;
  slug: string;
  description: LocalizedString;
  shortDescription: LocalizedString;
  thumbnail: string;
  previewVideo: string;
  price: number;
  salePrice: number | null;
  category: Types.ObjectId;
  instructor: IInstructor;
  level: CourseLevel;
  language: string;
  requirements: LocalizedString[];
  outcomes: LocalizedString[];
  tags: string[];
  totalLessons: number;
  totalDuration: number;
  enrollmentCount: number;
  rating: number;
  ratingCount: number;
  isFeatured: boolean;
  isPublished: boolean;
  isFree: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    title: { vi: { type: String, required: true, default: '' }, en: { type: String, default: '' } },
    slug:             { type: String, required: true, trim: true, unique: true, lowercase: true },
    description: { vi: { type: String, default: '' }, en: { type: String, default: '' } },
    shortDescription: { vi: { type: String, default: '' }, en: { type: String, default: '' } },
    thumbnail:        { type: String, default: '' },
    previewVideo:     { type: String, default: '' },
    price:            { type: Number, required: true, default: 0, min: 0 },
    salePrice:        { type: Number, default: null, min: 0 },
    category:         { type: Schema.Types.ObjectId, ref: 'category', required: true },
    instructor: {
      name: { vi: { type: String, default: '' }, en: { type: String, default: '' } },
      avatar: { type: String, default: '' },
      bio:    { type: String, default: '' },
    },
    level:           { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    language:        { type: String, default: 'Tiếng Việt' },
    requirements:    [{ vi: { type: String, default: '' }, en: { type: String, default: '' } }],
    outcomes:        [{ vi: { type: String, default: '' }, en: { type: String, default: '' } }],
    tags:            [{ type: String }],
    totalLessons:    { type: Number, default: 0, min: 0 },
    totalDuration:   { type: Number, default: 0, min: 0 },
    enrollmentCount: { type: Number, default: 0, min: 0 },
    rating:          { type: Number, default: 0, min: 0, max: 5 },
    ratingCount:     { type: Number, default: 0, min: 0 },
    isFeatured:      { type: Boolean, default: false },
    isPublished:     { type: Boolean, default: false },
    isFree:          { type: Boolean, default: false },
  },
  { timestamps: true }
);

courseSchema.index({ category: 1, isPublished: 1 });
courseSchema.index({ isFeatured: 1, isPublished: 1 });
courseSchema.index({ tags: 1 });
courseSchema.index({ title: 'text' }, { default_language: 'none', language_override: 'mongoLanguage' });

export default mongoose.model<ICourse>('course', courseSchema, 'courses');
