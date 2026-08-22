// Mock data for DNSGuard application
// This file contains all mock data separated from UI components
// Replace with real API calls when backend is ready

export const dashboardStats = [
  {
    id: 'total-requests',
    label: 'Total DNS Requests',
    value: 24583,
    change: 12.4,
    trend: 'up',
    icon: 'Globe',
    color: 'cyan',
  },
  {
    id: 'blocked-requests',
    label: 'Requests Blocked',
    value: 1247,
    change: 8.7,
    trend: 'up',
    icon: 'ShieldOff',
    color: 'danger',
  },
  {
    id: 'suspicious-domains',
    label: 'Suspicious Domains',
    value: 83,
    change: 5.2,
    trend: 'up',
    icon: 'AlertTriangle',
    color: 'warning',
  },
  {
    id: 'threats-detected',
    label: 'Threats Detected',
    value: 31,
    change: 3.1,
    trend: 'up',
    icon: 'Bug',
    color: 'violet',
  },
];

export const dnsActivityData = Array.from({ length: 24 }, (_, i) => {
  const hour = i;
  const total = Math.floor(Math.random() * 800 + 600);
  const blocked = Math.floor(Math.random() * 80 + 20);
  return {
    hour: `${hour.toString().padStart(2, '0')}:00`,
    total,
    allowed: total - blocked,
    blocked,
  };
});

export const recentDNSRequests = [
  {
    id: 1,
    time: '14:23:45',
    domain: 'google.com',
    client: '192.168.1.105',
    riskScore: 2,
    threatType: 'None',
    status: 'ALLOWED',
  },
  {
    id: 2,
    time: '14:23:41',
    domain: 'github.com',
    client: '192.168.1.108',
    riskScore: 1,
    threatType: 'None',
    status: 'ALLOWED',
  },
  {
    id: 3,
    time: '14:23:38',
    domain: 'microsoft.com',
    client: '192.168.1.102',
    riskScore: 3,
    threatType: 'None',
    status: 'ALLOWED',
  },
  {
    id: 4,
    time: '14:23:35',
    domain: 'login-secure-example.com',
    client: '192.168.1.115',
    riskScore: 78,
    threatType: 'Phishing',
    status: 'BLOCKED',
  },
  {
    id: 5,
    time: '14:23:30',
    domain: 'free-gift-example.xyz',
    client: '192.168.1.112',
    riskScore: 92,
    threatType: 'Scam',
    status: 'BLOCKED',
  },
  {
    id: 6,
    time: '14:23:25',
    domain: 'malware-test.example',
    client: '192.168.1.120',
    riskScore: 65,
    threatType: 'Malware',
    status: 'SUSPICIOUS',
  },
  {
    id: 7,
    time: '14:23:20',
    domain: 'cdn.jsdelivr.net',
    client: '192.168.1.105',
    riskScore: 4,
    threatType: 'None',
    status: 'ALLOWED',
  },
  {
    id: 8,
    time: '14:23:15',
    domain: 'api.stripe.com',
    client: '192.168.1.108',
    riskScore: 2,
    threatType: 'None',
    status: 'ALLOWED',
  },
];

export const domainAnalysisResult = {
  domain: 'suspicious-example.com',
  riskScore: 87,
  classification: 'Phishing',
  threatIntel: 'Detected in threat intelligence feed',
  aiPrediction: 'High probability of malicious activity',
  recommendation: 'BLOCK',
  details: {
    registrationDate: '2026-07-15',
    registrar: 'Unknown Registrar LLC',
    nameservers: ['ns1.suspicious-dns.com', 'ns2.suspicious-dns.com'],
    sslCertificate: 'Self-signed',
    domainAge: '37 days',
    country: 'Unknown',
  },
  indicators: [
    { label: 'Domain Age', value: 'Recently registered', risk: 'high' },
    { label: 'SSL Certificate', value: 'Self-signed certificate', risk: 'high' },
    { label: 'Threat Intel Match', value: '3 feeds matched', risk: 'high' },
    { label: 'AI Confidence', value: '94.2%', risk: 'high' },
    { label: 'DNS Pattern', value: 'Anomalous resolution', risk: 'medium' },
    { label: 'Content Analysis', value: 'Credential harvesting detected', risk: 'high' },
  ],
};

export const dnsSetupConfig = {
  primaryDNS: '103.x.x.1',
  secondaryDNS: '103.x.x.2',
  platforms: [
    {
      id: 'windows',
      name: 'Windows',
      icon: 'Monitor',
      steps: [
        'Open Settings → Network & Internet → Change adapter options',
        'Right-click your active connection → Properties',
        'Select "Internet Protocol Version 4 (TCP/IPv4)" → Properties',
        'Select "Use the following DNS server addresses"',
        'Enter Primary DNS: 103.x.x.1',
        'Enter Secondary DNS: 103.x.x.2',
        'Click OK and restart your browser',
      ],
    },
    {
      id: 'android',
      name: 'Android',
      icon: 'Smartphone',
      steps: [
        'Open Settings → Network & Internet → Private DNS',
        'Select "Private DNS provider hostname"',
        'Enter: dns.dnsguard.example',
        'Tap Save',
        'Alternatively, go to Wi-Fi settings → Modify network',
        'Change DNS to 103.x.x.1',
      ],
    },
    {
      id: 'ios',
      name: 'iOS',
      icon: 'Tablet',
      steps: [
        'Open Settings → Wi-Fi',
        'Tap the (i) icon next to your network',
        'Scroll down to DNS → Configure DNS → Manual',
        'Delete existing DNS servers',
        'Add Server: 103.x.x.1',
        'Add Server: 103.x.x.2',
        'Tap Save',
      ],
    },
    {
      id: 'macos',
      name: 'macOS',
      icon: 'Laptop',
      steps: [
        'Open System Settings → Network',
        'Select your active connection → Details → DNS',
        'Click + to add DNS servers',
        'Add 103.x.x.1',
        'Add 103.x.x.2',
        'Click OK → Apply',
      ],
    },
  ],
};

export const connectionStatus = [
  { label: 'DNS Server Reachable', status: true },
  { label: 'DNS Resolution Active', status: true },
  { label: 'Threat Intelligence Connected', status: true },
  { label: 'AI/ML Detection Active', status: true },
  { label: 'Filtering Enabled', status: true },
];

export const threatCategories = [
  { name: 'Phishing', count: 156, severity: 'critical', color: '#EF4444' },
  { name: 'Malware', count: 89, severity: 'critical', color: '#F97316' },
  { name: 'Scam', count: 67, severity: 'high', color: '#F59E0B' },
  { name: 'Botnet', count: 34, severity: 'high', color: '#3B82F6' },
  { name: 'Suspicious', count: 123, severity: 'medium', color: '#F97316' },
];

export const threatDistributionData = [
  { name: 'Phishing', value: 156, fill: '#EF4444' },
  { name: 'Malware', value: 89, fill: '#F97316' },
  { name: 'Scam', value: 67, fill: '#F59E0B' },
  { name: 'Botnet', value: 34, fill: '#3B82F6' },
  { name: 'Suspicious', value: 123, fill: '#F97316' },
];

export const recentThreats = [
  {
    id: 1,
    domain: 'login-bank-secure.com',
    type: 'Phishing',
    severity: 'Critical',
    detectedAt: '2 min ago',
    source: 'Threat Intel',
  },
  {
    id: 2,
    domain: 'free-crypto-mine.xyz',
    type: 'Malware',
    severity: 'Critical',
    detectedAt: '8 min ago',
    source: 'AI/ML',
  },
  {
    id: 3,
    domain: 'win-prize-now.club',
    type: 'Scam',
    severity: 'High',
    detectedAt: '15 min ago',
    source: 'Threat Intel',
  },
  {
    id: 4,
    domain: 'c2-callback-server.net',
    type: 'Botnet',
    severity: 'Critical',
    detectedAt: '23 min ago',
    source: 'AI/ML',
  },
  {
    id: 5,
    domain: 'tracking-pixel-xyz.com',
    type: 'Suspicious',
    severity: 'Medium',
    detectedAt: '31 min ago',
    source: 'Heuristic',
  },
  {
    id: 6,
    domain: 'fake-update-chrome.com',
    type: 'Malware',
    severity: 'Critical',
    detectedAt: '45 min ago',
    source: 'Threat Intel',
  },
];

export const topBlockedDomains = [
  { domain: 'login-bank-secure.com', blocks: 342, type: 'Phishing' },
  { domain: 'free-crypto-mine.xyz', blocks: 287, type: 'Malware' },
  { domain: 'win-prize-now.club', blocks: 198, type: 'Scam' },
  { domain: 'c2-callback-server.net', blocks: 156, type: 'Botnet' },
  { domain: 'fake-update-chrome.com', blocks: 134, type: 'Malware' },
  { domain: 'tracking-pixel-xyz.com', blocks: 98, type: 'Suspicious' },
  { domain: 'free-gift-card.online', blocks: 87, type: 'Scam' },
  { domain: 'password-reset-now.net', blocks: 76, type: 'Phishing' },
];

export const analyticsOverviewData = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const total = Math.floor(Math.random() * 3000 + 18000);
  const blocked = Math.floor(Math.random() * 400 + 800);
  return {
    day: `Aug ${day}`,
    total,
    allowed: total - blocked,
    blocked,
  };
});

export const dailyThreatTrends = Array.from({ length: 14 }, (_, i) => ({
  day: `Aug ${i + 8}`,
  phishing: Math.floor(Math.random() * 20 + 5),
  malware: Math.floor(Math.random() * 15 + 3),
  scam: Math.floor(Math.random() * 12 + 2),
  botnet: Math.floor(Math.random() * 8 + 1),
}));

export const aiDetections = [
  { name: 'True Positive', value: 89, fill: '#22C55E' },
  { name: 'False Positive', value: 7, fill: '#F59E0B' },
  { name: 'Pending Review', value: 4, fill: '#00D9FF' },
];

export const topTargetedDomains = [
  { domain: '*.banking-sites.com', attempts: 1243, category: 'Phishing' },
  { domain: '*.social-media.com', attempts: 892, category: 'Phishing' },
  { domain: '*.crypto-exchanges.com', attempts: 654, category: 'Scam' },
  { domain: '*.government-portals.gov', attempts: 432, category: 'Phishing' },
  { domain: '*.software-updates.com', attempts: 321, category: 'Malware' },
];

export const systemStatus = [
  { label: 'DNS Server', status: 'operational', detail: 'Operational' },
  { label: 'Threat Intelligence', status: 'operational', detail: 'Connected' },
  { label: 'AI/ML Engine', status: 'operational', detail: 'Active' },
  { label: 'Filtering', status: 'operational', detail: 'Enabled' },
];

export const navLinks = [
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'Domain Checker', href: '#domain-checker' },
  { label: 'DNS Setup', href: '#dns-setup' },
  { label: 'Threats', href: '#threats' },
  { label: 'Analytics', href: '#analytics' },
];
