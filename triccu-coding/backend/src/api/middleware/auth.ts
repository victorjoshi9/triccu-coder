/**
 * TRICCU CODING - Authentication Middleware
 * JWT-based authentication with Supabase
 */

import type { Context, Next } from 'hono';
import { createError } from './errorHandler.js';
import { config } from '../../utils/config.js';
import { logger } from '../../utils/logger.js';
import { createClient, type User } from '@supabase/supabase-js';

// Extend Hono context with user info
declare module 'hono' {
  interface ContextVariableMap {
    userId?: string;
    user?: User;
  }
}

const supabase = createClient(
  config.supabaseUrl,
  config.supabaseServiceRoleKey
);

// Skip auth for these paths
const publicPaths = [
  '/health',
  '/ready',
  '/api/v1/auth/signin',
  '/api/v1/auth/signup',
  '/api/v1/public',
];

export const authMiddleware = async (c: Context, next: Next) => {
  // Check if path is public
  const isPublicPath = publicPaths.some(path => c.req.path.startsWith(path));
  if (isPublicPath) {
    await next();
    return;
  }
  
  try {
    // Extract Authorization header
    const authHeader = c.req.header('Authorization');
    if (!authHeader) {
      throw createError.unauthorized('Missing authorization header');
    }
    
    // Parse Bearer token
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw createError.unauthorized('Invalid authorization format');
    }
    
    const token = parts[1];
    
    // Verify token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      logger.warn({
        message: 'Invalid or expired token',
        error: error?.message,
        path: c.req.path,
      });
      throw createError.unauthorized('Invalid or expired token');
    }
    
    // Set user in context
    c.set('userId', user.id);
    c.set('user', user);
    
    // Continue to next middleware/route
    await next();
  } catch (error) {
    if (error instanceof createError.constructor) {
      throw error;
    }
    
    logger.error({
      message: 'Authentication error',
      error: error instanceof Error ? error.message : 'Unknown error',
      path: c.req.path,
    });
    
    throw createError.unauthorized('Authentication failed');
  }
};

// Optional auth - doesn't fail if no token, but sets user if valid
export const optionalAuthMiddleware = async (c: Context, next: Next) => {
  try {
    const authHeader = c.req.header('Authorization');
    if (!authHeader) {
      await next();
      return;
    }
    
    const parts = authHeader.split(' ');
    if (parts.length === 2 && parts[0] === 'Bearer') {
      const token = parts[1];
      const { data: { user } } = await supabase.auth.getUser(token);
      
      if (user) {
        c.set('userId', user.id);
        c.set('user', user);
      }
    }
  } catch (error) {
    // Silently ignore auth errors for optional auth
    logger.debug({ message: 'Optional auth failed', error });
  }
  
  await next();
};

// Role-based access control
export function requireRole(...roles: string[]) {
  return async (c: Context, next: Next) => {
    const user = c.get('user');
    
    if (!user) {
      throw createError.unauthorized('Authentication required');
    }
    
    // Get user role from metadata or profiles table
    const userRole = user.user_metadata?.role || 'user';
    
    if (!roles.includes(userRole)) {
      logger.warn({
        message: 'Insufficient permissions',
        userId: user.id,
        userRole,
        requiredRoles: roles,
        path: c.req.path,
      });
      throw createError.forbidden(`Required role: ${roles.join(' or ')}`);
    }
    
    await next();
  };
}

// Helper to get current user from context
export function getCurrentUser(c: Context): User | undefined {
  return c.get('user');
}

export function getCurrentUserId(c: Context): string | undefined {
  return c.get('userId');
}
