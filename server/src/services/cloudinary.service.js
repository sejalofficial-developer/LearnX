import cloudinary from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Upload buffer directly to Cloudinary via upload_stream
 * @param {Buffer} fileBuffer - The buffer of the file from Multer
 * @param {Object} options - Folder, resource_type ('image' | 'video' | 'raw' | 'auto')
 */
export const uploadToCloudinary = (fileBuffer, options = {}) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'lms_uploads',
        resource_type: options.resource_type || 'auto',
        ...options
      },
      (error, result) => {
        if (error) {
          return reject(new ApiError(500, `Cloudinary upload failed: ${error.message}`));
        }
        resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

/**
 * Delete asset from Cloudinary by public ID
 * @param {string} publicId
 * @param {string} resourceType - 'image' | 'video' | 'raw'
 */
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  try {
    if (!publicId) return;
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    console.error(`Failed to delete Cloudinary asset [${publicId}]:`, error.message);
  }
};
