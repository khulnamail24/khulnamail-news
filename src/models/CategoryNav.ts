import mongoose, { Model, Schema } from "mongoose";

export const NAV_PLACEMENTS = ["main", "more", "none"] as const;
export type NavPlacement = (typeof NAV_PLACEMENTS)[number];

export interface ICategoryNav {
  name: string;
  slug: string;
  href: string;
  navPlacement: NavPlacement;
  showInEditor: boolean;
  order: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const CategoryNavSchema = new Schema<ICategoryNav>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    href: {
      type: String,
      required: true,
      trim: true,
    },
    navPlacement: {
      type: String,
      enum: NAV_PLACEMENTS,
      default: "main",
      required: true,
      index: true,
    },
    showInEditor: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const CategoryNav: Model<ICategoryNav> =
  mongoose.models.CategoryNav ||
  mongoose.model<ICategoryNav>("CategoryNav", CategoryNavSchema);
