import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { config } from '../../config';
import { logger } from '../../utils/logger';

export async function analyticsRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  // Get analytics dashboard data
  fastify.get('/dashboard', async (request, reply) => {
    try {
      const queryParams = new URLSearchParams(request.query as any);
      
      const response = await fetch(`http://localhost:${config.ports.analytics}/api/v1/analytics/dashboard?${queryParams}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get analytics dashboard proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to get analytics dashboard',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get compliance metrics
  fastify.get('/compliance', async (request, reply) => {
    try {
      const queryParams = new URLSearchParams(request.query as any);
      
      const response = await fetch(`http://localhost:${config.ports.analytics}/api/v1/analytics/compliance?${queryParams}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get compliance metrics proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to get compliance metrics',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get test case generation metrics
  fastify.get('/test-cases', async (request, reply) => {
    try {
      const queryParams = new URLSearchParams(request.query as any);
      
      const response = await fetch(`http://localhost:${config.ports.analytics}/api/v1/analytics/test-cases?${queryParams}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get test case metrics proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to get test case metrics',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get user engagement metrics
  fastify.get('/engagement', async (request, reply) => {
    try {
      const queryParams = new URLSearchParams(request.query as any);
      
      const response = await fetch(`http://localhost:${config.ports.analytics}/api/v1/analytics/engagement?${queryParams}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get engagement metrics proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to get engagement metrics',
          timestamp: new Date(),
        },
      });
    }
  });

  // Export analytics data
  fastify.get('/export', async (request, reply) => {
    try {
      const queryParams = new URLSearchParams(request.query as any);
      
      const response = await fetch(`http://localhost:${config.ports.analytics}/api/v1/analytics/export?${queryParams}`);
      
      if (response.ok) {
        const buffer = await response.arrayBuffer();
        const contentType = response.headers.get('content-type') || 'application/octet-stream';
        const contentDisposition = response.headers.get('content-disposition') || 'attachment; filename=analytics-export.csv';
        
        return reply
          .type(contentType)
          .header('Content-Disposition', contentDisposition)
          .send(Buffer.from(buffer));
      } else {
        const data = await response.json();
        return reply.status(response.status).send(data);
      }

    } catch (error) {
      logger.error('Export analytics proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to export analytics data',
          timestamp: new Date(),
        },
      });
    }
  });
}
