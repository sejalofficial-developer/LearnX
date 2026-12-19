import multer from 'multer';
import path from 'path';
import { ApiError } from '../utils/ApiError.js';

// Memory storage for direct streaming to Cloudinary
const storage = multer.memoryStorage();

// File filter for general uploads
const fileFilter = (req, file, cb) => {
  const allowedImageTypes = /jpeg|jpg|png|webp/;
  const allowedVideoTypes = /mp4|mkv|mov|webm/;
  const allowedDocTypes = /pdf|doc|docx|zip/;

  const extname = path.extname(file.originalname).toLowerCase().replace('.', '');
  const mimetype = file.mimetype;

  const isImage = allowedImageTypes.test(extname) || /image\/(jpeg|jpg|png|webp)/.test(mimetype);
  const isVideo = allowedVideoTypes.test(extname) || /video\/(mp4|mkv|quicktime|webm)/.test(mimetype);
  const isDoc = allowedDocTypes.test(extname) || /application\/(pdf|msword|zip)/.test(mimetype);

  if (isImage || isVideo || isDoc) {
    cb(null, true);
  } else {
    cb(
      new ApiError(
        400,
        `Unsupported file type: ${file.originalname}. Only images, videos, and PDF/docs are allowed.`
      ),
      false
    );
  }
};

export const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB max per upload (for video lectures)
  },
  fileFilter
});
