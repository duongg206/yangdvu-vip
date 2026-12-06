export const DEFAULT_DOH_URL = '';
export const DEFAULT_DOT_HOST = '';

export const DIRECT_MITM_HOSTS = [
  'api.revenuecat.com',
  'firebaseremoteconfig.googleapis.com',
  'api.locketcamera.com',
  'us-central1-locket-4252a.cloudfunctions.net',
];

export const LOCKET_ANTI_REVOKE_DOMAINS = [
  'revenuecat.com',
  'api.revenuecat.com',
  'www.revenuecat.com',
  'app.revenuecat.com',
  'e.revenuecat.com',
  'sdk.revenuecat.com',
  'purchases.revenuecat.com',
  'cdn.revenuecat.com',
  'billing.revenuecat.com',
  'telemetry.revenuecat.com',
  'rc-backup.com',
  'api.rc-backup.com',
  'e.rc-backup.com',
  'rc-srv.com',
  'api.rc-srv.com',
  'firebaseremoteconfig.googleapis.com',
  'firebaseremoteconfigrealtime.googleapis.com',
  'firebaselogging.googleapis.com',
  'firebaselogging-pa.googleapis.com',
  'app-measurement.com',
  'api2.amplitude.com',
  'sentry.io',
  'ingest.sentry.io',
];

export const YOUTUBE_AD_DOMAINS = [
  'ads.youtube.com',
  'ad.youtube.com',
  'googleads.g.doubleclick.net',
  'pagead2.googlesyndication.com',
  'tpc.googlesyndication.com',
  'adservice.google.com',
  'adservice.google.com.vn',
  'www.googleadservices.com',
  's0.2mdn.net',
  'static.doubleclick.net',
  'cm.g.doubleclick.net',
  'pubads.g.doubleclick.net',
  'securepubads.g.doubleclick.net',
];

export const SPOTIFY_AD_DOMAINS = [
  'ads-fa.spotify.com',
  'adclick.g.doubleclick.net',
  'log2.spotify.com',
  'analytics.spotify.com',
  'adeventtracker.spotify.com',
  'spclient.wg.spotify.com',
];

export const MOBILE_AD_SDK_DOMAINS = [
  'app-analytics-services.com',
  'app-analytics-services-att.com',
  'telemetry-sdk.icloud.com',
  'metrics.icloud.com',
  'sdk.iad-01.braze.com',
  'sdk.iad-03.braze.com',
  'sdk.iad-05.braze.com',
  'api.branch.io',
  'api2.branch.io',
  'cdn.branch.io',
  'in.appcenter.ms',
];

export const VN_BANK_BYPASS_DOMAINS = [
  'captive.apple.com',
  '*.vneid.gov.vn',
  'vneid.gov.vn',
  '*.vietcombank.com.vn',
  '*.mbbank.com.vn',
  '*.techcombank.com.vn',
  '*.bidv.com.vn',
  '*.vpbank.com.vn',
  '*.acb.com.vn',
  '*.shopeepay.vn',
  '*.momo.vn',
  '*.zalopay.vn',
];

export const VIP_ALL_3_DOMAINS = Array.from(
  new Set([
    ...LOCKET_ANTI_REVOKE_DOMAINS,
    ...YOUTUBE_AD_DOMAINS,
    ...SPOTIFY_AD_DOMAINS,
    ...MOBILE_AD_SDK_DOMAINS,
  ])
);

export type DnsProfileTier = 'basic' | 'vip';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function validateHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function getDomainsForTier(tier: DnsProfileTier): string[] {
  return tier === 'basic' ? LOCKET_ANTI_REVOKE_DOMAINS : VIP_ALL_3_DOMAINS;
}

export function buildSplitDnsMobileconfig(options: {
  dohUrl: string;
  tier?: DnsProfileTier;
  username?: string;
  bypassVnBanks?: boolean;
}): { xml: string; fileName: string; domainCount: number } {
  const dohUrl = options.dohUrl.trim();
  if (!validateHttpsUrl(dohUrl)) {
    throw new Error(`DoH URL không hợp lệ (cần https://...): ${options.dohUrl}`);
  }

  const tier: DnsProfileTier = options.tier === 'basic' ? 'basic' : 'vip';
  const bypassVnBanks = Boolean(options.bypassVnBanks);
  const domains = getDomainsForTier(tier);
  const userTag = options.username ? ` (@${options.username})` : '';

  const isVip = tier === 'vip';
  const displayName = isVip ? 'YangDvu VIP · Split-DNS 3in1' : 'YangDvu VIP · Locket Anti-Revoke';
  const description = isVip
    ? `Split-DNS 3in1 (${domains.length} domain: Locket + Ads YouTube/Spotify)${userTag}.`
    : `Split-DNS Locket Anti-Revoke (${domains.length} domain)${userTag}.`;

  const identifier = isVip
    ? 'com.yangdvu.vip.split.3in1'
    : 'com.yangdvu.vip.split.basic';
  const payloadUuid = isVip
    ? 'D1E84A9B-5F02-4B73-9C4E-8A12F0B73E01'
    : 'D1E84A9B-5F02-4B73-9C4E-8A12F0B73E02';

  const matchXml = domains.map((d) => `          <string>${escapeXml(d)}</string>`).join('\n');

  let onDemandBlock = '';
  if (bypassVnBanks) {
    const neverXml = VN_BANK_BYPASS_DOMAINS.map((d) => `                  <string>${escapeXml(d)}</string>`).join('\n');
    const needXml = LOCKET_ANTI_REVOKE_DOMAINS.slice(0, 6)
      .map((d) => `                  <string>${escapeXml(d)}</string>`)
      .join('\n');
    onDemandBlock = `
        <key>OnDemandRules</key>
        <array>
          <dict>
            <key>Action</key>
            <string>EvaluateConnection</string>
            <key>ActionParameters</key>
            <array>
              <dict>
                <key>DomainAction</key>
                <string>NeverConnect</string>
                <key>Domains</key>
                <array>
${neverXml}
                </array>
              </dict>
              <dict>
                <key>DomainAction</key>
                <string>ConnectIfNeeded</string>
                <key>Domains</key>
                <array>
${needXml}
                </array>
              </dict>
            </array>
          </dict>
        </array>`;
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>PayloadDisplayName</key>
    <string>${escapeXml(displayName)}</string>
    <key>PayloadDescription</key>
    <string>${escapeXml(description)}</string>
    <key>PayloadIdentifier</key>
    <string>${escapeXml(identifier)}</string>
    <key>PayloadScope</key>
    <string>System</string>
    <key>PayloadType</key>
    <string>Configuration</string>
    <key>PayloadUUID</key>
    <string>${escapeXml(payloadUuid)}</string>
    <key>PayloadVersion</key>
    <integer>1</integer>
    <key>PayloadContent</key>
    <array>
      <dict>
        <key>DNSSettings</key>
        <dict>
          <key>DNSProtocol</key>
          <string>HTTPS</string>
          <key>ServerURL</key>
          <string>${escapeXml(dohUrl)}</string>
          <key>SupplementalMatchDomains</key>
          <array>
${matchXml}
          </array>
        </dict>${onDemandBlock}
        <key>PayloadType</key>
        <string>com.apple.dnsSettings.managed</string>
        <key>PayloadIdentifier</key>
        <string>${escapeXml(identifier)}.dnsSettings.managed</string>
        <key>PayloadUUID</key>
        <string>${escapeXml(payloadUuid)}.dns</string>
        <key>PayloadDisplayName</key>
        <string>${escapeXml(displayName)}</string>
        <key>PayloadOrganization</key>
        <string>YangDvu VIP</string>
        <key>PayloadVersion</key>
        <integer>1</integer>
      </dict>
    </array>
    <key>PayloadOrganization</key>
    <string>YangDvu VIP</string>
  </dict>
</plist>
`;

  const fileName = isVip
    ? 'YangDvuVIP_3in1_SplitDNS.mobileconfig'
    : 'YangDvuVIP_Locket_SplitDNS.mobileconfig';

  return { xml, fileName, domainCount: domains.length };
}

export function buildHostsFile(tier: DnsProfileTier): string {
  const domains = getDomainsForTier(tier);
  const header = `# YangDvu VIP - hosts (${tier.toUpperCase()}, ${domains.length} domains)`;
  return [header, ...domains.map((d) => `0.0.0.0 ${d}`)].join('\n') + '\n';
}

export function validateMobileconfigXml(
  xml: string,
  options?: { allowOnDemandRules?: boolean }
): { valid: boolean; errors: string[]; domainCount: number; serverUrl: string | null } {
  const errors: string[] = [];
  if (!xml.includes('<?xml') || !xml.includes('<plist version="1.0">') || !xml.includes('</plist>')) {
    errors.push('Thiếu khung XML/plist hợp lệ.');
  }
  for (const key of [
    'PayloadDisplayName',
    'PayloadIdentifier',
    'PayloadType',
    'PayloadUUID',
    'PayloadContent',
    'DNSSettings',
    'DNSProtocol',
    'ServerURL',
    'SupplementalMatchDomains',
    'com.apple.dnsSettings.managed',
  ]) {
    if (!xml.includes(key)) {
      errors.push(`Thiếu khóa bắt buộc: ${key}`);
    }
  }
  if (!options?.allowOnDemandRules && xml.includes('<key>OnDemandRules</key>')) {
    errors.push('Split-DNS thuần không chứa OnDemandRules.');
  }
  const serverMatch = xml.match(/<key>ServerURL<\/key>\s*<string>([^<]+)<\/string>/);
  const serverUrl = serverMatch ? serverMatch[1] : null;
  if (!serverUrl || !validateHttpsUrl(serverUrl)) {
    errors.push(`ServerURL HTTPS không hợp lệ: ${serverUrl ?? 'trống'}`);
  }
  let domainCount = 0;
  const arrayBlock = xml.match(/<key>SupplementalMatchDomains<\/key>\s*<array>([\s\S]*?)<\/array>/);
  if (arrayBlock) {
    domainCount = (arrayBlock[1].match(/<string>[^<]+<\/string>/g) || []).length;
  }
  if (domainCount === 0) {
    errors.push('Danh sách SupplementalMatchDomains đang trống.');
  }
  return { valid: errors.length === 0, errors, domainCount, serverUrl };
}

export const DIRECT_MITM_SUPPLEMENTAL_DOMAINS = Array.from(
  new Set([
    ...DIRECT_MITM_HOSTS,
    ...LOCKET_ANTI_REVOKE_DOMAINS,
    'adsbynimbus.com',
    'locketlabs-locketcamera.adsbynimbus.com',
    ...YOUTUBE_AD_DOMAINS.slice(0, 8),
  ])
);

function wrapBase64PemLines(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const lines: string[] = [];
  for (let i = 0; i < clean.length; i += 64) {
    lines.push(`\t\t\t${clean.slice(i, i + 64)}`);
  }
  return lines.join('\n');
}

export function buildDirectMitmMobileconfig(options: {
  dohUrl: string;
  caCertDerBase64: string;
  username?: string;
}): { xml: string; fileName: string; domainCount: number } {
  const dohUrl = options.dohUrl.trim();
  if (!validateHttpsUrl(dohUrl)) {
    throw new Error(`DoH URL không hợp lệ (cần https://...): ${options.dohUrl}`);
  }
  const cleanCert = options.caCertDerBase64.replace(/\s+/g, '');
  if (!cleanCert || cleanCert.length < 200) {
    throw new Error('Root CA DER Base64 không hợp lệ.');
  }

  const domains = DIRECT_MITM_SUPPLEMENTAL_DOMAINS;
  const userTag = options.username ? ` (@${options.username})` : '';
  const displayName = 'YangDvu VIP · Direct DNS (No Shadowrocket)';
  const description = `Locket Gold + 60s + Digicam + AI Filter qua DoH + Root CA riêng${userTag}.`;
  const matchXml = domains.map((d) => `\t\t\t\t\t<string>${escapeXml(d)}</string>`).join('\n');
  const certDataLines = wrapBase64PemLines(cleanCert);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>PayloadContent</key>
	<array>
		<dict>
			<key>PayloadCertificateFileName</key>
			<string>YangDvuCA.cer</string>
			<key>PayloadContent</key>
			<data>
${certDataLines}
			</data>
			<key>PayloadDisplayName</key>
			<string>YangDvu VIP Root CA</string>
			<key>PayloadIdentifier</key>
			<string>com.yangdvu.vip.direct.ca</string>
			<key>PayloadType</key>
			<string>com.apple.security.root</string>
			<key>PayloadUUID</key>
			<string>E7A4B10C-2F83-4D6A-9B11-88F0C214A001</string>
			<key>PayloadVersion</key>
			<integer>1</integer>
		</dict>
		<dict>
			<key>DNSSettings</key>
			<dict>
				<key>DNSProtocol</key>
				<string>HTTPS</string>
				<key>ServerURL</key>
				<string>${escapeXml(dohUrl)}</string>
				<key>SupplementalMatchDomains</key>
				<array>
${matchXml}
				</array>
			</dict>
			<key>PayloadDisplayName</key>
			<string>YangDvu VIP Direct DNS</string>
			<key>PayloadIdentifier</key>
			<string>com.yangdvu.vip.direct.dns</string>
			<key>PayloadType</key>
			<string>com.apple.dnsSettings.managed</string>
			<key>PayloadUUID</key>
			<string>E7A4B10C-2F83-4D6A-9B11-88F0C214A002</string>
			<key>PayloadVersion</key>
			<integer>1</integer>
		</dict>
	</array>
	<key>PayloadDescription</key>
	<string>${escapeXml(description)}</string>
	<key>PayloadDisplayName</key>
	<string>${escapeXml(displayName)}</string>
	<key>PayloadIdentifier</key>
	<string>com.yangdvu.vip.direct</string>
	<key>PayloadOrganization</key>
	<string>YangDvu VIP</string>
	<key>PayloadRemovalDisallowed</key>
	<false/>
	<key>PayloadType</key>
	<string>Configuration</string>
	<key>PayloadUUID</key>
	<string>E7A4B10C-2F83-4D6A-9B11-88F0C214A000</string>
	<key>PayloadVersion</key>
	<integer>1</integer>
</dict>
</plist>
`;

  return {
    xml,
    fileName: 'YangDvuVIP_Direct_NoShadowrocket.mobileconfig',
    domainCount: domains.length,
  };
}
