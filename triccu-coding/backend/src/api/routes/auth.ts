/**
 * TRICCU CODING - Authentication Routes
 */

import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

import { config } from '../../utils/config.js';
import { createError } from '../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { createClient } from '@supabase/supabase-js';

export const authRoutes = new Hono();

const supabase = createClient(
  config.supabaseUrl,
  config.supabaseServiceRoleKey
);

// Validation schemas
const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase, and number'
  ),
  full_name: z.string().min(1).max(100).optional(),
});

// ============================================
// POST /auth/signin - Sign in user
// ============================================
authRoutes.post(
  '/signin',
  zValidator('json', signInSchema),
  async (c) => {
    const body = c.req.valid('json');
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });
      
      if (error || !data.user) {
        logger.warn({
          message: 'Failed sign in attempt',
          email: body.email,
          error: error?.message,
        });
        throw createError.unauthorized('Invalid credentials');
      }
      
      logger.info({
        message: 'User signed in',
        userId: data.user.id,
        email: data.user.email,
      });
      
      return c.json({
        success: true,
        data: {
          user: {
            id: data.user.id,
            email: data.user.email,
            full_name: data.user.user_metadata?.full_name,
          },
          session: {
            access_token: data.session?.access_token,
            refresh_token: data.session?.refresh_token,
            expires_in: data.session?.expires_in,
          },
        },
        metadata: {
          timestamp: new Date().toISOString(),
          requestId: c.get('requestId'),
        },
      });
    } catch (error) {
      if (error instanceof createError.constructor) {
        throw error;
      }
      logger.error({ message: 'Sign in error', error });
      throw createError.internal('Authentication failed');
    }
  }
);

// ============================================
// POST /auth/signup - Register new user
// ============================================
authRoutes.post(
  '/signup',
  zValidator('json', signUpSchema),
  async (c) => {
    const body = c.req.valid('json');
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email: body.email,
        password: body.password,
        options: {
          data: {
            full_name: body.full_name,
          },
        },
      });
      
      if (error || !data.user) {
        logger.warn({
          message: 'Failed sign up attempt',
          email: body.email,
          error: error?.message,
        });
        throw createError.validation({ email: error?.message }, 'Registration failed');
      }
      
      logger.info({
        message: 'New user registered',
        userId: data.user.id,
        email: data.user.email,
      });
      
      return c.json({
        success: true,
        data: {
          user: {
            id: data.user.id,
            email: data.user.email,
            full_name: data.user.user_metadata?.full_name,
          },
          requires_confirmation: !data.session,
          message: data.session 
            ? 'Account created successfully'
            : 'Account created. Please check your email to confirm.',
        },
        metadata: {
          timestamp: new Date().toISOString(),
          requestId: c.get('requestId'),
        },
      }, 201);
    } catch (error) {
      if (error instanceof createError.constructor) {
        throw error;
      }
      logger.error({ message: 'Sign up error', error });
      throw createError.internal('Registration failed');
    }
  }
);

// ============================================
// POST /auth/signout - Sign out user
// ============================================
authRoutes.post('/signout', async (c) => {
  const authHeader = c.req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw createError.unauthorized('Missing authentication token');
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    await supabase.auth.admin.signOut(token);
    
    logger.info({ message: 'User signed out' });
    
    return c.json({
      success: true,
      data: { signed_out: true },
      metadata: {
        timestamp: new Date().toISOString(),
        requestId: c.get('requestId'),
      },
    });
  } catch (error) {
    logger.error({ message: 'Sign out error', error });
    throw createError.internal('Sign out failed');
  }
});

// ============================================
// POST /auth/reset-password - Request password reset
// ============================================
authRoutes.post(
  '/reset-password',
  zValidator('json', z.object({
    email: z.string().email(),
  })),
  async (c) => {
    const body = c.req.valid('json');
    
    try {
      await supabase.auth.resetPasswordForEmail(body.email, {
        redirectTo: `${config.corsOrigins[0]}/reset-password`,
      });
      
      logger.info({
        message: 'Password reset requested',
        email: body.email,
      });
      
      return c.json({
        success: true,
        data: { 
          requested: true,
          message: 'If an account exists with this email, you will receive password reset instructions.',
        },
        metadata: {
          timestamp: new Date().toISOString(),
          requestId: c.get('requestId'),
        },
      });
    } catch (error) {
      logger.error({ message: 'Password reset error', error });
      throw createError.internal('Password reset failed');
    }
  }
);

// ============================================
// GET /auth/providers - Get available auth providers
// ============================================
authRoutes.get('/providers', (c) => {
  return c.json({
    success: true,
    data: {
      providers: ['email'],
      oauth_providers: [], // Add Google, GitHub, etc. if configured
    },
    metadata: {
      timestamp: new Date().toISOString(),
      requestId: c.get('requestId'),
    },
  });
});
