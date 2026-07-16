import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { Server } from 'socket.io';
import { config } from './config';
import authRoutes from './auth/auth.routes';
import { setupSocketHandlers } from './chat/socket.handler';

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

setupSocketHandlers(io);

if (config.isProduction) {
  const publicPath = path.join(__dirname, '..', 'public');
  app.use(express.static(publicPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path === '/health') {
      next();
      return;
    }
    res.sendFile(path.join(publicPath, 'index.html'));
  });
}

server.listen(config.port, () => {
  console.log(`RandomChat backend running on port ${config.port}`);
});
