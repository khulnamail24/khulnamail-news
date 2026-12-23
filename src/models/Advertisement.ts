import mongoose, { Model, Schema } from "mongoose";
import { AD_SLOT_KEYS, type AdSlotKey } from "@/lib/adSlots";

export interface IAdvertisement {
  title: string;
  slot: AdSlotKey;
  image: string;
  imageFileId?: string;
  linkUrl?: string;
  altText?: string;
  isActive: boolean;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const AdvertisementSchema = new Schema<IAdvertisement>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    slot: {
      type: String,
      required: true,
      enum: AD_SLOT_KEYS,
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
    linkUrl: {
      type: String,
      trim: true,
    },
    altText: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Advertisement: Model<IAdvertisement> =
  mongoose.models.Advertisement ||
  mongoose.model<IAdvertisement>("Advertisement", AdvertisementSchema);
