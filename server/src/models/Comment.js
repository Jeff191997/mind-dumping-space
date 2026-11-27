import { Schema, model } from 'mongoose';

const commentSchema = new Schema({
  demoKey: { type: String, unique: true, sparse: true, select: false },
  post: {
    type: Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true,
  },
  name: { type: String, trim: true, maxLength: 50 },
  message: { type: String, required: true, trim: true, minLength: 1, maxLength: 1000 },
}, { timestamps: { createdAt: true, updatedAt: false } });

export const Comment = model('Comment', commentSchema);
