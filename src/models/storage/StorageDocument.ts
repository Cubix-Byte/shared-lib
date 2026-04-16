import { Schema, Document } from 'mongoose';

export interface StorageDocument extends Document {
  mediaType: string; // MP4/MP3/jpeg etc
  mediaFiles: Array<FileDocument>; // File location
  userId: Schema.Types.ObjectId;
}

export interface FileDocument {
  order: number; // order of files in post
  url: string; // POSTID
  mediaType: string; // MP4/MP3/jpeg etc
  hasThumbnail?: boolean;
  thumbnails?: ThumbnailDocument[]; // thumbnail
}

export interface ThumbnailDocument {
  url: string; // url
  mediaType: string; // MP4/MP3/jpeg etc
  size: number;
}
