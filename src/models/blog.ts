import mongoose, { Schema, type Model, type Document } from "mongoose";
import { LocalizedTextSchema } from "./shared";

export const BLOG_STATUSES = ["draft", "published"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export interface IBlogCategory extends Document {
  name: { en: string; bn: string };
  slug: string;
  description: { en: string; bn: string };
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BlogCategorySchema = new Schema<IBlogCategory>(
  {
    name: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: LocalizedTextSchema, default: () => ({}) },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

BlogCategorySchema.index({ isActive: 1, displayOrder: 1 });

export interface IBlog extends Document {
  title: { en: string; bn: string };
  slug: string;
  categorySlug: string;
  categoryName: { en: string; bn: string };
  featuredImage: string;
  imageAlt: { en: string; bn: string };
  shortDescription: { en: string; bn: string };
  contentHtml: { en: string; bn: string };
  authorName: string;
  tags: string[];
  publishedAt: Date;
  isFeatured: boolean;
  status: BlogStatus;
  seoMetaTitle: { en: string; bn: string };
  seoMetaDescription: { en: string; bn: string };
  ogImage: string;
  readingTimeMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: LocalizedTextSchema, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    categorySlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    categoryName: { type: LocalizedTextSchema, default: () => ({}) },
    featuredImage: { type: String, default: "/images/demo/hero-tours.webp", trim: true },
    imageAlt: { type: LocalizedTextSchema, default: () => ({}) },
    shortDescription: { type: LocalizedTextSchema, default: () => ({}) },
    contentHtml: { type: LocalizedTextSchema, default: () => ({}) },
    authorName: { type: String, default: "Shukran & SEPARA Editorial Team", trim: true },
    tags: [{ type: String, trim: true }],
    publishedAt: { type: Date, default: () => new Date(), index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    status: { type: String, enum: BLOG_STATUSES, default: "draft", index: true },
    seoMetaTitle: { type: LocalizedTextSchema, default: () => ({}) },
    seoMetaDescription: { type: LocalizedTextSchema, default: () => ({}) },
    ogImage: { type: String, default: "", trim: true },
    readingTimeMinutes: { type: Number, default: 3, min: 1 },
  },
  { timestamps: true }
);

BlogSchema.index({ status: 1, publishedAt: -1 });
BlogSchema.index({ status: 1, isFeatured: -1, publishedAt: -1 });
BlogSchema.index({ categorySlug: 1, status: 1, publishedAt: -1 });
BlogSchema.index({
  "title.en": "text",
  "title.bn": "text",
  "shortDescription.en": "text",
  "shortDescription.bn": "text",
  tags: "text",
});

export const BlogCategory: Model<IBlogCategory> =
  mongoose.models.BlogCategory || mongoose.model<IBlogCategory>("BlogCategory", BlogCategorySchema);

export const Blog: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", BlogSchema);
