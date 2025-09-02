import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { logger } from '../utils/logger';

export function validateRequest(schema: z.ZodSchema) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    try {
      const result = schema.safeParse(request.body);
      
      if (!result.success) {
        reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request data',
            details: result.error.errors,
            timestamp: new Date(),
          },
        });
        return;
      }
      
      request.body = result.data;
    } catch (error) {
      logger.error('Validation error:', error);
      reply.status(500).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Failed to validate request',
          timestamp: new Date(),
        },
      });
    }
  };
}

export function validateQuery(schema: z.ZodSchema) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    try {
      const result = schema.safeParse(request.query);
      
      if (!result.success) {
        reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid query parameters',
            details: result.error.errors,
            timestamp: new Date(),
          },
        });
        return;
      }
      
      request.query = result.data;
    } catch (error) {
      logger.error('Query validation error:', error);
      reply.status(500).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Failed to validate query parameters',
          timestamp: new Date(),
        },
      });
    }
  };
}

export function validateParams(schema: z.ZodSchema) {
  return async (request: FastifyRequest, reply: FastifyReply): Promise<void> => {
    try {
      const result = schema.safeParse(request.params);
      
      if (!result.success) {
        reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid path parameters',
            details: result.error.errors,
            timestamp: new Date(),
          },
        });
        return;
      }
      
      request.params = result.data;
    } catch (error) {
      logger.error('Params validation error:', error);
      reply.status(500).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Failed to validate path parameters',
          timestamp: new Date(),
        },
      });
    }
  };
}

// Common validation schemas
export const commonSchemas = {
  uuid: z.string().uuid(),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  pagination: z.object({
    page: z.coerce.number().min(1).default(1),
    limit: z.coerce.number().min(1).max(100).default(10),
  }),
  dateRange: z.object({
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
  }),
};
