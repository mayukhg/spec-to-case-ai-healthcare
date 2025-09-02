import Fastify from 'fastify';
import { config } from '../config';
import { logger } from '../utils/logger';
import { authRoutes } from './routes/auth';
import { documentRoutes } from './routes/documents';
import { testCaseRoutes } from './routes/test-cases';
import { integrationRoutes } from './routes/integrations';
import { analyticsRoutes } from './routes/analytics';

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

fastify.register(require('@fastify/rate-limit'), {
  max: config.security.rateLimit.maxRequests,
  timeWindow: config.security.rateLimit.windowMs,
});

fastify.register(require('@fastify/swagger'), {
  swagger: {
    info: {
      title: 'Spec-to-Case AI API',
      description: 'AI-powered test case generation for healthcare software',
      version: '1.0.0',
    },
    host: 'localhost:3000',
    schemes: ['http', 'https'],
    consumes: ['application/json'],
    produces: ['application/json'],
    tags: [
      { name: 'auth', description: 'Authentication endpoints' },
      { name: 'documents', description: 'Document management' },
      { name: 'test-cases', description: 'Test case generation and management' },
      { name: 'integrations', description: 'ALM platform integrations' },
      { name: 'analytics', description: 'Analytics and reporting' },
    ],
  },
});

fastify.register(require('@fastify/swagger-ui'), {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'full',
    deepLinking: false,
  },
  uiHooks: {
    onRequest: function (request, reply, next) { next() },
    preHandler: function (request, reply, next) { next() }
  },
  staticCSP: true,
  transformStaticCSP: (header) => header,
  transformSpecification: (swaggerObject, request, reply) => { return swaggerObject },
  transformSpecificationClone: true
});

// Register authentication middleware
fastify.register(require('@fastify/jwt'), {
  secret: config.jwt.secret,
});

// Register routes
fastify.register(authRoutes, { prefix: '/api/v1/auth' });
fastify.register(documentRoutes, { prefix: '/api/v1/documents' });
fastify.register(testCaseRoutes, { prefix: '/api/v1/test-cases' });
fastify.register(integrationRoutes, { prefix: '/api/v1/integrations' });
fastify.register(analyticsRoutes, { prefix: '/api/v1/analytics' });

// Health check endpoint
fastify.get('/health', async (request, reply) => {
  return { 
    status: 'healthy', 
    service: 'api-gateway', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  };
});

// Root endpoint
fastify.get('/', async (request, reply) => {
  return {
    message: 'Spec-to-Case AI API Gateway',
    version: '1.0.0',
    documentation: '/docs',
    health: '/health',
  };
});

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  logger.error('Gateway error:', error);
  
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
  
  if (error.statusCode === 401) {
    reply.status(401).send({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
        timestamp: new Date(),
      },
    });
    return;
  }
  
  if (error.statusCode === 403) {
    reply.status(403).send({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: 'Insufficient permissions',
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

// 404 handler
fastify.setNotFoundHandler((request, reply) => {
  reply.status(404).send({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
      timestamp: new Date(),
    },
  });
});

const start = async () => {
  try {
    await fastify.listen({ port: config.ports.gateway, host: '0.0.0.0' });
    logger.info(`API Gateway listening on port ${config.ports.gateway}`);
    logger.info(`API Documentation available at http://localhost:${config.ports.gateway}/docs`);
  } catch (err) {
    logger.error('Error starting API Gateway:', err);
    process.exit(1);
  }
};

start();
