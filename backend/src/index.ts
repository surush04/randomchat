import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { Server } from 'socket.io';
import { config } from './config';
import authRoutes from './auth/auth.routes';
import adminRoutes from './admin/admin.routes';
import legalRoutes from './legal/legal.routes';
import { bootstrapAdmin } from './auth/auth.service';
import { setupSocketHandlers } from './chat/socket.handler';
import { seedModerationIfNeeded } from './moderation/seed';

const app = express();
const server = http.createServer(app);

const corsOptions =
  config.corsOrigins.length === 1 && config.corsOrigins[0] === '*'
    ? { origin: true, credentials: true }
    : { origin: config.corsOrigins, credentials: true };

const io = new Server(server, {
  cors: {
    ...corsOptions,
    methods: ['GET', 'POST'],
  },
});

app.use(cors(corsOptions));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'randomchat' });
});

app.use('/api/auth', authRoutes);
app.use('/api/legal', legalRoutes);
app.use('/api/admin', adminRoutes);

setupSocketHandlers(io);

bootstrapAdmin().catch((err) => {
  console.error('Failed to bootstrap admin:', err);
});

seedModerationIfNeeded().catch((err) => {
  console.error('Failed to seed moderation:', err);
});

if (config.isProduction) {
  const publicPath = path.join(__dirname, '..', 'public');
  app.use(express.static(publicPath));
  app.get('/admin', (_req, res) => {
    res.sendFile(path.join(publicPath, 'admin.html'));
  });
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path === '/health' || req.path === '/admin') {
      next();
      return;
    }
    res.sendFile(path.join(publicPath, 'index.html'));
  });
}

server.listen(config.port, () => {
  console.log(`RandomChat backend running on port ${config.port}`);
});
