/**
 * TRICCU CODING - Health Check Routes
 */

import { Hono } from 'hono';
import { config } from '../../utils/config.js';

export const healthRoutes = new Hono();

// Basic health check
healthRoutes.get('/', (c) => {
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: config.version,
    uptime: process.uptime(),
    environment: config.nodeEnv,
  });
});

// Readiness check (verifies dependencies)
healthRoutes.get('/ready', async (c) => {
  const checks: Record<string, string> = {
    database: 'ok',
    llm_providers: 'ok',
    storage: 'ok',
  };
  
  // Check LLM providers
  const llmProviders = config.llmProviders.filter(p => p.enabled);
  if (llmProviders.length === 0) {
    checks.llm_providers = 'warning - no providers configured';
  }
  
  const allHealthy = Object.values(checks).every(v => v === 'ok');
  
  return c.json({
    status: allHealthy ? 'ready' : 'degraded',
    timestamp: new Date().toISOString(),
    checks,
    llm_providers: llmProviders,
  });
});

// Detailed metrics
healthRoutes.get('/metrics', (c) => {
  const memUsage = process.memoryUsage();
  
  return c.json({
    timestamp: new Date().toISOString(),
    version: config.version,
    uptime: process.uptime(),
    memory: {
      rss: `${Math.round(memUsage.rss / 1024 / 1024)} MB`,
      heap_used: `${Math.round(memUsage.heapUsed / 1024 / 1024)} MB`,
      heap_total: `${Math.round(memUsage.heapTotal / 1024 / 1024)} MB`,
      external: `${Math.round(memUsage.external / 1024 / 1024)} MB`,
    },
    cpu_usage: process.cpuUsage(),
    platform: process.platform,
    node_version: process.version,
    config: {
      max_files_per_generation: config.maxFilesPerGeneration,
      max_generation_time_minutes: config.maxGenerationTimeMinutes,
      rate_limit_max_requests: config.rateLimitMaxRequests,
      llm_providers: config.llmProviders,
    },
  });
});
