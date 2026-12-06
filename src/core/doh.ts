import { DIRECT_MITM_HOSTS, LOCKET_ANTI_REVOKE_DOMAINS, YOUTUBE_AD_DOMAINS } from './dns.js';
import { isValidIpv4 } from './mitmStore.js';

const MITM_HOST_SET = new Set(DIRECT_MITM_HOSTS.map((h) => h.toLowerCase()));
const BLOCK_HOST_SET = new Set(
  [
    ...LOCKET_ANTI_REVOKE_DOMAINS,
    ...YOUTUBE_AD_DOMAINS,
    'adsbynimbus.com',
    'locketlabs-locketcamera.adsbynimbus.com',
  ]
    .filter((h) => !MITM_HOST_SET.has(h.toLowerCase()))
    .map((h) => h.toLowerCase()),
);

interface ParsedDnsQuestion {
  id: number;
  flags: number;
  qname: string;
  qtype: number;
  qclass: number;
  questionEndOffset: number;
}

function toBodyArrayBuffer(u8: Uint8Array): ArrayBuffer {
  const out = new ArrayBuffer(u8.byteLength);
  new Uint8Array(out).set(u8);
  return out;
}

function decodeBase64Url(input: string): Uint8Array {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (b64.length % 4)) % 4;
  const padded = b64 + '='.repeat(padLen);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function parseDnsQueryPacket(packet: Uint8Array): ParsedDnsQuestion | null {
  if (packet.length < 17) return null;
  const id = (packet[0] << 8) | packet[1];
  const flags = (packet[2] << 8) | packet[3];
  const qdcount = (packet[4] << 8) | packet[5];
  if (qdcount < 1) return null;

  const labels: string[] = [];
  let offset = 12;
  let steps = 0;
  while (offset < packet.length && steps < 128) {
    steps++;
    const len = packet[offset];
    if (len === 0) {
      offset += 1;
      break;
    }
    if ((len & 0xc0) !== 0 || len > 63 || offset + 1 + len >= packet.length) {
      return null;
    }
    const slice = packet.subarray(offset + 1, offset + 1 + len);
    labels.push(new TextDecoder().decode(slice));
    offset += 1 + len;
  }

  if (offset + 4 > packet.length || labels.length === 0) {
    return null;
  }
  const qtype = (packet[offset] << 8) | packet[offset + 1];
  const qclass = (packet[offset + 2] << 8) | packet[offset + 3];
  return {
    id,
    flags,
    qname: labels.join('.').toLowerCase(),
    qtype,
    qclass,
    questionEndOffset: offset + 4,
  };
}

export function buildDnsAResponse(
  queryPacket: Uint8Array,
  parsed: ParsedDnsQuestion,
  ipv4: string | null,
  ttlSeconds = 60,
): Uint8Array {
  const qLen = parsed.questionEndOffset;
  const hasAnswer = Boolean(ipv4);
  const totalLen = qLen + (hasAnswer ? 16 : 0);
  const res = new Uint8Array(totalLen);
  res.set(queryPacket.subarray(0, qLen), 0);

  // Header: QR=1, RD copied, RA=1, RCODE=0
  const rd = parsed.flags & 0x0100;
  const respFlags = 0x8080 | rd;
  res[0] = (parsed.id >> 8) & 0xff;
  res[1] = parsed.id & 0xff;
  res[2] = (respFlags >> 8) & 0xff;
  res[3] = respFlags & 0xff;
  // QDCOUNT = 1
  res[4] = 0x00;
  res[5] = 0x01;
  // ANCOUNT = 1 or 0
  res[6] = 0x00;
  res[7] = hasAnswer ? 0x01 : 0x00;
  // NSCOUNT = 0, ARCOUNT = 0
  res[8] = 0x00;
  res[9] = 0x00;
  res[10] = 0x00;
  res[11] = 0x00;

  if (ipv4) {
    const octets = ipv4.split('.').map((p) => Number(p) & 0xff);
    let p = qLen;
    // Pointer to QNAME at offset 12 (0xC00C)
    res[p++] = 0xc0;
    res[p++] = 0x0c;
    // TYPE = A (1)
    res[p++] = 0x00;
    res[p++] = 0x01;
    // CLASS = IN (1)
    res[p++] = 0x00;
    res[p++] = 0x01;
    // TTL
    res[p++] = (ttlSeconds >>> 24) & 0xff;
    res[p++] = (ttlSeconds >>> 16) & 0xff;
    res[p++] = (ttlSeconds >>> 8) & 0xff;
    res[p++] = ttlSeconds & 0xff;
    // RDLENGTH = 4
    res[p++] = 0x00;
    res[p++] = 0x04;
    res[p++] = octets[0] ?? 0;
    res[p++] = octets[1] ?? 0;
    res[p++] = octets[2] ?? 0;
    res[p++] = octets[3] ?? 0;
  }

  return res;
}

export async function handleDohRequest(request: Request, mitmPublicIp: string): Promise<Response> {
  const url = new URL(request.url);
  const ipParam = (url.searchParams.get('ip') || '').trim();
  const targetIp = isValidIpv4(ipParam) ? ipParam : isValidIpv4(mitmPublicIp) ? mitmPublicIp.trim() : '';

  if (request.method === 'GET' && url.searchParams.has('name')) {
    const qname = (url.searchParams.get('name') || '').trim().toLowerCase().replace(/\.$/, '');
    const typeParam = (url.searchParams.get('type') || 'A').toUpperCase();
    if (MITM_HOST_SET.has(qname) && targetIp) {
      const answer =
        typeParam === 'A' || typeParam === '1'
          ? [{ name: qname, type: 1, TTL: 60, data: targetIp }]
          : [];
      return new Response(JSON.stringify({ Status: 0, Answer: answer }), {
        status: 200,
        headers: { 'Content-Type': 'application/dns-json', 'Cache-Control': 'no-store' },
      });
    }
    if (BLOCK_HOST_SET.has(qname)) {
      const answer =
        typeParam === 'A' || typeParam === '1'
          ? [{ name: qname, type: 1, TTL: 60, data: '0.0.0.0' }]
          : [];
      return new Response(JSON.stringify({ Status: 0, Answer: answer }), {
        status: 200,
        headers: { 'Content-Type': 'application/dns-json', 'Cache-Control': 'no-store' },
      });
    }
    return fetch(`https://1.1.1.1/dns-query?${url.searchParams.toString()}`, {
      headers: { Accept: 'application/dns-json' },
    });
  }

  let wireQuery: Uint8Array | null = null;
  if (request.method === 'POST') {
    wireQuery = new Uint8Array(await request.arrayBuffer());
  } else if (request.method === 'GET') {
    const dnsParam = url.searchParams.get('dns') || '';
    if (dnsParam) {
      try {
        wireQuery = decodeBase64Url(dnsParam);
      } catch {
        wireQuery = null;
      }
    }
  }

  if (!wireQuery || wireQuery.length < 12) {
    return new Response('Invalid DNS-over-HTTPS query', { status: 400 });
  }

  const parsed = parseDnsQueryPacket(wireQuery);
  if (parsed && parsed.qclass === 1) {
    if (MITM_HOST_SET.has(parsed.qname) && targetIp) {
      // Type 1 = A; Type 28 = AAAA; Type 65 = HTTPS/SVCB -> force IPv4 MITM by returning NODATA on AAAA/HTTPS
      const answerIp = parsed.qtype === 1 ? targetIp : null;
      if (parsed.qtype === 1 || parsed.qtype === 28 || parsed.qtype === 65) {
        const respPacket = buildDnsAResponse(wireQuery, parsed, answerIp, 60);
        return new Response(toBodyArrayBuffer(respPacket), {
          status: 200,
          headers: { 'Content-Type': 'application/dns-message', 'Cache-Control': 'no-store' },
        });
      }
    }

    if (BLOCK_HOST_SET.has(parsed.qname)) {
      const answerIp = parsed.qtype === 1 ? '0.0.0.0' : null;
      if (parsed.qtype === 1 || parsed.qtype === 28 || parsed.qtype === 65) {
        const respPacket = buildDnsAResponse(wireQuery, parsed, answerIp, 60);
        return new Response(toBodyArrayBuffer(respPacket), {
          status: 200,
          headers: { 'Content-Type': 'application/dns-message', 'Cache-Control': 'no-store' },
        });
      }
    }
  }

  const upstream = await fetch('https://1.1.1.1/dns-query', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/dns-message',
      Accept: 'application/dns-message',
    },
    body: toBodyArrayBuffer(wireQuery),
  });
  const respBuf = await upstream.arrayBuffer();
  return new Response(respBuf, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') || 'application/dns-message',
      'Cache-Control': 'no-store',
    },
  });
}
