/**
 * TRICCU CODING - User Routes
 */

import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

import type { ApiResponse, UserProfile } from '../../types/index.js';
import { getCurrentUserId, getCurrentUser } from '../middleware/auth.js';
import { createError } from '../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import { createClient } from '@supabase/supabase-js';
import { config } from '../../utils/config.js';

export const userRoutes = new Hono();

const supabase = createClient(
  config.supabaseUrl,
  config.supabaseServiceRoleKey
);

// Validation schemas
const updateProfileSchema = z.object({
  full_name: z.string().min(1).max(100).optional(),
  avatar_url: z.string().url().optional(),
  preferences: z.object({
    theme: z.enum(['light', 'dark', 'gold']).optional(),
    default_auth_provider: z.enum(['supabase', 'clerk', 'auth0', 'firebase']).optional(),
    default_ui_theme: z.string().optional(),
    notifications_enabled: z.boolean().optional(),
  }).optional(),
});

// ============================================
// GET /users/me - Get current user profile
// ============================================
userRoutes.get('/me', async (c) => {
  const userId = getCurrentUserId(c);
  
  if (!userId) {
    throw createError.unauthorized('User ID not found');
  }
  
  try {
    // Fetch user profile from database
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error || !profile) {
      throw createError.notFound('Profile');
    }
    
    return c.json<ApiResponse<UserProfile>>({
      success: true,
      data: profile as UserProfile,
      metadata: {
        timestamp: new Date().toISOString(),
        requestId: c.get('requestId'),
      },
    });
  } catch (error) {
    if (error instanceof createError.constructor) {
      throw error;
    }
    logger.error({ message: 'Failed to fetch profile', error, userId });
    throw createError.internal('Failed to fetch user profile');
  }
});

// ============================================
// PUT /users/me - Update current user profile
// ============================================
userRoutes.put(
  '/me',
  zValidator('json', updateProfileSchema),
  async (c) => {
    const userId = getCurrentUserId(c);
    const body = c.req.valid('json');
    
    if (!userId) {
      throw createError.unauthorized('User ID not found');
    }
    
    try {
      // Update user profile
      const { data: profile, error } = await supabase
        .from('profiles')
        .update({
          ...body,
          updated_at: new Date().toISOString(),
        })
        .eq('id', userId)
        .select()
        .single();
    
    if (error || !profile) {
      throw createError.internal('Failed to update profile');
    }
    
    logger.info({
      message: 'Profile updated',
      userId,
      updates: Object.keys(body),
    });
    
    return c.json<ApiResponse<UserProfile>>({
      success: true,
      data: profile as UserProfile,
      metadata: {
        timestamp: new Date().toISOString(),
        requestId: c.get('requestId'),
      },
    });
  } catch (error) {
    if (error instanceof createError.constructor) {
      throw error;
    }
    logger.error({ message: 'Failed to update profile', error, userId });
    throw createError.internal('Failed to update user profile');
  }
});

// ============================================
// GET /users/me/subscription - Get user subscription
// ============================================
userRoutes.get('/me/subscription', async (c) => {
  const userId = getCurrentUserId(c);
  
  if (!userId) {
    throw createError.unauthorized('User ID not found');
  }
  
  try {
    const { data: subscription, error } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (error || !subscription) {
      throw createError.notFound('Subscription');
    }
    
    return c.json<ApiResponse<any>>({
      success: true,
      data: subscription,
      metadata: {
        timestamp: new Date().toISOString(),
        requestId: c.get('requestId'),
      },
    });
  } catch (error) {
    if (error instanceof createError.constructor) {
      throw error;
    }
    logger.error({ message: 'Failed to fetch subscription', error, userId });
    throw createError.internal('Failed to fetch subscription');
  }
});

// ============================================
// GET /users/me/usage - Get API usage stats
// ============================================
userRoutes.get('/me/usage', async (c) => {
  const userId = getCurrentUserId(c);
  
  if (!userId) {
    throw createError.unauthorized('User ID not found');
  }
  
  try {
    // Get usage for last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { data: usage, error } = await supabase
      .from('api_usage')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: false });
    
    if (error) {
      throw error;
    }
    
    // Calculate summary
    const totalTokens = usage?.reduce((sum, u) => sum + u.tokens_used, 0) || 0;
    const totalCost = usage?.reduce((sum, u) => sum + parseFloat(u.cost_usd.toString()), 0) || 0;
    const totalRequests = usage?.length || 0;
    
    return c.json<ApiResponse<any>>({
      success: true,
      data: {
        period: 'last_30_days',
        summary: {
          total_requests: totalRequests,
          total_tokens: totalTokens,
          total_cost_usd: totalCost,
        },
        usage,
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
    logger.error({ message: 'Failed to fetch usage', error, userId });
    throw createError.internal('Failed to fetch usage stats');
  }
});

// ============================================
// GET /users/me/integrations - Get user integrations
// ============================================
userRoutes.get('/me/integrations', async (c) => {
  const userId = getCurrentUserId(c);
  
  if (!userId) {
    throw createError.unauthorized('User ID not found');
  }
  
  try {
    const { data: integrations, error } = await supabase
      .from('integrations')
      .select('id, provider, name, is_active, created_at, updated_at')
      .eq('user_id', userId);
    
    if (error) {
      throw error;
    }
    
    return c.json<ApiResponse<any>>({
      success: true,
      data: integrations || [],
      metadata: {
        timestamp: new Date().toISOString(),
        requestId: c.get('requestId'),
      },
    });
  } catch (error) {
    if (error instanceof createError.constructor) {
      throw error;
    }
    logger.error({ message: 'Failed to fetch integrations', error, userId });
    throw createError.internal('Failed to fetch integrations');
  }
});
