import { Schema, model } from 'mongoose';

const adminSchema = new Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,
  },
});

export const Admin = model('Admin', adminSchema);
