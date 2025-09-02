import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { config } from '../../config';
import { logger } from '../../utils/logger';

export async function authRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  // Register user
  fastify.post('/register', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.user}/api/v1/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Register user proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to register user',
          timestamp: new Date(),
        },
      });
    }
  });

  // Login user
  fastify.post('/login', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.user}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Login user proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to login user',
          timestamp: new Date(),
        },
      });
    }
  });

  // Refresh token
  fastify.post('/refresh', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.user}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Refresh token proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to refresh token',
          timestamp: new Date(),
        },
      });
    }
  });

  // Logout user
  fastify.post('/logout', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.user}/api/v1/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': request.headers.authorization || '',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Logout user proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to logout user',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get current user profile
  fastify.get('/me', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.user}/api/v1/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': request.headers.authorization || '',
        },
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get user profile proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to get user profile',
          timestamp: new Date(),
        },
      });
    }
  });

  // Update user profile
  fastify.put('/me', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.user}/api/v1/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': request.headers.authorization || '',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Update user profile proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to update user profile',
          timestamp: new Date(),
        },
      });
    }
  });

  // Change password
  fastify.post('/change-password', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.user}/api/v1/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': request.headers.authorization || '',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Change password proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to change password',
          timestamp: new Date(),
        },
      });
    }
  });
}
