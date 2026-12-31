import mongoose, { Model, Schema } from "mongoose";

export interface IArticle {
  slug: string;
  secondaryTitle?: string;
  title: string;
  category: string;
  categories?: string[];
  categoryHref: string;
  district?: string;
  section: string;
  image: string;
  imageFileId?: string;
  imageAlt: string;
  caption: string;
  reporter: string;
  publishedAt: string;
  paragraphs: string[];
  contentHtml?: string;
  quote?: string;
  tags: string[];
  views: number;
  isPublished: boolean;
  homeOrder?: number;
  categoryOrder?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const ArticleSchema = new Schema<IArticle>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    secondaryTitle: {
      type: String,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    categories: {
      type: [String],
      default: [],
      index: true,
    },
    categoryHref: {
      type: String,
      required: true,
      default: "/#top",
    },
    district: {
      type: String,
      trim: true,
      index: true,
    },
    section: {
      type: String,
      required: true,
      default: "general",
      index: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    imageFileId: {
      type: String,
      trim: true,
    },
    imageAlt: {
      type: String,
      required: true,
      default: "খুলনা মেইল সংবাদ ছবি",
    },
    caption: {
      type: String,
      default: "ছবি: খুলনা মেইল",
    },
    reporter: {
      type: String,
      default: "নিজস্ব প্রতিবেদক, খুলনা",
    },
    publishedAt: {
      type: String,
      default: "",
    },
    paragraphs: {
      type: [String],
      required: true,
      default: [],
    },
    contentHtml: {
      type: String,
    },
    quote: {
      type: String,
    },
    tags: {
      type: [String],
      default: [],
    },
    views: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
    homeOrder: {
      type: Number,
      index: true,
    },
    categoryOrder: {
      type: Number,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ArticleSchema.index({ isPublished: 1, createdAt: -1 });
ArticleSchema.index({
  category: 1,
  isPublished: 1,
  categoryOrder: 1,
  createdAt: -1,
});
ArticleSchema.index({
  categories: 1,
  isPublished: 1,
  categoryOrder: 1,
  createdAt: -1,
});
ArticleSchema.index({ createdAt: -1 });

export const Article: Model<IArticle> =
  mongoose.models.Article || mongoose.model<IArticle>("Article", ArticleSchema);
