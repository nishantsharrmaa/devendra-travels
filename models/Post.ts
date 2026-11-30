import mongoose, { Model, Schema } from 'mongoose';

export type PostStatus = 'draft' | 'scheduled' | 'published';

export interface CoverImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface PostRecord {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: CoverImage;
  category: string;
  tags: string[];
  status: PostStatus;
  publishedAt?: Date;
  author: { id: string; name: string };
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  canonicalUrl?: string;
  noIndex: boolean;
  readingTimeMinutes: number;
  wordCount: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const CoverImageSchema = new Schema<CoverImage>(
  {
    url: { type: String, required: true },
    alt: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { _id: false }
);

const PostSchema = new Schema<PostRecord>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    excerpt: { type: String, trim: true, maxlength: 320, default: '' },
    content: { type: String, required: true },
    coverImage: { type: CoverImageSchema },
    category: { type: String, trim: true, default: 'Travel Guide' },
    tags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'published'],
      default: 'draft',
      index: true,
    },
    publishedAt: { type: Date, index: true },
    author: {
      id: { type: String, required: true },
      name: { type: String, required: true },
    },
    seoTitle: { type: String, maxlength: 60, trim: true },
    metaDescription: { type: String, maxlength: 160, trim: true },
    focusKeyword: { type: String, trim: true },
    canonicalUrl: { type: String, trim: true },
    noIndex: { type: Boolean, default: false },
    readingTimeMinutes: { type: Number, default: 1 },
    wordCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

PostSchema.index({ status: 1, publishedAt: -1 });
PostSchema.pre('validate', function computeReadingStats() {
  const text = this.content.replace(/<[^>]*>/g, ' ').trim();
  const words = text.split(/\s+/).filter(Boolean);
  this.wordCount = words.length;
  this.readingTimeMinutes = Math.max(1, Math.ceil(words.length / 200));
});

const Post: Model<PostRecord> =
  (mongoose.models.Post as Model<PostRecord> | undefined) ??
  mongoose.model<PostRecord>('Post', PostSchema);

export default Post;
