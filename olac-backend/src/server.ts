import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from './config/env';
import routes from './routes';
import olacGatewayRouter from './routes/olacGateway';
import adminLogsRouter from './routes/adminLogs';
import enterpriseRouter from './routes/enterprise';
import mvpRouter from './routes/mvp';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logging (development)
if (config.nodeEnv === 'development') {
  app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use('/api', routes);
// Admin Logs route
app.use('/api/admin/logs', adminLogsRouter);

// Enterprise & Plan Management Routes
app.use('/api', enterpriseRouter);

// MVP Routes (Directly mounted to support /install/sdk-node and /v1/...)
app.use('/', mvpRouter);

// OLAC Gateway (Public facing endpoints protected by API Key)
app.use('/v1/olac', olacGatewayRouter);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Route not found',
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: config.nodeEnv === 'development' ? err.message : undefined,
  });
});

// Start server
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`🚀 OLAC Backend server running on port ${PORT}`);
  console.log(`📡 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Sui RPC: ${config.suiRpcUrl}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📋 API: http://localhost:${PORT}/api`);
});

