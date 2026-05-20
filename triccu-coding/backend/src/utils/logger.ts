/**
 * TRICCU CODING - Logger Utility
 * Structured logging with Pino
 */

import pino from 'pino';
import { config } from './config.js';

const getTransport = () => {
  if (config.nodeEnv === 'production' || config.logFormat === 'json') {
    return undefined; // JSON format in production
  }
  
  return {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  };
};

export const logger = pino({
  level: config.logLevel,
  transport: getTransport(),
  base: {
    environment: config.nodeEnv,
    version: config.version,
  },
  formatters: {
    level: (label) => ({ level: label.toUpperCase() }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

// Contextual logger for requests
export function createRequestLogger(requestId: string) {
  return logger.child({ requestId });
}

// Performance timing utility
export function createTimer(label: string) {
  const start = performance.now();
  
  return {
    end: (metadata?: Record<string, any>) => {
      const duration = performance.now() - start;
      logger.debug({ 
        label, 
        duration: `${duration.toFixed(2)}ms`,
        ...metadata 
      });
      return duration;
    },
  };
}

// Log levels helper
export const logLevels = {
  debug: (msg: string, data?: any) => logger.debug({ msg, ...data }),
  info: (msg: string, data?: any) => logger.info({ msg, ...data }),
  warn: (msg: string, data?: any) => logger.warn({ msg, ...data }),
  error: (msg: string, data?: any) => logger.error({ msg, ...data }),
};
