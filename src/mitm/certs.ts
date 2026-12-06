import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
import forge from 'node-forge';
import { DIRECT_MITM_HOSTS } from '../core/dns.js';

export interface RootCaBundle {
  certPem: string;
  keyPem: string;
  derBase64: string;
  fingerprintSha256: string;
  caCert: forge.pki.Certificate;
  caKey: forge.pki.rsa.PrivateKey;
}

const ALLOWED_HOSTS = new Set([
  ...DIRECT_MITM_HOSTS.map((h) => h.toLowerCase()),
  'localhost',
  '127.0.0.1',
]);

function randomSerialHex(): string {
  // Positive 16-byte serial (clear MSB so ASN.1 INTEGER never needs padding issues)
  const buf = crypto.randomBytes(16);
  buf[0] &= 0x7f;
  if (buf[0] === 0) buf[0] = 0x01;
  return buf.toString('hex');
}

function derBase64FromCert(cert: forge.pki.Certificate): string {
  const asn1 = forge.pki.certificateToAsn1(cert);
  const derBytes = forge.asn1.toDer(asn1).getBytes();
  return Buffer.from(derBytes, 'binary').toString('base64');
}

function sha256Fingerprint(derBase64: string): string {
  const digest = crypto.createHash('sha256').update(Buffer.from(derBase64, 'base64')).digest('hex');
  return digest.toUpperCase().match(/.{2}/g)?.join(':') || digest.toUpperCase();
}

export function ensureRootCa(caDir = path.join(process.cwd(), 'data', 'ca')): RootCaBundle {
  fs.mkdirSync(caDir, { recursive: true });
  const certPath = path.join(caDir, 'yangdvu-ca.crt');
  const keyPath = path.join(caDir, 'yangdvu-ca.key');
  const derPath = path.join(caDir, 'yangdvu-ca.der');

  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    const certPem = fs.readFileSync(certPath, 'utf8');
    const keyPem = fs.readFileSync(keyPath, 'utf8');
    const caCert = forge.pki.certificateFromPem(certPem);
    const caKey = forge.pki.privateKeyFromPem(keyPem) as forge.pki.rsa.PrivateKey;
    const derBase64 = derBase64FromCert(caCert);
    if (!fs.existsSync(derPath)) {
      fs.writeFileSync(derPath, Buffer.from(derBase64, 'base64'));
    }
    return {
      certPem,
      keyPem,
      derBase64,
      fingerprintSha256: sha256Fingerprint(derBase64),
      caCert,
      caKey,
    };
  }

  const keys = forge.pki.rsa.generateKeyPair(2048);
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = randomSerialHex();
  const now = new Date();
  cert.validity.notBefore = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  cert.validity.notAfter = new Date(now.getTime() + 3650 * 24 * 60 * 60 * 1000);

  const attrs = [
    { name: 'commonName', value: 'YangDvu VIP Root CA' },
    { name: 'organizationName', value: 'YangDvu VIP' },
    { name: 'countryName', value: 'VN' },
  ];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.setExtensions([
    { name: 'basicConstraints', cA: true, critical: true },
    { name: 'keyUsage', keyCertSign: true, cRLSign: true, critical: true },
    { name: 'subjectKeyIdentifier' },
  ]);
  cert.sign(keys.privateKey, forge.md.sha256.create());

  const certPem = forge.pki.certificateToPem(cert);
  const keyPem = forge.pki.privateKeyToPem(keys.privateKey);
  const derBase64 = derBase64FromCert(cert);

  fs.writeFileSync(certPath, certPem, 'utf8');
  fs.writeFileSync(keyPath, keyPem, { encoding: 'utf8', mode: 0o600 });
  fs.writeFileSync(derPath, Buffer.from(derBase64, 'base64'));

  return {
    certPem,
    keyPem,
    derBase64,
    fingerprintSha256: sha256Fingerprint(derBase64),
    caCert: cert,
    caKey: keys.privateKey,
  };
}

export class LeafCertManager {
  private readonly rootCa: RootCaBundle;
  private readonly leafKeys: forge.pki.rsa.KeyPair;
  private readonly leafKeyPem: string;
  private readonly cache = new Map<string, tls.SecureContext>();

  constructor(rootCa: RootCaBundle) {
    this.rootCa = rootCa;
    this.leafKeys = forge.pki.rsa.generateKeyPair(2048);
    this.leafKeyPem = forge.pki.privateKeyToPem(this.leafKeys.privateKey);
  }

  public isAllowedHost(hostname: string): boolean {
    const clean = hostname.trim().toLowerCase().replace(/\.$/, '');
    return ALLOWED_HOSTS.has(clean);
  }

  public getContext(hostname: string): tls.SecureContext {
    const clean = hostname.trim().toLowerCase().replace(/\.$/, '') || 'api.locketcamera.com';
    const existing = this.cache.get(clean);
    if (existing) return existing;

    const cert = forge.pki.createCertificate();
    cert.publicKey = this.leafKeys.publicKey;
    cert.serialNumber = randomSerialHex();
    const now = new Date();
    // iOS 13+ requires leaf cert validity <= 398 days
    cert.validity.notBefore = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    cert.validity.notAfter = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    cert.setSubject([
      { name: 'commonName', value: clean },
      { name: 'organizationName', value: 'YangDvu VIP' },
    ]);
    cert.setIssuer(this.rootCa.caCert.subject.attributes);

    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(clean);
    const caSki = this.rootCa.caCert.generateSubjectKeyIdentifier().getBytes();
    cert.setExtensions([
      { name: 'basicConstraints', cA: false },
      { name: 'keyUsage', digitalSignature: true, keyEncipherment: true, critical: true },
      { name: 'extKeyUsage', serverAuth: true },
      {
        name: 'subjectAltName',
        altNames: [isIp ? { type: 7, ip: clean } : { type: 2, value: clean }],
      },
      { name: 'subjectKeyIdentifier' },
      { name: 'authorityKeyIdentifier', keyIdentifier: caSki },
    ]);

    cert.sign(this.rootCa.caKey, forge.md.sha256.create());
    const leafCertPem = forge.pki.certificateToPem(cert);
    const ctx = tls.createSecureContext({
      key: this.leafKeyPem,
      cert: `${leafCertPem}\n${this.rootCa.certPem}`,
    });
    this.cache.set(clean, ctx);
    return ctx;
  }
}
