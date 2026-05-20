/**
 * TRICCU CODING - API Routes
 * Organizes public and protected routes
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';

// Route handlers
import { healthRoutes } from './routes/health.js';
import { projectRoutes } from './routes/projects.js';
import { generationRoutes } from './routes/generations.js';
import { authRoutes } from './routes/auth.js';
import { userRoutes } from './routes/users.js';

// Create route groups
const publicRoutes = new Hono();
const protectedRoutes = new Hono();

// ============================================
// PUBLIC ROUTES (No authentication required)
// ============================================

// Health checks
publicRoutes.route('/health', healthRoutes);

// Authentication endpoints
publicRoutes.route('/auth', authRoutes);

// Public API documentation
publicRoutes.get('/docs', (c) => {
  return c.json({
    name: 'TRICCU CODING API',
    version: '1.0.0',
    description: 'Autonomous AI Engineering Agent API',
    endpoints: {
      public: [
        'GET /health',
        'GET /ready',
        'POST /auth/signin',
        'POST /auth/signup',
      ],
      protected: [
        'GET /projects',
        'POST /projects',
        'GET /projects/:id',
        'PUT /projects/:id',
        'DELETE /projects/:id',
        'GET /generations/:id',
        'POST /generations/:id/retry',
        'GET /users/me',
        'PUT /users/me',
      ],
    },
  });
});

// ============================================
// PROTECTED ROUTES (Authentication required)
// ============================================

// Projects management
protectedRoutes.route('/projects', projectRoutes);

// Generation sessions
protectedRoutes.route('/generations', generationRoutes);

// User profile & settings
protectedRoutes.route('/users', userRoutes);

// Export routes
export const apiRoutes = {
  public: publicRoutes,
  protected: protectedRoutes,
};
