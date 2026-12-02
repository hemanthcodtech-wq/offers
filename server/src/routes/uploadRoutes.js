import express from 'express';
import { v2 as cloudinary } from 'cloudinary';

const router = express.Router();

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_URL ||
    (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      !process.env.CLOUDINARY_CLOUD_NAME.includes('your_')
    )
  );
}

// Configure Cloudinary from env
function configureCloudinary() {
  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({ secure: true });
  } else {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true
    });
  }
}

/**
 * POST /api/upload/image
 * Accepts { image: "<base64 data URI or remote URL>", folder?: "offers-now" }
 * Uploads to Cloudinary and returns { success: true, url, publicId }
 */
router.post('/image', async (req, res) => {
  try {
    const { image, folder = 'offers-now' } = req.body;

    if (!image || typeof image !== 'string') {
      return res.status(400).json({ success: false, message: 'No image data provided.' });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        needsConfig: true,
        message: 'Cloudinary credentials not configured in server/.env (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).'
      });
    }

    configureCloudinary();

    const result = await cloudinary.uploader.upload(image, {
      folder,
      resource_type: 'image',
      transformation: [
        { width: 1200, crop: 'limit' },
        { quality: 'auto:good', fetch_format: 'auto' }
      ]
    });

    return res.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height
    });
  } catch (err) {
    console.error('Cloudinary upload error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Cloudinary upload failed: ' + err.message
    });
  }
});

export default router;
