import mongoose, { Model, Schema } from "mongoose";

export interface IBreakingHeadline {
  title: string;
  href?: string;
  order: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const BreakingHeadlineSchema = new Schema<IBreakingHeadline>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    href: {
      type: String,
      trim: true,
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

BreakingHeadlineSchema.index({ isActive: 1, order: 1, createdAt: -1 });

export const BreakingHeadline: Model<IBreakingHeadline> =
  mongoose.models.BreakingHeadline ||
  mongoose.model<IBreakingHeadline>("BreakingHeadline", BreakingHeadlineSchema);
