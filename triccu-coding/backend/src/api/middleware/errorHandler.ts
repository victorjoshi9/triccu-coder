/**
 * TRICCU CODING - Error Handler Middleware
 */

import type { Context, Next } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { logger } from '../utils/logger.js';

export class AppError extends Error {
  constructor(
    public code: string,
    public status: number = 500,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler = async (c: Context, next: Next) => {
  try {
    await next();
  } catch (err) {
    const requestId = c.get('requestId') || 'unknown';
    
    if (err instanceof AppError) {
      logger.warn({
        error: err.code,
        message: err.message,
        status: err.status,
        requestId,
        details: err.details,
      });
      
      throw new HTTPException(err.status, {
        message: err.message,
        cause: err,
      });
    }
    
    if (err instanceof HTTPException) {
      throw err;
    }
    
    // Unexpected errors
    logger.error({
      error: err instanceof Error ? err.message : 'Unknown error',
      stack: err instanceof Error ? err.stack : undefined,
      requestId,
      path: c.req.path,
      method: c.req.method,
    });
    
    throw new HTTPException(500, {
      message: 'Internal server error',
      cause: err,
    });
  }
};

// Error codes
export const ErrorCodes = {
  // Authentication & Authorization
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  
  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_INPUT: 'INVALID_INPUT',
  
  // Resource errors
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  ALREADY_EXISTS: 'ALREADY_EXISTS',
  
  // Generation errors
  GENERATION_FAILED: 'GENERATION_FAILED',
  LLM_ERROR: 'LLM_ERROR',
  TIMEOUT: 'TIMEOUT',
  RATE_LIMITED: 'RATE_LIMITED',
  
  // Integration errors
  INTEGRATION_ERROR: 'INTEGRATION_ERROR',
  DEPLOYMENT_FAILED: 'DEPLOYMENT_FAILED',
  
  // System errors
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

// Helper functions to create common errors
export const createError = {
  unauthorized: (message = 'Unauthorized') => 
    new AppError(ErrorCodes.UNAUTHORIZED, 401, message),
  
  forbidden: (message = 'Forbidden') => 
    new AppError(ErrorCodes.FORBIDDEN, 403, message),
  
  notFound: (resource: string, id?: string) => {
    const message = id 
      ? `${resource} with id '${id}' not found`
      : `${resource} not found`;
    return new AppError(ErrorCodes.NOT_FOUND, 404, message);
  },
  
  validation: (details: any, message = 'Validation failed') => 
    new AppError(ErrorCodes.VALIDATION_ERROR, 400, message, details),
  
  conflict: (message = 'Resource already exists') => 
    new AppError(ErrorCodes.CONFLICT, 409, message),
  
  generationFailed: (message: string, details?: any) => 
    new AppError(ErrorCodes.GENERATION_FAILED, 500, message, details),
  
  llmError: (provider: string, message: string) => 
    new AppError(ErrorCodes.LLM_ERROR, 502, `LLM provider (${provider}) error: ${message}`),
  
  rateLimited: (retryAfter: number) => 
    new AppError(ErrorCodes.RATE_LIMITED, 429, 'Rate limit exceeded', { retryAfter }),
  
  internal: (message = 'Internal server error', details?: any) => 
    new AppError(ErrorCodes.INTERNAL_ERROR, 500, message, details),
};
