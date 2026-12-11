import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import sharp from 'sharp';
import { createUploadRouter } from '../src/routes/uploadRoutes.js';
import { buildObjectUrl, MAX_IMAGE_BYTES, sanitizeFolder } from '../src/services/s3UploadService.js';

async function createSamplePngBuffer(width = 40, height = 20) {
  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 255, g: 215, b: 0, alpha: 1 }
    }
  })
    .png()
    .toBuffer();
}

async function withUploadTestServer(deps, fn) {
  const app = express();
  app.use(express.json({ limit: '15mb' }));
  app.use('/api/upload', createUploadRouter(deps));

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('POST /api/upload/image uploads base64 PNG to S3 as WebP and returns contract fields', async () => {
  const pngBuffer = await createSamplePngBuffer(1600, 800);
  const dataUri = `data:image/png;base64,${pngBuffer.toString('base64')}`;
  const sentCommands = [];

  const mockS3Client = {
    async send(command) {
      sentCommands.push(command);
      return { ETag: '"mock-etag"' };
    }
  };

  await withUploadTestServer(
    {
      env: {
        AWS_REGION: 'ap-south-1',
        AWS_S3_BUCKET: 'offers-media-prod'
      },
      s3Client: mockS3Client
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUri, folder: 'offers-now/deals' })
      });
      const body = await res.json();

      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.width, 1200);
      assert.equal(body.height, 600);
      assert.match(body.publicId, /^offers-now\/deals\/\d+-[0-9a-f-]+\.webp$/);
      assert.equal(
        body.url,
        `https://offers-media-prod.s3.ap-south-1.amazonaws.com/${body.publicId}`
      );

      assert.equal(sentCommands.length, 1);
      const putInput = sentCommands[0].input;
      assert.equal(putInput.Bucket, 'offers-media-prod');
      assert.equal(putInput.Key, body.publicId);
      assert.equal(putInput.ContentType, 'image/webp');
      assert.equal(putInput.CacheControl, 'public, max-age=31536000, immutable');
      assert.equal('ACL' in putInput, false);
      assert.ok(Buffer.isBuffer(putInput.Body));
      assert.ok(putInput.Body.length > 0);
    }
  );
});

test('POST /api/upload/image uses configured AWS_S3_PUBLIC_BASE_URL when set', async () => {
  const pngBuffer = await createSamplePngBuffer(200, 100);
  const dataUri = `data:image/png;base64,${pngBuffer.toString('base64')}`;

  await withUploadTestServer(
    {
      env: {
        AWS_REGION: 'us-east-1',
        AWS_S3_BUCKET: 'private-offers-bucket',
        AWS_S3_PUBLIC_BASE_URL: 'https://d123abc.cloudfront.net/'
      },
      s3Client: { async send() { return {}; } }
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUri })
      });
      const body = await res.json();

      assert.equal(res.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.width, 200);
      assert.equal(body.height, 100);
      assert.match(body.publicId, /^offers-now\/\d+-[0-9a-f-]+\.webp$/);
      assert.equal(body.url, `https://d123abc.cloudfront.net/${body.publicId}`);
    }
  );
});

test('POST /api/upload/image uploads valid remote URL and rejects SSRF targets', async () => {
  const pngBuffer = await createSamplePngBuffer(64, 64);

  await withUploadTestServer(
    {
      env: {
        AWS_REGION: 'ap-south-1',
        AWS_S3_BUCKET: 'offers-media-prod'
      },
      s3Client: { async send() { return {}; } },
      lookupFn: async () => [{ address: '93.184.216.34', family: 4 }],
      fetchFn: async () =>
        new Response(pngBuffer, {
          status: 200,
          headers: { 'content-type': 'image/png' }
        })
    },
    async (baseUrl) => {
      const okRes = await fetch(`${baseUrl}/api/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: 'https://images.example.com/deal.png' })
      });
      const okBody = await okRes.json();
      assert.equal(okRes.status, 200);
      assert.equal(okBody.success, true);

      const ssrfRes = await fetch(`${baseUrl}/api/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: 'http://169.254.169.254/latest/meta-data/' })
      });
      const ssrfBody = await ssrfRes.json();
      assert.equal(ssrfRes.status, 400);
      assert.equal(ssrfBody.success, false);
    }
  );
});

test('POST /api/upload/image rejects invalid inputs, SVG, corrupt data, and path traversal', async () => {
  await withUploadTestServer(
    {
      env: {
        AWS_REGION: 'ap-south-1',
        AWS_S3_BUCKET: 'offers-media-prod'
      },
      s3Client: { async send() { return {}; } }
    },
    async (baseUrl) => {
      const cases = [
        { payload: {}, expectedStatus: 400 },
        { payload: { image: 12345 }, expectedStatus: 400 },
        { payload: { image: 'not-a-uri-or-url' }, expectedStatus: 400 },
        {
          payload: {
            image: `data:image/svg+xml;base64,${Buffer.from('<svg></svg>').toString('base64')}`
          },
          expectedStatus: 400
        },
        {
          payload: {
            image: `data:image/png;base64,${Buffer.from('not really a png').toString('base64')}`
          },
          expectedStatus: 400
        },
        {
          payload: {
            image: `data:image/png;base64,${(await createSamplePngBuffer(10, 10)).toString('base64')}`,
            folder: '../../etc'
          },
          expectedStatus: 400
        },
        {
          payload: {
            image: `data:image/png;base64,${Buffer.alloc(MAX_IMAGE_BYTES + 16, 1).toString('base64')}`
          },
          expectedStatus: 413
        }
      ];

      for (const { payload, expectedStatus } of cases) {
        const res = await fetch(`${baseUrl}/api/upload/image`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const body = await res.json();
        assert.equal(res.status, expectedStatus);
        assert.equal(body.success, false);
        assert.ok(body.message);
      }
    }
  );
});

test('POST /api/upload/image returns clear errors for missing config, missing credentials, and S3 failures', async () => {
  const pngBuffer = await createSamplePngBuffer(16, 16);
  const dataUri = `data:image/png;base64,${pngBuffer.toString('base64')}`;

  // Missing bucket/region config
  await withUploadTestServer(
    { env: {} },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUri })
      });
      const body = await res.json();
      assert.equal(res.status, 503);
      assert.equal(body.success, false);
      assert.equal(body.needsConfig, true);
    }
  );

  // Missing AWS credentials / IAM role error
  await withUploadTestServer(
    {
      env: { AWS_REGION: 'ap-south-1', AWS_S3_BUCKET: 'offers-media-prod' },
      s3Client: {
        async send() {
          const err = new Error('Could not load credentials from any providers');
          err.name = 'CredentialsProviderError';
          throw err;
        }
      }
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUri })
      });
      const body = await res.json();
      assert.equal(res.status, 503);
      assert.equal(body.success, false);
      assert.equal(body.needsConfig, true);
    }
  );

  // S3 storage failure (e.g. NoSuchBucket)
  await withUploadTestServer(
    {
      env: { AWS_REGION: 'ap-south-1', AWS_S3_BUCKET: 'missing-bucket' },
      s3Client: {
        async send() {
          const err = new Error('The specified bucket does not exist');
          err.name = 'NoSuchBucket';
          throw err;
        }
      }
    },
    async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/upload/image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUri })
      });
      const body = await res.json();
      assert.equal(res.status, 502);
      assert.equal(body.success, false);
      assert.match(body.message, /S3 upload failed/);
    }
  );
});

test('sanitizeFolder and buildObjectUrl handle defaults and encoding safely', () => {
  assert.equal(sanitizeFolder(undefined), 'offers-now');
  assert.equal(sanitizeFolder('/offers-now/deals/'), 'offers-now/deals');
  assert.equal(
    buildObjectUrl({
      bucket: 'my-bucket',
      region: 'ap-south-1',
      key: 'offers-now/deals/test.webp'
    }),
    'https://my-bucket.s3.ap-south-1.amazonaws.com/offers-now/deals/test.webp'
  );
});
