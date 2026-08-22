require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const authRoutes = require('./routes/auth');
const { router: dnsRoutes, setWsClients } = require('./routes/dns');
const deviceRoutes = require('./routes/devices');
const ruleRoutes = require('./routes/rules');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'dnsguard_super_secure_jwt_secret_key_123!';

// Global Map for tracking user socket connections
const wsClients = new Map(); // userId -> Set of WS sockets
setWsClients(wsClients);

// Middleware
app.use(cors({
  origin: '*', // Allow all for development testing
  credentials: true
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dns', dnsRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/rules', ruleRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'DNSGuard AI Monitoring Backend is active.' });
});

// WebSocket Authentication & Flow
wss.on('connection', (ws) => {
  console.log('New WebSocket connection established.');
  let authenticatedUser = null;

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      if (data.type === 'auth') {
        const token = data.token;
        if (!token) {
          ws.send(JSON.stringify({ type: 'auth_error', message: 'No token provided' }));
          return;
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        authenticatedUser = decoded.id;

        if (!wsClients.has(authenticatedUser)) {
          wsClients.set(authenticatedUser, new Set());
        }
        wsClients.get(authenticatedUser).add(ws);

        ws.send(JSON.stringify({ type: 'auth_ok', message: 'Authenticated successfully' }));
        console.log(`WebSocket authenticated for User: ${authenticatedUser}`);
      }
    } catch (err) {
      console.error('WebSocket message parsing/verification failed:', err);
      ws.send(JSON.stringify({ type: 'error', message: 'Failed to process message' }));
    }
  });

  ws.on('close', () => {
    if (authenticatedUser && wsClients.has(authenticatedUser)) {
      const userSockets = wsClients.get(authenticatedUser);
      userSockets.delete(ws);
      if (userSockets.size === 0) {
        wsClients.delete(authenticatedUser);
      }
      console.log(`WebSocket disconnected for User: ${authenticatedUser}`);
    } else {
      console.log('Unauthenticated WebSocket connection closed.');
    }
  });

  ws.on('error', (err) => {
    console.error('WebSocket connection error:', err);
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`DNSGuard Backend Server running on port ${PORT}`);
});
