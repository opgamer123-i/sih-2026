const express = require('express');
const router = express.Router();
const prisma = require('../prisma');
const authMiddleware = require('../middleware/auth');

// Global reference to active WebSocket connections, to be set by server.js
let wsClients = new Map(); // userId -> Set of WS sockets

function getStartDate(timeRange) {
  const now = new Date();
  switch (timeRange) {
    case '5m':
      return new Date(now.getTime() - 5 * 60 * 1000);
    case '1h':
      return new Date(now.getTime() - 60 * 60 * 1000);
    case '7d':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case '30d':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case '24h':
    default:
      return new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
}

// 1. Get DNS Status
router.get('/status', authMiddleware, async (req, res) => {
  try {
    const connection = await prisma.dnsConnection.findFirst({
      where: { userId: req.user.id, status: 'active' }
    });

    const isConnected = !!connection;

    return res.json([
      { label: 'DNS Server', status: isConnected ? 'operational' : 'down', detail: isConnected ? 'Operational' : 'Disconnected' },
      { label: 'Threat Intelligence', status: isConnected ? 'operational' : 'degraded', detail: isConnected ? 'Connected' : 'No Connection' },
      { label: 'AI/ML Engine', status: 'operational', detail: 'Active' },
      { label: 'Filtering', status: isConnected ? 'operational' : 'down', detail: isConnected ? 'Enabled' : 'Disabled' }
    ]);
  } catch (error) {
    console.error('Fetch status error:', error);
    return res.status(500).json({ error: 'Server error fetching status' });
  }
});

// 2. Connect DNS
router.post('/connect', authMiddleware, async (req, res) => {
  let { dns_endpoint } = req.body;

  // Auto-detect IP if not provided
  if (!dns_endpoint) {
    dns_endpoint = req.ip || req.connection.remoteAddress || '127.0.0.1';
  }

  // Normalize IPv6 localhost
  if (dns_endpoint === '::1' || dns_endpoint === '::ffff:127.0.0.1') {
    dns_endpoint = '127.0.0.1';
  }

  try {
    // Upsert connection
    const existing = await prisma.dnsConnection.findFirst({
      where: { userId: req.user.id, dnsEndpoint: dns_endpoint }
    });

    let conn;
    if (existing) {
      conn = await prisma.dnsConnection.update({
        where: { id: existing.id },
        data: { status: 'active' }
      });
    } else {
      conn = await prisma.dnsConnection.create({
        data: {
          userId: req.user.id,
          dnsEndpoint: dns_endpoint,
          status: 'active'
        }
      });
    }

    return res.json({ message: 'DNS monitoring connected', connection: conn });
  } catch (error) {
    console.error('Connect DNS error:', error);
    return res.status(500).json({ error: 'Server error connecting DNS' });
  }
});

// 3. Disconnect DNS
router.delete('/connect', authMiddleware, async (req, res) => {
  try {
    await prisma.dnsConnection.updateMany({
      where: { userId: req.user.id },
      data: { status: 'inactive' }
    });

    return res.json({ message: 'DNS monitoring disconnected' });
  } catch (error) {
    console.error('Disconnect DNS error:', error);
    return res.status(500).json({ error: 'Server error disconnecting DNS' });
  }
});

// 4. Get DNS Events (Logs)
router.get('/events', authMiddleware, async (req, res) => {
  const { timeRange = '24h', limit = 100 } = req.query;
  const startDate = getStartDate(timeRange);

  try {
    const events = await prisma.dnsEvent.findMany({
      where: {
        userId: req.user.id,
        timestamp: { gte: startDate }
      },
      orderBy: { timestamp: 'desc' },
      take: parseInt(limit)
    });

    // Map DB schema names to matches UI component requirements
    const formattedEvents = events.map(evt => {
      const date = new Date(evt.timestamp);
      const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
      return {
        id: evt.id,
        time: timeStr,
        domain: evt.domain,
        client: evt.clientDevice,
        riskScore: evt.decision === 'BLOCKED' ? 90 : evt.decision === 'SUSPICIOUS' ? 60 : evt.decision === 'WARNING' ? 40 : 5,
        threatType: evt.category,
        status: evt.decision
      };
    });

    return res.json(formattedEvents);
  } catch (error) {
    console.error('Fetch events error:', error);
    return res.status(500).json({ error: 'Server error fetching events' });
  }
});

// 5. Get DNS Stats (Overview Counters + Chart points)
router.get('/stats', authMiddleware, async (req, res) => {
  const { timeRange = '24h' } = req.query;
  const startDate = getStartDate(timeRange);

  try {
    const totalRequests = await prisma.dnsEvent.count({
      where: { userId: req.user.id, timestamp: { gte: startDate } }
    });

    const allowedRequests = await prisma.dnsEvent.count({
      where: { userId: req.user.id, decision: 'ALLOWED', timestamp: { gte: startDate } }
    });

    const blockedRequests = await prisma.dnsEvent.count({
      where: { userId: req.user.id, decision: 'BLOCKED', timestamp: { gte: startDate } }
    });

    const suspiciousRequests = await prisma.dnsEvent.count({
      where: { userId: req.user.id, decision: 'SUSPICIOUS', timestamp: { gte: startDate } }
    });

    const warningRequests = await prisma.dnsEvent.count({
      where: { userId: req.user.id, decision: 'WARNING', timestamp: { gte: startDate } }
    });

    const blockRate = totalRequests > 0 ? ((blockedRequests / totalRequests) * 100).toFixed(1) : "0.0";

    const avgResponse = await prisma.dnsEvent.aggregate({
      where: { userId: req.user.id, timestamp: { gte: startDate } },
      _avg: { responseTime: true }
    });

    const avgResponseTime = avgResponse._avg.responseTime ? Math.round(avgResponse._avg.responseTime) : 0;

    // Fetch dynamic charts (24 hours bucket or day-based aggregation depending on range)
    // To keep performance high and logic clean, we bucket data points dynamically
    const events = await prisma.dnsEvent.findMany({
      where: { userId: req.user.id, timestamp: { gte: startDate } },
      select: { timestamp: true, decision: true },
      orderBy: { timestamp: 'asc' }
    });

    let chartData = [];
    if (timeRange === '5m' || timeRange === '1h' || timeRange === '24h') {
      // Bucket by Hour
      const hoursMap = {};
      // Initialize recent hours
      const now = new Date();
      const numHours = timeRange === '5m' ? 1 : timeRange === '1h' ? 1 : 24;
      for (let i = numHours - 1; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 60 * 60 * 1000);
        const label = `${d.getHours().toString().padStart(2, '0')}:00`;
        hoursMap[label] = { hour: label, total: 0, allowed: 0, blocked: 0 };
      }

      events.forEach(evt => {
        const d = new Date(evt.timestamp);
        const label = `${d.getHours().toString().padStart(2, '0')}:00`;
        if (hoursMap[label]) {
          hoursMap[label].total++;
          if (evt.decision === 'ALLOWED') hoursMap[label].allowed++;
          if (evt.decision === 'BLOCKED') hoursMap[label].blocked++;
        }
      });
      chartData = Object.values(hoursMap);
    } else {
      // Bucket by Day (7d, 30d)
      const daysMap = {};
      const numDays = timeRange === '7d' ? 7 : 30;
      const now = new Date();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      for (let i = numDays - 1; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const label = `${monthNames[d.getMonth()]} ${d.getDate()}`;
        daysMap[label] = { day: label, total: 0, allowed: 0, blocked: 0 };
      }

      events.forEach(evt => {
        const d = new Date(evt.timestamp);
        const label = `${monthNames[d.getMonth()]} ${d.getDate()}`;
        if (daysMap[label]) {
          daysMap[label].total++;
          if (evt.decision === 'ALLOWED') daysMap[label].allowed++;
          if (evt.decision === 'BLOCKED') daysMap[label].blocked++;
        }
      });
      chartData = Object.values(daysMap);
    }

    return res.json({
      summary: [
        { id: 'total-requests', label: 'Total DNS Requests', value: totalRequests, change: 0, trend: 'up', icon: 'Globe', color: 'cyan' },
        { id: 'blocked-requests', label: 'Requests Blocked', value: blockedRequests, change: 0, trend: 'up', icon: 'ShieldOff', color: 'danger' },
        { id: 'suspicious-domains', label: 'Suspicious Domains', value: suspiciousRequests, change: 0, trend: 'up', icon: 'AlertTriangle', color: 'warning' },
        { id: 'warning-requests', label: 'Warnings Triggered', value: warningRequests, change: 0, trend: 'up', icon: 'Bug', color: 'violet' }
      ],
      blockRate: parseFloat(blockRate),
      avgResponseTime,
      chartData
    });
  } catch (error) {
    console.error('Fetch stats error:', error);
    return res.status(500).json({ error: 'Server error computing statistics' });
  }
});

// 6. Get Top Domains
router.get('/domains', authMiddleware, async (req, res) => {
  const { timeRange = '24h' } = req.query;
  const startDate = getStartDate(timeRange);

  try {
    // Top overall domains
    const topDomains = await prisma.dnsEvent.groupBy({
      by: ['domain'],
      where: { userId: req.user.id, timestamp: { gte: startDate } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 8
    });

    // Top blocked domains
    const blockedDomains = await prisma.dnsEvent.groupBy({
      by: ['domain', 'category'],
      where: { userId: req.user.id, decision: 'BLOCKED', timestamp: { gte: startDate } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 8
    });

    return res.json({
      topOverall: topDomains.map(d => ({ domain: d.domain, queries: d._count.id })),
      topBlocked: blockedDomains.map(d => ({ domain: d.domain, blocks: d._count.id, type: d.category }))
    });
  } catch (error) {
    console.error('Fetch domains error:', error);
    return res.status(500).json({ error: 'Server error fetching top domains' });
  }
});

// 7. Get Threat Intel Aggregates
router.get('/threats', authMiddleware, async (req, res) => {
  const { timeRange = '24h' } = req.query;
  const startDate = getStartDate(timeRange);

  try {
    // Aggregate threat categories counts
    const threats = await prisma.dnsEvent.groupBy({
      by: ['category'],
      where: {
        userId: req.user.id,
        decision: { in: ['BLOCKED', 'SUSPICIOUS', 'WARNING'] },
        category: { not: 'None' },
        timestamp: { gte: startDate }
      },
      _count: { id: true }
    });

    const categoryColors = {
      Phishing: '#EF4444',
      Malware: '#F97316',
      Scam: '#F59E0B',
      Botnet: '#3B82F6',
      Suspicious: '#F97316'
    };

    const formattedThreats = threats.map(t => ({
      name: t.category,
      count: t._count.id,
      severity: t.category === 'Phishing' || t.category === 'Malware' ? 'critical' : 'high',
      color: categoryColors[t.category] || '#F97316'
    }));

    // If empty, return a standard mock structure of empty category list
    const finalCategories = formattedThreats.length > 0 ? formattedThreats : [
      { name: 'Phishing', count: 0, severity: 'critical', color: '#EF4444' },
      { name: 'Malware', count: 0, severity: 'critical', color: '#F97316' },
      { name: 'Scam', count: 0, severity: 'high', color: '#F59E0B' },
      { name: 'Botnet', count: 0, severity: 'high', color: '#3B82F6' },
      { name: 'Suspicious', count: 0, severity: 'medium', color: '#F97316' }
    ];

    const distribution = finalCategories.map(c => ({
      name: c.name,
      value: c.count,
      fill: c.color
    }));

    // Recent threats table data
    const recentEvents = await prisma.dnsEvent.findMany({
      where: {
        userId: req.user.id,
        decision: { in: ['BLOCKED', 'SUSPICIOUS', 'WARNING'] },
        timestamp: { gte: startDate }
      },
      orderBy: { timestamp: 'desc' },
      take: 6
    });

    const recentFormatted = recentEvents.map(evt => {
      const diffMs = new Date() - new Date(evt.timestamp);
      const minsAgo = Math.round(diffMs / 60000);
      const timeStr = minsAgo <= 0 ? 'Just now' : `${minsAgo} min ago`;

      return {
        id: evt.id,
        domain: evt.domain,
        type: evt.category,
        severity: evt.category === 'Phishing' || evt.category === 'Malware' ? 'Critical' : 'High',
        detectedAt: timeStr,
        source: evt.decision === 'BLOCKED' ? 'Threat Intel' : 'AI/ML'
      };
    });

    return res.json({
      categories: finalCategories,
      distribution,
      recent: recentFormatted
    });
  } catch (error) {
    console.error('Fetch threats error:', error);
    return res.status(500).json({ error: 'Server error fetching threat summaries' });
  }
});

// 8. Internal POST /api/dns/event (Log event from Python server)
router.post('/event', async (req, res) => {
  const { client_ip, domain, query_type, decision, reason, response_time } = req.body;

  if (!domain || !decision || !client_ip) {
    return res.status(400).json({ error: 'domain, decision, and client_ip are required' });
  }

  try {
    let resolvedIp = client_ip;
    if (resolvedIp === '::1' || resolvedIp === '::ffff:127.0.0.1') {
      resolvedIp = '127.0.0.1';
    }

    // Identify user by client_ip
    // Check devices first, then dns_connections
    let userRecord = await prisma.device.findFirst({
      where: { identifier: resolvedIp },
      select: { userId: true }
    });

    let connectionRecord = null;

    if (!userRecord) {
      connectionRecord = await prisma.dnsConnection.findFirst({
        where: { dnsEndpoint: resolvedIp, status: 'active' },
        select: { id: true, userId: true }
      });
      if (connectionRecord) {
        userRecord = { userId: connectionRecord.userId };
      }
    } else {
      connectionRecord = await prisma.dnsConnection.findFirst({
        where: { userId: userRecord.userId, dnsEndpoint: resolvedIp, status: 'active' },
        select: { id: true }
      });
    }

    // Fallback: If no user is mapped to this IP, associate with the first user in the DB (for easy local testing)
    if (!userRecord) {
      const firstUser = await prisma.user.findFirst();
      if (firstUser) {
        userRecord = { userId: firstUser.id };
        connectionRecord = await prisma.dnsConnection.findFirst({
          where: { userId: firstUser.id, status: 'active' }
        });
      } else {
        // No users exist in the DB yet, drop the log
        return res.status(200).json({ status: 'ignored', reason: 'No users registered' });
      }
    }

    // Deduce Category based on Reason / Domain keywords
    let category = 'None';
    if (decision === 'BLOCKED' || decision === 'SUSPICIOUS' || decision === 'WARNING') {
      if (reason.toLowerCase().includes('phish')) category = 'Phishing';
      else if (reason.toLowerCase().includes('malware')) category = 'Malware';
      else if (reason.toLowerCase().includes('scam')) category = 'Scam';
      else if (reason.toLowerCase().includes('botnet')) category = 'Botnet';
      else category = 'Suspicious';
    }

    // Save event
    const event = await prisma.dnsEvent.create({
      data: {
        userId: userRecord.userId,
        connectionId: connectionRecord ? connectionRecord.id : null,
        domain,
        queryType: query_type || 'A',
        decision,
        category,
        responseTime: parseFloat(response_time) || 0.0,
        clientDevice: resolvedIp
      }
    });

    // Real-Time Notification Broadcast via WebSocket
    const userSockets = wsClients.get(userRecord.userId);
    if (userSockets && userSockets.size > 0) {
      const date = new Date(event.timestamp);
      const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
      
      const payload = JSON.stringify({
        type: 'dns_event',
        data: {
          id: event.id,
          time: timeStr,
          domain: event.domain,
          client: event.clientDevice,
          riskScore: event.decision === 'BLOCKED' ? 90 : event.decision === 'SUSPICIOUS' ? 60 : event.decision === 'WARNING' ? 40 : 5,
          threatType: event.category,
          status: event.decision,
          responseTime: event.responseTime
        }
      });

      userSockets.forEach(socket => {
        if (socket.readyState === 1) { // OPEN
          socket.send(payload);
        }
      });
    }

    return res.status(201).json({ status: 'logged', eventId: event.id });
  } catch (error) {
    console.error('Internal log event error:', error);
    return res.status(500).json({ error: 'Server error logging event' });
  }
});

// 9. Internal GET /api/dns/decision (Query custom rules for Python DNS proxy)
router.get('/decision', async (req, res) => {
  const { domain, client_ip } = req.query;

  if (!domain || !client_ip) {
    return res.status(400).json({ error: 'domain and client_ip query params are required' });
  }

  try {
    let resolvedIp = client_ip;
    if (resolvedIp === '::1' || resolvedIp === '::ffff:127.0.0.1') {
      resolvedIp = '127.0.0.1';
    }

    // Look up user mapped to this IP
    let userRecord = await prisma.device.findFirst({
      where: { identifier: resolvedIp },
      select: { userId: true }
    });

    if (!userRecord) {
      const conn = await prisma.dnsConnection.findFirst({
        where: { dnsEndpoint: resolvedIp, status: 'active' },
        select: { userId: true }
      });
      if (conn) {
        userRecord = { userId: conn.userId };
      }
    }

    // Fallback: If no user maps to this IP, check first user in the DB
    if (!userRecord) {
      const firstUser = await prisma.user.findFirst();
      if (firstUser) {
        userRecord = { userId: firstUser.id };
      } else {
        return res.json({ decision: 'DEFAULT' }); // Allow engine default check
      }
    }

    const normDomain = domain.trim().toLowerCase();

    // Query User's Custom Rules
    // Exact or partial hierarchy matching
    // Look up custom rules
    const rules = await prisma.filterRule.findMany({
      where: { userId: userRecord.userId }
    });

    // Check if domain or parent suffix matches any rule
    let match = null;
    for (const rule of rules) {
      if (normDomain === rule.domain || normDomain.endsWith('.' + rule.domain)) {
        // Priority to BLOCK over ALLOW if multiple matches, otherwise take rule
        if (!match || rule.action === 'BLOCK') {
          match = rule;
        }
      }
    }

    if (match) {
      return res.json({ decision: match.action }); // BLOCK or ALLOW
    }

    return res.json({ decision: 'DEFAULT' });
  } catch (error) {
    console.error('Fetch decision error:', error);
    return res.status(500).json({ error: 'Server error fetching decision' });
  }
});

module.exports = {
  router,
  setWsClients: (clientsMap) => { wsClients = clientsMap; }
};
