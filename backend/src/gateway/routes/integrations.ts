import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { config } from '../../config';
import { logger } from '../../utils/logger';

export async function integrationRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  // List available integrations
  fastify.get('/', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.integration}/api/v1/integrations`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('List integrations proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to list integrations',
          timestamp: new Date(),
        },
      });
    }
  });

  // Test integration connection
  fastify.post('/:type/test', async (request, reply) => {
    try {
      const { type } = request.params as { type: string };
      
      const response = await fetch(`http://localhost:${config.ports.integration}/api/v1/integrations/${type}/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Test integration proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to test integration',
          timestamp: new Date(),
        },
      });
    }
  });

  // Sync test case to integration
  fastify.post('/:type/sync', async (request, reply) => {
    try {
      const { type } = request.params as { type: string };
      
      const response = await fetch(`http://localhost:${config.ports.integration}/api/v1/integrations/${type}/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Sync integration proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to sync to integration',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get integration configuration
  fastify.get('/:type/config', async (request, reply) => {
    try {
      const { type } = request.params as { type: string };
      
      const response = await fetch(`http://localhost:${config.ports.integration}/api/v1/integrations/${type}/config`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get integration config proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to get integration configuration',
          timestamp: new Date(),
        },
      });
    }
  });

  // Update integration configuration
  fastify.put('/:type/config', async (request, reply) => {
    try {
      const { type } = request.params as { type: string };
      
      const response = await fetch(`http://localhost:${config.ports.integration}/api/v1/integrations/${type}/config`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Update integration config proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to update integration configuration',
          timestamp: new Date(),
        },
      });
    }
  });
}
