import Fastify from 'fastify';
import { config } from '../../config';
import { aiRoutes } from './routes';
import { TestCaseGenerator } from './generator';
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

// Initialize AI service
const testCaseGenerator = new TestCaseGenerator();

// Register routes
fastify.register(aiRoutes, {
  prefix: '/api/v1/ai',
  testCaseGenerator,
});

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { status: 'healthy', service: 'ai-service', timestamp: new Date().toISOString() };
});

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  logger.error('AI service error:', error);
  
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
    await fastify.listen({ port: config.ports.ai, host: '0.0.0.0' });
    logger.info(`AI service listening on port ${config.ports.ai}`);
  } catch (err) {
    logger.error('Error starting AI service:', err);
    process.exit(1);
  }
};

start();
