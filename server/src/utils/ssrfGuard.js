import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata.goog'
]);

const ALLOWED_PORTS = new Set(['', '80', '443']);

export class RemoteImageError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'RemoteImageError';
    this.statusCode = statusCode;
  }
}

function parseIpv4(ip) {
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  const nums = [];
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

function isPrivateOrReservedIpv4(octets) {
  const [a, b, c] = octets;

  if (a === 0) return true; // 0.0.0.0/8 (unspecified/current network)
  if (a === 10) return true; // 10.0.0.0/8 (RFC 1918)
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 (CGNAT)
  if (a === 127) return true; // 127.0.0.0/8 (loopback)
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 (link-local & cloud metadata)
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 (RFC 1918)
  if (a === 192 && b === 0 && c === 0) return true; // 192.0.0.0/24 (IETF protocol assignments)
  if (a === 192 && b === 0 && c === 2) return true; // 192.0.2.0/24 (TEST-NET-1)
  if (a === 192 && b === 88 && c === 99) return true; // 192.88.99.0/24 (6to4 relay)
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 (RFC 1918)
  if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15 (benchmarking)
  if (a === 198 && b === 51 && c === 100) return true; // 198.51.100.0/24 (TEST-NET-2)
  if (a === 203 && b === 0 && c === 113) return true; // 203.0.113.0/24 (TEST-NET-3)
  if (a >= 224) return true; // 224.0.0.0/4 multicast & 240.0.0.0/4 reserved/broadcast

  return false;
}

function expandIpv6ToHextets(rawIp) {
  const ip = rawIp.split('%')[0].toLowerCase();
  const doubleColonParts = ip.split('::');
  if (doubleColonParts.length > 2) return null;

  const parseSegment = (segment) => {
    if (!segment) return [];
    const tokens = segment.split(':');
    const out = [];
    for (let i = 0; i < tokens.length; i += 1) {
      const token = tokens[i];
      if (token.includes('.')) {
        // Embedded trailing IPv4 in IPv6 (must be last token)
        if (i !== tokens.length - 1) return null;
        const v4 = parseIpv4(token);
        if (!v4) return null;
        out.push((v4[0] << 8) | v4[1]);
        out.push((v4[2] << 8) | v4[3]);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
        out.push(Number.parseInt(token, 16));
      }
    }
    return out;
  };

  const left = parseSegment(doubleColonParts[0]);
  if (!left) return null;

  if (doubleColonParts.length === 1) {
    return left.length === 8 ? left : null;
  }

  const right = parseSegment(doubleColonParts[1]);
  if (!right) return null;

  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;

  return [...left, ...Array(missing).fill(0), ...right];
}

function isPrivateOrReservedIpv6(ip) {
  const hextets = expandIpv6ToHextets(ip);
  if (!hextets) return true;

  const isAllZeroPrefix = hextets.slice(0, 5).every((h) => h === 0);

  // :: (unspecified) and ::1 (loopback)
  if (isAllZeroPrefix && hextets[5] === 0 && hextets[6] === 0 && (hextets[7] === 0 || hextets[7] === 1)) {
    return true;
  }

  // ::ffff:0:0/96 (IPv4-mapped IPv6) and ::/96 (IPv4-compatible)
  if (isAllZeroPrefix && (hextets[5] === 0xffff || hextets[5] === 0)) {
    const mappedIpv4 = [
      (hextets[6] >> 8) & 0xff,
      hextets[6] & 0xff,
      (hextets[7] >> 8) & 0xff,
      hextets[7] & 0xff
    ];
    return isPrivateOrReservedIpv4(mappedIpv4);
  }

  // 64:ff9b::/96 & 64:ff9b:1::/48 (NAT64)
  if (hextets[0] === 0x0064 && (hextets[1] === 0xff9b)) {
    return true;
  }

  // 100::/64 (discard)
  if (hextets[0] === 0x0100 && hextets[1] === 0 && hextets[2] === 0 && hextets[3] === 0) {
    return true;
  }

  // 2001::/32 (Teredo), 2001:2::/48 (benchmarking), 2001:db8::/32 (documentation)
  if (hextets[0] === 0x2001 && (hextets[1] === 0x0000 || hextets[1] === 0x0002 || hextets[1] === 0x0db8)) {
    return true;
  }

  // fc00::/7 (Unique local address, includes fd00:ec2::254 AWS metadata)
  if ((hextets[0] & 0xfe00) === 0xfc00) {
    return true;
  }

  // fe80::/10 (Link-local) and fec0::/10 (Deprecated site-local)
  if ((hextets[0] & 0xffc0) === 0xfe80 || (hextets[0] & 0xffc0) === 0xfec0) {
    return true;
  }

  // ff00::/8 (Multicast)
  if ((hextets[0] & 0xff00) === 0xff00) {
    return true;
  }

  return false;
}

/**
 * Returns true if an IPv4 or IPv6 address belongs to a private, loopback,
 * link-local, metadata, multicast, or reserved range.
 */
export function isPrivateOrReservedIp(rawIp) {
  if (!rawIp || typeof rawIp !== 'string') return true;
  const cleaned = rawIp.trim().replace(/^\[|\]$/g, '');
  const version = net.isIP(cleaned);

  if (version === 4) {
    const octets = parseIpv4(cleaned);
    return !octets || isPrivateOrReservedIpv4(octets);
  }

  if (version === 6) {
    return isPrivateOrReservedIpv6(cleaned);
  }

  return true;
}

function isBlockedHostname(hostname) {
  const normalized = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!normalized) return true;
  if (BLOCKED_HOSTNAMES.has(normalized)) return true;
  if (normalized.endsWith('.localhost') || normalized.endsWith('.local') || normalized.endsWith('.internal')) {
    return true;
  }
  return false;
}

/**
 * Validates that a remote image URL uses HTTP(S) on standard web ports and
 * resolves exclusively to public IP addresses.
 */
export async function validateRemoteImageUrl(rawUrl, { lookupFn = dns.lookup } = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new RemoteImageError(400, 'Invalid image URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new RemoteImageError(400, 'Only HTTP and HTTPS image URLs are allowed.');
  }

  if (parsed.username || parsed.password) {
    throw new RemoteImageError(400, 'Image URLs must not contain embedded credentials.');
  }

  if (!ALLOWED_PORTS.has(parsed.port)) {
    throw new RemoteImageError(400, 'Only standard HTTP/HTTPS ports (80, 443) are allowed for remote image URLs.');
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, '');
  if (isBlockedHostname(hostname)) {
    throw new RemoteImageError(400, 'Remote image host is not allowed.');
  }

  if (net.isIP(hostname) !== 0) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new RemoteImageError(400, 'Private or internal IP addresses are not allowed.');
    }
    return parsed;
  }

  let records;
  try {
    records = await lookupFn(hostname, { all: true, verbatim: true });
  } catch {
    throw new RemoteImageError(400, 'Could not resolve remote image host.');
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new RemoteImageError(400, 'Could not resolve remote image host.');
  }

  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new RemoteImageError(400, 'Remote image URL resolves to a private or restricted IP address.');
    }
  }

  return parsed;
}

async function readResponseWithLimit(response, maxBytes) {
  const contentLengthHeader = response.headers?.get?.('content-length');
  if (contentLengthHeader) {
    const declaredSize = Number(contentLengthHeader);
    if (Number.isFinite(declaredSize) && declaredSize > maxBytes) {
      throw new RemoteImageError(413, `Remote image exceeds the maximum size limit of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
    }
  }

  if (response.body && typeof response.body.getReader === 'function') {
    const reader = response.body.getReader();
    const chunks = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new RemoteImageError(413, `Remote image exceeds the maximum size limit of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
      }
      chunks.push(Buffer.from(value));
    }

    return Buffer.concat(chunks, totalBytes);
  }

  const buf = Buffer.from(await response.arrayBuffer());
  if (buf.length > maxBytes) {
    throw new RemoteImageError(413, `Remote image exceeds the maximum size limit of ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  }
  return buf;
}

/**
 * Fetches a remote image URL with SSRF protection, manual redirect validation,
 * timeout, and strict byte limits.
 */
export async function fetchSafeRemoteImage(
  rawUrl,
  {
    fetchFn = fetch,
    lookupFn = dns.lookup,
    maxBytes = 10 * 1024 * 1024,
    timeoutMs = 10000,
    maxRedirects = 3
  } = {}
) {
  let currentUrl = rawUrl;

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const validatedUrl = await validateRemoteImageUrl(currentUrl, { lookupFn });

    let response;
    try {
      response = await fetchFn(validatedUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          Accept: 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/*'
        }
      });
    } catch (err) {
      if (err instanceof RemoteImageError) throw err;
      throw new RemoteImageError(502, `Failed to fetch remote image: ${err.message}`);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers?.get?.('location');
      if (!location) {
        throw new RemoteImageError(502, 'Remote image server returned an invalid redirect.');
      }
      if (hop === maxRedirects) {
        throw new RemoteImageError(400, 'Too many redirects while fetching remote image.');
      }
      currentUrl = new URL(location, validatedUrl).toString();
      continue;
    }

    if (!response.ok) {
      throw new RemoteImageError(400, `Remote image could not be retrieved (HTTP ${response.status}).`);
    }

    const contentType = (response.headers?.get?.('content-type') || '').split(';')[0].trim().toLowerCase();
    if (contentType) {
      if (contentType === 'image/svg+xml' || (!contentType.startsWith('image/') && contentType !== 'application/octet-stream')) {
        throw new RemoteImageError(400, `Unsupported remote content type: ${contentType}.`);
      }
    }

    const buffer = await readResponseWithLimit(response, maxBytes);
    if (buffer.length === 0) {
      throw new RemoteImageError(400, 'Remote image response was empty.');
    }

    return buffer;
  }

  throw new RemoteImageError(400, 'Too many redirects while fetching remote image.');
}
