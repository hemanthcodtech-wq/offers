import express from 'express';
import { uploadImageToS3, UploadError } from '../services/s3UploadService.js';

/**
 * Creates the upload router. Accepts optional dependencies for unit/integration testing.
 */
export function createUploadRouter(deps = {}) {
  const router = express.Router();

  /**
   * POST /api/upload/image
   * Accepts { image: "<base64 data URI or remote URL>", folder?: "offers-now" }
   * Uploads to Amazon S3 and returns { success: true, url, publicId, width, height }
   */
  router.post('/image', async (req, res) => {
    try {
      const { image, folder } = req.body || {};
      const result = await uploadImageToS3({ image, folder }, deps);
      return res.json(result);
    } catch (err) {
      if (err instanceof UploadError) {
        if (err.statusCode >= 500) {
          console.error('S3 upload error:', err.message);
        }
        return res.status(err.statusCode).json({
          success: false,
          ...(err.needsConfig ? { needsConfig: true } : {}),
          message: err.message
        });
      }

      console.error('Unexpected upload error:', err?.message || err);
      return res.status(500).json({
        success: false,
        message: 'S3 upload failed.'
      });
    }
  });

  return router;
}

export default createUploadRouter();
