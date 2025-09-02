import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { config } from '../../config';
import { logger } from '../../utils/logger';

export async function documentRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  // Proxy to document service
  fastify.addHook('preHandler', async (request, reply) => {
    // Add authentication middleware here
    // For now, we'll skip authentication for development
  });

  // Upload document
  fastify.post('/upload', async (request, reply) => {
    try {
      const response = await fetch(`http://localhost:${config.ports.document}/api/v1/documents/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request.body),
      });

      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Document upload proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to upload document',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get document by ID
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const response = await fetch(`http://localhost:${config.ports.document}/api/v1/documents/${id}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Get document proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to retrieve document',
          timestamp: new Date(),
        },
      });
    }
  });

  // List documents
  fastify.get('/', async (request, reply) => {
    try {
      const queryParams = new URLSearchParams(request.query as any);
      
      const response = await fetch(`http://localhost:${config.ports.document}/api/v1/documents?${queryParams}`);
      const data = await response.json();
      
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('List documents proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to list documents',
          timestamp: new Date(),
        },
      });
    }
  });

  // Delete document
  fastify.delete('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const response = await fetch(`http://localhost:${config.ports.document}/api/v1/documents/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      return reply.status(response.status).send(data);

    } catch (error) {
      logger.error('Delete document proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to delete document',
          timestamp: new Date(),
        },
      });
    }
  });

  // Download document
  fastify.get('/:id/download', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      
      const response = await fetch(`http://localhost:${config.ports.document}/api/v1/documents/${id}/download`);
      
      if (response.ok) {
        const buffer = await response.arrayBuffer();
        const contentType = response.headers.get('content-type') || 'application/octet-stream';
        const contentDisposition = response.headers.get('content-disposition') || '';
        
        return reply
          .type(contentType)
          .header('Content-Disposition', contentDisposition)
          .send(Buffer.from(buffer));
      } else {
        const data = await response.json();
        return reply.status(response.status).send(data);
      }

    } catch (error) {
      logger.error('Download document proxy error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'PROXY_ERROR',
          message: 'Failed to download document',
          timestamp: new Date(),
        },
      });
    }
  });
}
