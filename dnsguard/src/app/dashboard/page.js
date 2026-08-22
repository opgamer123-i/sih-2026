'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Activity,
  Plus,
  Trash2,
  AlertCircle,
  Wifi,
  WifiOff,
  Server,
  Monitor,
  CheckCircle,
  Clock,
  LogOut,
  Sliders,
  Play,
  RotateCw,
  PlusCircle,
  UserPlus
} from 'lucide-react';
import AddUserModal from '@/components/AddUserModal';

import Navbar from '@/components/Navbar';
import SectionHeader from '@/components/SectionHeader';
import StatCard from '@/components/StatCard';
import ActivityChart from '@/components/ActivityChart';
import DNSRequestTable from '@/components/DNSRequestTable';
import DomainAnalyzer from '@/components/DomainAnalyzer';
import DNSSetupCard from '@/components/DNSSetupCard';
import ThreatChart from '@/components/ThreatChart';
import ThreatBadge from '@/components/ThreatBadge';
import SecurityStatus from '@/components/SecurityStatus';

import {
  getDashboardStats,
  getDNSLogs,
  getThreats,
  getAnalytics,
  getSystemStatus,
  getDevices,
  addDevice,
  deleteDevice,
  getRules,
  addRule,
  deleteRule,
  connectDNS,
  disconnectDNS
} from '@/services/api';

const TIME_RANGES = [
  { value: '5m', label: 'Last 5 Minutes' },
  { value: '1h', label: 'Last 1 Hour' },
  { value: '24h', label: 'Last 24 Hours' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' }
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [timeRange, setTimeRange] = useState('24h');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addUserOpen, setAddUserOpen] = useState(false);

  // Real-time WS connection state
  const [wsConnected, setWsConnected] = useState(false);
  const [wsLost, setWsLost] = useState(false);

  // Dashboard stats and telemetry
  const [stats, setStats] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [systemStatusItems, setSystemStatusItems] = useState([]);

  // Threats telemetry
  const [threatDistribution, setThreatDistribution] = useState([]);
  const [threatCategoriesList, setThreatCategoriesList] = useState([]);
  const [recentThreatsList, setRecentThreatsList] = useState([]);
  const [topBlockedDomainsList, setTopBlockedDomainsList] = useState([]);

  // Devices & Custom Rules management state
  const [devices, setDevices] = useState([]);
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDeviceIp, setNewDeviceIp] = useState('');
  const [devicesLoading, setDevicesLoading] = useState(false);

  const [rules, setRules] = useState([]);
  const [newRuleDomain, setNewRuleDomain] = useState('');
  const [newRuleAction, setNewRuleAction] = useState('BLOCK');
  const [rulesLoading, setRulesLoading] = useState(false);

  const wsRef = useRef(null);

  // Authentication check
  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    const userData = localStorage.getItem('dnsguard_user');
    if (!token) {
      router.push('/login');
      return;
    }
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, [router]);

  // Load Dashboard Data (initial load & timeRange update)
  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    if (!token) return;

    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const statsRes = await getDashboardStats(timeRange);
        setStats(statsRes.summary);
        setChartData(statsRes.chartData);

        const logsRes = await getDNSLogs(timeRange);
        setLogs(logsRes);

        const sysRes = await getSystemStatus();
        setSystemStatusItems(sysRes);

        const threatRes = await getThreats(timeRange);
        setThreatDistribution(threatRes.distribution);
        setThreatCategoriesList(threatRes.categories);
        setRecentThreatsList(threatRes.recent);
        setTopBlockedDomainsList(threatRes.topBlocked);

        const devRes = await getDevices();
        setDevices(devRes);

        const rulesRes = await getRules();
        setRules(rulesRes);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [timeRange]);

  // WebSocket Live Updates Connection
  useEffect(() => {
    const token = localStorage.getItem('dnsguard_token');
    if (!token) return;

    let reconnectTimer;

    const connectWs = () => {
      if (wsRef.current) {
        wsRef.current.close();
      }

      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const wsUrl = apiBase.replace(/^http/, 'ws');
      const socket = new WebSocket(wsUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        setWsConnected(true);
        setWsLost(false);
        // Authenticate the websocket connection
        socket.send(JSON.stringify({ type: 'auth', token }));
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          if (message.type === 'dns_event') {
            const newEvent = message.data;

            // 1. Insert new event at top of recent requests list
            setLogs((prevLogs) => [newEvent, ...prevLogs.slice(0, 99)]);

            // 2. Increment counters in stats
            setStats((prevStats) => {
              return prevStats.map((stat) => {
                if (stat.id === 'total-requests') {
                  return { ...stat, value: stat.value + 1 };
                }
                if (stat.id === 'blocked-requests' && newEvent.status === 'BLOCKED') {
                  return { ...stat, value: stat.value + 1 };
                }
                if (stat.id === 'suspicious-domains' && newEvent.status === 'SUSPICIOUS') {
                  return { ...stat, value: stat.value + 1 };
                }
                if (stat.id === 'warning-requests' && newEvent.status === 'WARNING') {
                  return { ...stat, value: stat.value + 1 };
                }
                return stat;
              });
            });

            // 3. Increment charts
            setChartData((prevData) => {
              if (prevData.length === 0) return prevData;
              const lastIndex = prevData.length - 1;
              const updated = [...prevData];
              updated[lastIndex] = {
                ...updated[lastIndex],
                total: updated[lastIndex].total + 1,
                allowed: updated[lastIndex].allowed + (newEvent.status === 'ALLOWED' ? 1 : 0),
                blocked: updated[lastIndex].blocked + (newEvent.status === 'BLOCKED' ? 1 : 0)
              };
              return updated;
            });

            // 4. Update threat categories dynamic bar charts if relevant
            if (newEvent.status === 'BLOCKED' || newEvent.status === 'SUSPICIOUS') {
              setThreatCategoriesList((prevCats) => {
                return prevCats.map((cat) => {
                  if (cat.name === newEvent.threatType) {
                    return { ...cat, count: cat.count + 1 };
                  }
                  return cat;
                });
              });
            }
          }
        } catch (err) {
          console.error('Error handling WebSocket live event payload:', err);
        }
      };

      socket.onclose = (event) => {
        setWsConnected(false);
        // Only set wsLost if we closed unexpectedly (not user logged out)
        if (localStorage.getItem('dnsguard_token')) {
          setWsLost(true);
          reconnectTimer = setTimeout(connectWs, 3000); // Reconnect loop every 3 seconds
        }
      };

      socket.onerror = (err) => {
        socket.close();
      };
    };

    connectWs();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      clearTimeout(reconnectTimer);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('dnsguard_token');
    localStorage.removeItem('dnsguard_user');
    if (wsRef.current) {
      wsRef.current.close();
    }
    router.push('/login');
  };

  // Device CRUD Operations
  const handleAddDevice = async (e) => {
    e.preventDefault();
    if (!newDeviceName || !newDeviceIp) return;
    setDevicesLoading(true);
    try {
      const dev = await addDevice(newDeviceName, newDeviceIp);
      setDevices((prev) => [...prev, dev]);
      setNewDeviceName('');
      setNewDeviceIp('');
    } catch (err) {
      alert(err.message || 'Failed to add device');
    } finally {
      setDevicesLoading(false);
    }
  };

  const handleDeleteDevice = async (id) => {
    if (!confirm('Are you sure you want to remove this device?')) return;
    try {
      await deleteDevice(id);
      setDevices((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete device');
    }
  };

  // Custom Rules CRUD Operations
  const handleAddRule = async (e) => {
    e.preventDefault();
    if (!newRuleDomain) return;
    setRulesLoading(true);
    try {
      const r = await addRule(newRuleDomain, newRuleAction);
      // Update rules state
      setRules((prev) => {
        const filtered = prev.filter((item) => item.domain !== r.domain);
        return [...filtered, r];
      });
      setNewRuleDomain('');
    } catch (err) {
      alert(err.message || 'Failed to add custom rule');
    } finally {
      setRulesLoading(false);
    }
  };

  const handleDeleteRule = async (id) => {
    if (!confirm('Are you sure you want to delete this custom policy?')) return;
    try {
      await deleteRule(id);
      setRules((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      alert(err.message || 'Failed to delete custom rule');
    }
  };

  return (
    <>
      <Navbar />

      {/* Main Container */}
      <div className="relative min-h-screen bg-[#070B14] pt-24 pb-12 overflow-hidden">
        {/* Subtle Cyber Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1B3045/10_1px,transparent_1px),linear-gradient(to_bottom,#1B3045/10_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#00D9FF]/5 rounded-full filter blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-[#3B82F6]/5 rounded-full filter blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-6">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">DNS Monitoring Console</h1>
                
                {/* WebSocket live status indicator */}
                <div className="flex items-center">
                  {wsConnected ? (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/20 text-[#22C55E] text-xs font-semibold">
                      <Wifi className="w-3.5 h-3.5" /> LIVE
                    </span>
                  ) : wsLost ? (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EF4444]/10 border border-[#EF4444]/20 text-[#EF4444] text-xs font-semibold animate-pulse">
                      <WifiOff className="w-3.5 h-3.5" /> Live Connection Lost
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#64748B]/10 border border-[#64748B]/20 text-[#94A3B8] text-xs font-semibold">
                      <WifiOff className="w-3.5 h-3.5" /> Connecting Live Feed...
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm text-[#94A3B8] mt-1">
                Authenticated user: <span className="text-[#F8FAFC] font-medium">{user?.email}</span>
              </p>
            </div>

            {/* Time filters & logout buttons */}
            <div className="flex items-center gap-3 flex-wrap">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="bg-[#0E1624] border border-[#1B3045] rounded-lg px-3 py-2 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#00D9FF] cursor-pointer"
              >
                {TIME_RANGES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>

              <button
                onClick={() => setAddUserOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 border border-[#00D9FF]/30 hover:bg-[#00D9FF]/10 rounded-lg text-sm font-semibold text-[#00D9FF] transition-all shadow-[0_0_14px_rgba(0,217,255,0.08)] hover:shadow-[0_0_20px_rgba(0,217,255,0.18)]"
              >
                <UserPlus className="w-4 h-4" /> Add User
              </button>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3.5 py-2 border border-[#EF4444]/40 hover:bg-[#EF4444]/10 rounded-lg text-sm font-semibold text-[#EF4444] transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-lg p-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-[#EF4444] shrink-0" />
              <span className="text-sm text-[#EF4444] font-medium">{error}</span>
            </div>
          )}

          {loading ? (
            /* Skeleton Loading State */
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="h-28 bg-[#0E1624]/40 border border-[#1B3045]/40 rounded-xl animate-pulse" />
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 h-[350px] bg-[#0E1624]/40 border border-[#1B3045]/40 rounded-xl animate-pulse" />
                <div className="h-[350px] bg-[#0E1624]/40 border border-[#1B3045]/40 rounded-xl animate-pulse" />
              </div>
            </div>
          ) : logs.length === 0 ? (
            /* EMPTY STATE */
            <div className="bg-[#0E1624]/30 backdrop-blur-xl border border-[#1B3045] rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto my-12">
              <Shield className="w-16 h-16 text-[#00D9FF] mx-auto mb-4 opacity-80" />
              <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">DNS Not Connected</h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed mb-6">
                Your device or networks are not yet routing traffic to the DNSGuard filter engine. Connect your DNS monitoring setup below to protect and view resolution activity in real time.
              </p>
              <a
                href="#dns-setup-card"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#00D9FF] hover:bg-[#00B5D4] text-[#070B14] text-sm font-bold rounded-lg transition-colors"
              >
                Go to DNS Setup instructions
              </a>
            </div>
          ) : (
            /* ACTIVE DASHBOARD */
            <div className="space-y-8">
              {/* Telemetry Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, idx) => (
                  <StatCard key={stat.id} stat={stat} index={idx} />
                ))}
              </div>

              {/* Activity Chart + System Status */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <ActivityChart data={chartData} title={`DNS Request Trends (${TIME_RANGES.find(t=>t.value === timeRange)?.label})`} />
                </div>
                <SecurityStatus statusItems={systemStatusItems} />
              </div>

              {/* Live DNS logs request table */}
              <div className="relative">
                <DNSRequestTable requests={logs} />
              </div>

              {/* Threat intelligence grids */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ThreatChart data={threatDistribution} />

                {/* Threat Category distribution details */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl p-6"
                >
                  <h3 className="text-base font-semibold text-[#F8FAFC] mb-6">
                    Threat Categories
                  </h3>
                  <div className="space-y-4">
                    {threatCategoriesList.map((cat) => {
                      const maxCount = Math.max(...threatCategoriesList.map((c) => c.count)) || 1;
                      return (
                        <div key={cat.name}>
                          <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-2">
                              <ThreatBadge type={cat.name} size="sm" />
                            </div>
                            <span className="text-sm font-medium text-[#F8FAFC]">{cat.count}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#1B3045] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${(cat.count / maxCount) * 100}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.8 }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: cat.color }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </div>

              {/* Recent Threats details list */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[#1B3045]">
                  <h3 className="text-base font-semibold text-[#F8FAFC]">Recently Detected Threats</h3>
                  <p className="text-sm text-[#94A3B8] mt-0.5">Latest threats caught by user endpoint configuration</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px]">
                    <thead>
                      <tr className="border-b border-[#1B3045]">
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Domain</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Type</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Severity</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Detected</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentThreatsList.map((threat) => (
                        <tr
                          key={threat.id}
                          className="border-b border-[#1B3045]/50 hover:bg-[#142236]/50 transition-colors"
                        >
                          <td className="px-6 py-3.5">
                            <span className="text-sm font-mono text-[#F8FAFC]">{threat.domain}</span>
                          </td>
                          <td className="px-6 py-3.5">
                            <ThreatBadge type={threat.type} />
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-xs font-medium text-[#EF4444]">
                              {threat.severity}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-sm text-[#94A3B8] flex items-center gap-1.5">
                              <Clock className="w-3 h-3" />
                              {threat.detectedAt}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="text-xs px-2 py-0.5 rounded bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20">
                              {threat.source}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>

              {/* Top Blocked Domains List */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="bg-[#0E1624]/25 backdrop-blur-xl border border-[#1B3045]/40 rounded-xl overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[#1B3045]">
                  <h3 className="text-base font-semibold text-[#F8FAFC]">Top Blocked Domains</h3>
                  <p className="text-sm text-[#94A3B8] mt-0.5">Most blocked domains on your endpoints</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px]">
                    <thead>
                      <tr className="border-b border-[#1B3045]">
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Domain</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Blocks</th>
                        <th className="text-left px-6 py-3 text-xs font-medium text-[#94A3B8] uppercase tracking-wider">Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topBlockedDomainsList.map((item, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-[#1B3045]/50 hover:bg-[#142236]/50 transition-colors"
                        >
                          <td className="px-6 py-3">
                            <span className="text-sm font-mono text-[#F8FAFC]">{item.domain}</span>
                          </td>
                          <td className="px-6 py-3">
                            <span className="text-sm font-medium text-[#F8FAFC]">{item.blocks}</span>
                          </td>
                          <td className="px-6 py-3">
                            <ThreatBadge type={item.type} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </div>
          )}

          {/* Setup, Devices, and Custom Filtering Rules configurations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
            
            {/* 1. DNS setup card */}
            <div id="dns-setup-card">
              <SectionHeader
                title="Endpoint Resolution Configuration"
                subtitle="Configure client devices to route resolution queries securely."
              />
              <DNSSetupCard />
            </div>

            {/* 2. Devices and Custom Rules managers */}
            <div className="space-y-8">
              
              {/* Devices Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045] rounded-xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-[#F8FAFC]">Device Endpoints</h3>
                  <p className="text-xs text-[#94A3B8]">Filter events by client IPs</p>
                </div>

                {/* List of active devices */}
                <div className="space-y-2.5 max-h-56 overflow-y-auto mb-6">
                  {devices.length === 0 ? (
                    <p className="text-sm text-[#64748B] text-center py-4">No device endpoints configured</p>
                  ) : (
                    devices.map((device) => (
                      <div
                        key={device.id}
                        className="flex items-center justify-between bg-[#070B14]/40 border border-[#1B3045]/60 rounded-lg px-4 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <Monitor className="w-4 h-4 text-[#00D9FF]" />
                          <div>
                            <p className="font-semibold text-[#F8FAFC]">{device.name}</p>
                            <p className="text-xs text-[#94A3B8] font-mono">{device.identifier}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteDevice(device.id)}
                          className="text-[#64748B] hover:text-[#EF4444] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add device form */}
                <form onSubmit={handleAddDevice} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Device Name"
                    value={newDeviceName}
                    onChange={(e) => setNewDeviceName(e.target.value)}
                    className="bg-[#070B14] border border-[#1B3045] rounded-lg px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#00D9FF]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Device IP (e.g. 192.168.1.1)"
                    value={newDeviceIp}
                    onChange={(e) => setNewDeviceIp(e.target.value)}
                    className="bg-[#070B14] border border-[#1B3045] rounded-lg px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#00D9FF] font-mono"
                  />
                  <button
                    type="submit"
                    disabled={devicesLoading}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#00D9FF] hover:bg-[#00B5D4] text-[#070B14] text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                  >
                    <PlusCircle className="w-4 h-4" /> Add Device
                  </button>
                </form>
              </motion.div>

              {/* Custom Policy Rules Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-[#0E1624]/50 backdrop-blur-xl border border-[#1B3045] rounded-xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-[#F8FAFC]">Custom Policies</h3>
                  <p className="text-xs text-[#94A3B8]">Domain allow/block override</p>
                </div>

                {/* List rules */}
                <div className="space-y-2.5 max-h-56 overflow-y-auto mb-6">
                  {rules.length === 0 ? (
                    <p className="text-sm text-[#64748B] text-center py-4">No custom filter overrides configured</p>
                  ) : (
                    rules.map((rule) => (
                      <div
                        key={rule.id}
                        className="flex items-center justify-between bg-[#070B14]/40 border border-[#1B3045]/60 rounded-lg px-4 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <Sliders className="w-4 h-4 text-[#3B82F6]" />
                          <div>
                            <p className="font-mono font-semibold text-[#F8FAFC]">{rule.domain}</p>
                            <span
                              className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                                rule.action === 'BLOCK'
                                  ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                                  : 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30'
                              }`}
                            >
                              {rule.action}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteRule(rule.id)}
                          className="text-[#64748B] hover:text-[#EF4444] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Add rule form */}
                <form onSubmit={handleAddRule} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Domain (e.g. ad.server.com)"
                    value={newRuleDomain}
                    onChange={(e) => setNewRuleDomain(e.target.value)}
                    className="sm:col-span-2 bg-[#070B14] border border-[#1B3045] rounded-lg px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#00D9FF] font-mono"
                  />
                  <select
                    value={newRuleAction}
                    onChange={(e) => setNewRuleAction(e.target.value)}
                    className="bg-[#070B14] border border-[#1B3045] rounded-lg px-3 py-2 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#00D9FF] cursor-pointer"
                  >
                    <option value="BLOCK">BLOCK</option>
                    <option value="ALLOW">ALLOW</option>
                  </select>
                  <button
                    type="submit"
                    disabled={rulesLoading}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-[#00D9FF] hover:bg-[#00B5D4] text-[#070B14] text-xs font-bold rounded-lg transition-colors disabled:opacity-50"
                  >
                    <PlusCircle className="w-4 h-4" /> Save Rule
                  </button>
                </form>
              </motion.div>

            </div>
          </div>

          {/* Domain Analyzer Checker Tool */}
          <div className="mt-12 bg-[#0A1018]/50 rounded-2xl p-6 sm:p-8">
            <SectionHeader
              title="Real-Time Domain Analyzer"
              subtitle="Evaluate any target domain utilizing threat intelligence classifications."
              align="center"
            />
            <DomainAnalyzer />
          </div>

        </div>
      </div>

      {/* Add User Modal */}
      <AddUserModal
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onSuccess={(email) => {
          setAddUserOpen(false);
        }}
      />
    </>
  );
}
