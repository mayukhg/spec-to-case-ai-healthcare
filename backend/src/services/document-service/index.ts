import Fastify from 'fastify';
import { config } from '../../config';
import { documentRoutes } from './routes';
import { DocumentProcessor } from './processor';
import { FileStorage } from './storage';
import { logger } from '../../utils/logger';

const fastify = Fastify({
  logger: {
    level: config.monitoring.logLevel,
  },
});

// Register plugins
fastify.register(require('@fastify/cors'), {
  origin: config.security.corsOrigin,
  credentials: true,
});

fastify.register(require('@fastify/helmet'), {
  contentSecurityPolicy: false,
});

fastify.register(require('@fastify/multipart'), {
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
});

// Initialize services
const fileStorage = new FileStorage();
const documentProcessor = new DocumentProcessor(fileStorage);

// Register routes
fastify.register(documentRoutes, {
  prefix: '/api/v1/documents',
  documentProcessor,
  fileStorage,
});

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { status: 'healthy', service: 'document-service', timestamp: new Date().toISOString() };
});

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  logger.error('Document service error:', error);
  
  if (error.validation) {
    reply.status(400).send({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: error.validation,
        timestamp: new Date(),
      },
    });
    return;
  }
  
  reply.status(500).send({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
      timestamp: new Date(),
    },
  });
});

const start = async () => {
  try {
    await fastify.listen({ port: config.ports.document, host: '0.0.0.0' });
    logger.info(`Document service listening on port ${config.ports.document}`);
  } catch (err) {
    logger.error('Error starting document service:', err);
    process.exit(1);
  }
};

start();
