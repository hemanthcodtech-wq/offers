import crypto from 'node:crypto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import sharp from 'sharp';
import { fetchSafeRemoteImage, RemoteImageError } from '../utils/ssrfGuard.js';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB decoded image limit
export const MAX_IMAGE_WIDTH = 1200;
export const WEBP_QUALITY = 82;
const MAX_INPUT_PIXELS = 40_000_000;
const DEFAULT_FOLDER = 'offers-now';

const ALLOWED_DATA_URI_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif'
]);

const ALLOWED_SHARP_FORMATS = new Set(['jpeg', 'png', 'webp', 'gif', 'avif']);

const s3ClientsByRegion = new Map();

export class UploadError extends Error {
  constructor(statusCode, message, { needsConfig = false } = {}) {
    super(message);
    this.name = 'UploadError';
    this.statusCode = statusCode;
    this.needsConfig = needsConfig;
  }
}

function isPlaceholder(value) {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return (
    lower.includes('your_') ||
    lower.includes('placeholder') ||
    lower.includes('changeme') ||
    lower.startsWith('<')
  );
}

/**
 * Reads S3 configuration from environment variables.
 * Supports IAM roles / default AWS credential chain when static keys are omitted.
 */
export function getS3Config(env = process.env) {
  const region = (env.AWS_REGION || env.AWS_DEFAULT_REGION || '').trim();
  const bucket = (env.AWS_S3_BUCKET || env.S3_BUCKET || '').trim();
  const publicBaseUrl = (env.AWS_S3_PUBLIC_BASE_URL || env.S3_PUBLIC_BASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const accessKeyId = (env.AWS_ACCESS_KEY_ID || '').trim();
  const secretAccessKey = (env.AWS_SECRET_ACCESS_KEY || '').trim();

  return {
    region,
    bucket,
    publicBaseUrl,
    accessKeyId,
    secretAccessKey
  };
}

/**
 * Checks whether required S3 bucket/region settings are present and non-placeholder.
 * Static AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY are optional (for IAM role auth),
 * but if either is supplied, both must be valid non-placeholder values.
 */
export function isS3Configured(env = process.env) {
  const { region, bucket, publicBaseUrl, accessKeyId, secretAccessKey } = getS3Config(env);

  if (isPlaceholder(region) || isPlaceholder(bucket)) {
    return false;
  }

  const hasAccessKey = accessKeyId.length > 0;
  const hasSecretKey = secretAccessKey.length > 0;

  if (hasAccessKey !== hasSecretKey) {
    return false;
  }

  if (hasAccessKey && (isPlaceholder(accessKeyId) || isPlaceholder(secretAccessKey))) {
    return false;
  }

  if (publicBaseUrl) {
    if (isPlaceholder(publicBaseUrl)) return false;
    try {
      const parsed = new URL(publicBaseUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

/**
 * Sanitizes and validates an optional upload folder prefix for S3 keys.
 */
export function sanitizeFolder(folder) {
  if (folder === undefined || folder === null || folder === '') {
    return DEFAULT_FOLDER;
  }

  if (typeof folder !== 'string') {
    throw new UploadError(400, 'Folder must be a string.');
  }

  const trimmed = folder.trim();
  if (!trimmed) {
    return DEFAULT_FOLDER;
  }

  if (trimmed.includes('\0') || trimmed.includes('..')) {
    throw new UploadError(400, 'Invalid folder path.');
  }

  const normalized = trimmed
    .replace(/\\/g, '/')
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '');

  if (!normalized) {
    return DEFAULT_FOLDER;
  }

  if (normalized.length > 100 || !/^[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)*$/.test(normalized)) {
    throw new UploadError(
      400,
      'Folder may only contain letters, numbers, hyphens, underscores, and slashes.'
    );
  }

  return normalized;
}

/**
 * Generates a unique, non-predictable S3 object key under the sanitized folder prefix.
 */
export function generateObjectKey(folder, ext) {
  return `${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
}

/**
 * Builds the read URL for an uploaded S3 object, preferring an explicit CDN/public base URL
 * when configured, and falling back to the standard regional S3 HTTPS URL.
 */
export function buildObjectUrl({ bucket, region, key, publicBaseUrl }) {
  const encodedKey = key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  if (publicBaseUrl) {
    return `${publicBaseUrl}/${encodedKey}`;
  }

  return `https://${bucket}.s3.${region}.amazonaws.com/${encodedKey}`;
}

function getDefaultS3Client(region) {
  if (!s3ClientsByRegion.has(region)) {
    s3ClientsByRegion.set(region, new S3Client({ region }));
  }
  return s3ClientsByRegion.get(region);
}

/**
 * Parses and validates a base64 data URI image into a Buffer.
 */
export function parseDataUriImage(dataUri) {
  const match = /^data:([^;,]+);base64,([\s\S]+)$/i.exec(dataUri);
  if (!match) {
    throw new UploadError(400, 'Invalid base64 image data URI.');
  }

  const mimeType = match[1].trim().toLowerCase();
  if (!ALLOWED_DATA_URI_MIME_TYPES.has(mimeType)) {
    throw new UploadError(
      400,
      `Unsupported image type "${mimeType}". Allowed types: JPEG, PNG, WebP, GIF, AVIF.`
    );
  }

  const cleanBase64 = match[2].replace(/\s+/g, '');
  if (!cleanBase64 || cleanBase64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(cleanBase64)) {
    throw new UploadError(400, 'Malformed base64 image payload.');
  }

  const maxEncodedChars = Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 4;
  if (cleanBase64.length > maxEncodedChars) {
    throw new UploadError(413, `Image exceeds the maximum allowed size of ${MAX_IMAGE_BYTES / (1024 * 1024)} MB.`);
  }

  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length === 0) {
    throw new UploadError(400, 'Image data is empty.');
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new UploadError(413, `Image exceeds the maximum allowed size of ${MAX_IMAGE_BYTES / (1024 * 1024)} MB.`);
  }

  return buffer;
}

/**
 * Validates actual image bytes with Sharp, preserves aspect ratio up to MAX_IMAGE_WIDTH,
 * optimizes static images to WebP, and returns output buffer + dimensions.
 */
export async function processImageBuffer(inputBuffer) {
  if (!Buffer.isBuffer(inputBuffer) || inputBuffer.length === 0) {
    throw new UploadError(400, 'Image data is empty.');
  }

  let metadata;
  try {
    metadata = await sharp(inputBuffer, { limitInputPixels: MAX_INPUT_PIXELS }).metadata();
  } catch {
    throw new UploadError(400, 'Uploaded file is not a valid or supported image.');
  }

  if (!metadata.format || !ALLOWED_SHARP_FORMATS.has(metadata.format)) {
    throw new UploadError(
      400,
      'Unsupported image format. Allowed formats: JPEG, PNG, WebP, GIF, AVIF.'
    );
  }

  if (!metadata.width || !metadata.height) {
    throw new UploadError(400, 'Could not determine image dimensions.');
  }

  // Preserve multi-frame animated GIFs as GIF so animation frames are not lost
  if (metadata.format === 'gif' && (metadata.pages || 1) > 1) {
    return {
      buffer: inputBuffer,
      width: metadata.width,
      height: metadata.height,
      contentType: 'image/gif',
      ext: 'gif'
    };
  }

  try {
    const { data, info } = await sharp(inputBuffer, { limitInputPixels: MAX_INPUT_PIXELS })
      .rotate()
      .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY })
      .toBuffer({ resolveWithObject: true });

    return {
      buffer: data,
      width: info.width,
      height: info.height,
      contentType: 'image/webp',
      ext: 'webp'
    };
  } catch {
    throw new UploadError(400, 'Failed to process image data.');
  }
}

function isCredentialError(err) {
  const credentialErrorNames = new Set([
    'CredentialsProviderError',
    'InvalidAccessKeyId',
    'SignatureDoesNotMatch',
    'UnrecognizedClientException',
    'ExpiredToken',
    'InvalidToken'
  ]);
  return credentialErrorNames.has(err?.name) || credentialErrorNames.has(err?.Code);
}

/**
 * Validates, optimizes, and uploads an image (base64 data URI or safe remote URL) to Amazon S3.
 * Returns { success: true, url, publicId, width, height } where publicId is the S3 object key.
 */
export async function uploadImageToS3({ image, folder } = {}, deps = {}) {
  const env = deps.env || process.env;

  if (!image || typeof image !== 'string' || !image.trim()) {
    throw new UploadError(400, 'No image data provided.');
  }

  const sanitizedFolder = sanitizeFolder(folder);

  if (!isS3Configured(env)) {
    throw new UploadError(
      503,
      'AWS S3 storage is not configured in server/.env (AWS_REGION, AWS_S3_BUCKET).',
      { needsConfig: true }
    );
  }

  const trimmedImage = image.trim();
  let rawBuffer;

  if (trimmedImage.toLowerCase().startsWith('data:')) {
    rawBuffer = parseDataUriImage(trimmedImage);
  } else if (/^https?:\/\//i.test(trimmedImage)) {
    try {
      rawBuffer = await fetchSafeRemoteImage(trimmedImage, {
        fetchFn: deps.fetchFn,
        lookupFn: deps.lookupFn,
        maxBytes: MAX_IMAGE_BYTES
      });
    } catch (err) {
      if (err instanceof RemoteImageError) {
        throw new UploadError(err.statusCode, err.message);
      }
      throw new UploadError(502, `Failed to retrieve remote image: ${err.message}`);
    }
  } else {
    throw new UploadError(400, 'Image must be a base64 data URI or an HTTP(S) URL.');
  }

  const processed = await processImageBuffer(rawBuffer);
  const config = getS3Config(env);
  const key = generateObjectKey(sanitizedFolder, processed.ext);
  const s3Client = deps.s3Client || getDefaultS3Client(config.region);

  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: processed.buffer,
        ContentType: processed.contentType,
        CacheControl: 'public, max-age=31536000, immutable'
      })
    );
  } catch (err) {
    if (isCredentialError(err)) {
      throw new UploadError(
        503,
        'AWS credentials are missing or invalid. Configure an IAM role or AWS credentials on the server.',
        { needsConfig: true }
      );
    }
    throw new UploadError(502, `S3 upload failed: ${err?.message || 'Storage service error'}`);
  }

  const url = buildObjectUrl({
    bucket: config.bucket,
    region: config.region,
    key,
    publicBaseUrl: config.publicBaseUrl
  });

  return {
    success: true,
    url,
    publicId: key,
    width: processed.width,
    height: processed.height
  };
}
