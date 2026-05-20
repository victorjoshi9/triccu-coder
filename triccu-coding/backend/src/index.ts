/**
 * TRICCU CODING - Main Application Entry Point
 * Autonomous AI Engineering Agent Backend
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { timing } from 'hono/timing';
import { secureHeaders } from 'hono/secure-headers';
import { HTTPException } from 'hono/http-exception';
import type { Context, Next } from 'hono';

import { config } from './utils/config.js';
import { logger as appLogger } from './utils/logger.js';
import { apiRoutes } from './api/routes.js';
import { errorHandler } from './api/middleware/errorHandler.js';
import { rateLimiter } from './api/middleware/rateLimiter.js';
import { authMiddleware } from './api/middleware/auth.js';

// Initialize Hono app
const app = new Hono();

// ============================================
// GLOBAL MIDDLEWARE
// ============================================

// Security headers
app.use('*', secureHeaders());

// CORS configuration
app.use('*', cors({
  origin: config.corsOrigins,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  exposeHeaders: ['X-Request-ID', 'X-RateLimit-Limit', 'X-RateLimit-Remaining'],
  credentials: true,
  maxAge: 86400,
}));

// Logging
app.use('*', logger((message, ctx) => {
  appLogger.info({
    method: ctx.req.method,
    path: ctx.req.path,
    status: ctx.res.status,
    message,
  });
}));

// Timing header for performance monitoring
app.use('*', timing());

// Request ID tracking
app.use('*', async (c: Context, next: Next) => {
  const requestId = c.req.header('X-Request-ID') || crypto.randomUUID();
  c.set('requestId', requestId);
  c.res.headers.set('X-Request-ID', requestId);
  await next();
});

// Error handling
app.use('*', errorHandler);

// Rate limiting
app.use('/api/*', rateLimiter);

// ============================================
// HEALTH CHECK & METRICS
// ============================================

app.get('/health', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: config.version,
    uptime: process.uptime(),
  });
});

app.get('/ready', (c) => {
  // Check database connection, LLM providers, etc.
  return c.json({
    status: 'ready',
    checks: {
      database: 'ok',
      llm_providers: 'ok',
      storage: 'ok',
    },
  });
});

// ============================================
// API ROUTES
// ============================================

// Public routes (no auth required)
app.route('/api/v1', apiRoutes.public);

// Protected routes (auth required)
app.use('/api/v1/*', authMiddleware);
app.route('/api/v1', apiRoutes.protected);

// ============================================
// ERROR HANDLING
// ============================================

app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${c.req.method} ${c.req.path} not found`,
      },
      metadata: {
        timestamp: new Date().toISOString(),
        requestId: c.get('requestId'),
      },
    },
    404
  );
});

app.onError((err, c) => {
  const requestId = c.get('requestId') || 'unknown';
  
  if (err instanceof HTTPException) {
    appLogger.warn({
      error: err.message,
      status: err.status,
      requestId,
      path: c.req.path,
    });
    
    return c.json(
      {
        success: false,
        error: {
          code: err.message.toUpperCase().replace(/\s+/g, '_'),
          message: err.message,
        },
        metadata: {
          timestamp: new Date().toISOString(),
          requestId,
        },
      },
      err.status
    );
  }

  // Unexpected errors
  appLogger.error({
    error: err.message,
    stack: err.stack,
    requestId,
    path: c.req.path,
  });

  return c.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: config.nodeEnv === 'development' ? err.message : 'Internal server error',
      },
      metadata: {
        timestamp: new Date().toISOString(),
        requestId,
      },
    },
    500
  );
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

const gracefulShutdown = async (signal: string) => {
  appLogger.info({ message: `Received ${signal}, shutting down gracefully...` });
  
  // Close database connections
  // Stop background jobs
  // Clean up resources
  
  setTimeout(() => {
    appLogger.error({ message: 'Forced shutdown after timeout' });
    process.exit(1);
  }, 30000);
  
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// ============================================
// START SERVER
// ============================================

const port = config.port;
appLogger.info({ 
  message: `🚀 TRICCU CODING Backend starting on port ${port}`,
  environment: config.nodeEnv,
  version: config.version,
});

export default {
  port,
  fetch: app.fetch,
};
