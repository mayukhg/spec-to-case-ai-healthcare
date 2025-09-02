import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { config } from '../../config';
import { logger } from '../../utils/logger';

export async function testCaseRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  // Generate test cases from document
  fastify.post('/generate', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.ai}/api/v1/ai/generate-test-cases`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Generate test cases proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to generate test cases',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get test cases for document
  fastify.get('/document/:documentId', async (request, reply) => {
    try {
      const { documentId } = request.params as { documentId: string };
      const queryParams = new URLSearchParams(request.query as any);
      
      const response = await fetch(`http://localhost:${config.ports.ai}/api/v1/ai/test-cases/document/${documentId}?${queryParams}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get test cases proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to retrieve test cases',
          timestamp: new Date(),
        },
      });
    }
  });

  // Update test case
  fastify.put('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const response = await fetch(`http://localhost:${config.ports.ai}/api/v1/ai/test-cases/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Update test case proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to update test case',
          timestamp: new Date(),
        },
      });
    }
  });

  // Delete test case
  fastify.delete('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const response = await fetch(`http://localhost:${config.ports.ai}/api/v1/ai/test-cases/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Delete test case proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to delete test case',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get test case by ID
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const response = await fetch(`http://localhost:${config.ports.ai}/api/v1/ai/test-cases/${id}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get test case proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to retrieve test case',
          timestamp: new Date(),
        },
      });
    }
  });
}
