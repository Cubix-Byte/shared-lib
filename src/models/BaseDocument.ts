import { Document, Schema } from 'mongoose';

// Base document interface - common fields for all models
export interface IBaseDocument extends Document {
  createdBy: string;
  createdAt: Date;
  updatedBy?: string;
  updatedAt: Date;
  isActive: boolean;
  isDeleted: boolean;
  description?: string;
}

// Base document schema - common fields and validation for all models
export const BaseDocumentSchema = new Schema(
  {
    createdBy: {
      type: String,
      required: [true, 'Created by is required'],
      trim: true
    },
    updatedBy: {
      type: String,
      trim: true
    },
    isActive: {
      type: Boolean,
      default: true
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: function(doc, ret) {
        const { _id, __v, ...rest } = ret;
        return { id: _id.toString(), ...rest };
      }
    },
    toObject: {
      transform: function(doc, ret) {
        const { _id, __v, ...rest } = ret;
        return { id: _id.toString(), ...rest };
      }
    }
  }
);

// Index for better performance
BaseDocumentSchema.index({ createdBy: 1 });
BaseDocumentSchema.index({ isActive: 1 });
BaseDocumentSchema.index({ isDeleted: 1 });
BaseDocumentSchema.index({ createdAt: -1 });
BaseDocumentSchema.index({ updatedAt: -1 });
