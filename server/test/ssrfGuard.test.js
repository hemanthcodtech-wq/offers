import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPrivateOrReservedIp,
  validateRemoteImageUrl,
  fetchSafeRemoteImage,
  RemoteImageError
} from '../src/utils/ssrfGuard.js';

test('isPrivateOrReservedIp classifies private, loopback, link-local, and public IPs', () => {
  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.0.0.5'), true);
  assert.equal(isPrivateOrReservedIp('172.16.0.1'), true);
  assert.equal(isPrivateOrReservedIp('192.168.1.10'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('100.64.0.1'), true);
  assert.equal(isPrivateOrReservedIp('0.0.0.0'), true);

  assert.equal(isPrivateOrReservedIp('::1'), true);
  assert.equal(isPrivateOrReservedIp('::'), true);
  assert.equal(isPrivateOrReservedIp('fe80::1'), true);
  assert.equal(isPrivateOrReservedIp('fd00:ec2::254'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('::ffff:7f00:1'), true);

  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);
  assert.equal(isPrivateOrReservedIp('151.101.1.69'), false);
  assert.equal(isPrivateOrReservedIp('2606:4700:4700::1111'), false);
});

test('validateRemoteImageUrl blocks non-HTTP(S), localhost, credentials, and private DNS targets', async () => {
  await assert.rejects(
    () => validateRemoteImageUrl('file:///etc/passwd'),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  await assert.rejects(
    () => validateRemoteImageUrl('http://localhost/image.png'),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  await assert.rejects(
    () => validateRemoteImageUrl('https://user:pass@example.com/image.png'),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  await assert.rejects(
    () => validateRemoteImageUrl('https://example.com:6379/image.png'),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  await assert.rejects(
    () => validateRemoteImageUrl('http://169.254.169.254/latest/meta-data/'),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  await assert.rejects(
    () =>
      validateRemoteImageUrl('https://internal.example.com/photo.jpg', {
        lookupFn: async () => [{ address: '10.1.2.3', family: 4 }]
      }),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  const parsed = await validateRemoteImageUrl('https://cdn.example.com/photo.jpg', {
    lookupFn: async () => [{ address: '93.184.216.34', family: 4 }]
  });
  assert.equal(parsed.hostname, 'cdn.example.com');
});

test('fetchSafeRemoteImage blocks redirects to private IPs, SVG/HTML content, and oversized bodies', async () => {
  const publicLookup = async () => [{ address: '93.184.216.34', family: 4 }];

  // Redirect to AWS metadata endpoint
  await assert.rejects(
    () =>
      fetchSafeRemoteImage('https://cdn.example.com/pic.png', {
        lookupFn: publicLookup,
        fetchFn: async () =>
          new Response(null, {
            status: 302,
            headers: { location: 'http://169.254.169.254/latest/meta-data/' }
          })
      }),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  // SVG response rejected
  await assert.rejects(
    () =>
      fetchSafeRemoteImage('https://cdn.example.com/xss.svg', {
        lookupFn: publicLookup,
        fetchFn: async () =>
          new Response('<svg></svg>', {
            status: 200,
            headers: { 'content-type': 'image/svg+xml' }
          })
      }),
    (err) => err instanceof RemoteImageError && err.statusCode === 400
  );

  // Oversized response rejected
  await assert.rejects(
    () =>
      fetchSafeRemoteImage('https://cdn.example.com/huge.png', {
        lookupFn: publicLookup,
        maxBytes: 16,
        fetchFn: async () =>
          new Response(Buffer.alloc(32, 1), {
            status: 200,
            headers: { 'content-type': 'image/png' }
          })
      }),
    (err) => err instanceof RemoteImageError && err.statusCode === 413
  );
});
