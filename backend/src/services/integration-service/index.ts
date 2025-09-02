import Fastify from 'fastify';
import { config } from '../../config';
import { integrationRoutes } from './routes';
import { IntegrationManager } from './manager';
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

// Initialize integration manager
const integrationManager = new IntegrationManager();

// Register routes
fastify.register(integrationRoutes, {
  prefix: '/api/v1/integrations',
  integrationManager,
});

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { status: 'healthy', service: 'integration-service', timestamp: new Date().toISOString() };
});

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  logger.error('Integration service error:', error);
  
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
    await fastify.listen({ port: config.ports.integration, host: '0.0.0.0' });
    logger.info(`Integration service listening on port ${config.ports.integration}`);
  } catch (err) {
    logger.error('Error starting integration service:', err);
    process.exit(1);
  }
};

start();
