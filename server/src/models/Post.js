import { Schema, model } from 'mongoose';

export const postCategories = ['Useful', 'Ideas', 'Vent', 'Life'];
const youtubeHosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com'];
const youtubeEmbedHosts = ['youtube-nocookie.com', 'www.youtube-nocookie.com'];
const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;

export function isYouTubeVideo(value) {
  if (value === '') return true;

  const url = URL.parse(value);
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.port) {
    return false;
  }

  if (url.hostname === 'youtu.be') {
    return videoIdPattern.test(url.pathname.slice(1));
  }

  if (youtubeEmbedHosts.includes(url.hostname)) {
    return /^\/embed\/[A-Za-z0-9_-]{11}$/.test(url.pathname);
  }

  if (!youtubeHosts.includes(url.hostname)) return false;
  if (url.pathname === '/watch') return videoIdPattern.test(url.searchParams.get('v') ?? '');
  return /^\/(embed|shorts|live)\/[A-Za-z0-9_-]{11}$/.test(url.pathname);
}

const postSchema = new Schema({
  demoKey: { type: String, unique: true, sparse: true, select: false },
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, trim: true, unique: true, immutable: true },
  content: { type: String, required: true },
  category: { type: String, required: true, enum: postCategories },
  tags: {
    type: [{ type: String, required: true, trim: true, lowercase: true, maxLength: 30 }],
    castNonArrays: false,
    validate: {
      validator: (tags) => Array.isArray(tags) && tags.length <= 5,
      message: 'A post can have at most five tags.',
    },
  },
  coverImageUrl: { type: String, trim: true },
  videoUrl: {
    type: String,
    trim: true,
    validate: { validator: isYouTubeVideo, message: 'Use a YouTube video URL.' },
  },
  status: {
    type: String,
    required: true,
    enum: ['draft', 'published'],
    default: 'draft',
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'Admin',
    required: true,
    immutable: true,
  },
}, { timestamps: true });

postSchema.index({ status: 1, category: 1, createdAt: -1 });

export const Post = model('Post', postSchema);
