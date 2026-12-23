import mongoose, { Model, Schema } from "mongoose";

export const MEDIA_POST_TYPES = ["short", "photo", "video"] as const;
export type MediaPostType = (typeof MEDIA_POST_TYPES)[number];

export interface IMediaPhoto {
  src: string;
  fileId?: string;
  caption: string;
  alt: string;
}

export interface IMediaPost {
  type: MediaPostType;
  title: string;
  channelName: string;
  thumbnail: string;
  thumbnailFileId?: string;
  caption?: string;
  youtubeUrl?: string;
  youtubeId?: string;
  isFeatured: boolean;
  photos: IMediaPhoto[];
  isPublished: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const MediaPhotoSchema = new Schema<IMediaPhoto>(
  {
    src: { type: String, required: true, trim: true },
    fileId: { type: String, trim: true },
    caption: { type: String, default: "ছবি: খুলনা মেইল", trim: true },
    alt: { type: String, default: "খুলনা মেইল ছবি", trim: true },
  },
  { _id: false }
);

const MediaPostSchema = new Schema<IMediaPost>(
  {
    type: {
      type: String,
      enum: MEDIA_POST_TYPES,
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    channelName: {
      type: String,
      default: "খুলনা মেইল",
      trim: true,
    },
    thumbnail: {
      type: String,
      required: true,
      trim: true,
    },
    thumbnailFileId: {
      type: String,
      trim: true,
    },
    caption: {
      type: String,
      trim: true,
    },
    youtubeUrl: {
      type: String,
      trim: true,
    },
    youtubeId: {
      type: String,
      trim: true,
    },
    isFeatured: {
      type: Boolean,
      default: true,
    },
    photos: {
      type: [MediaPhotoSchema],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const MediaPost: Model<IMediaPost> =
  mongoose.models.MediaPost ||
  mongoose.model<IMediaPost>("MediaPost", MediaPostSchema);
