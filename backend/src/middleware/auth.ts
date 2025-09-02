import { FastifyRequest, FastifyReply } from 'fastify';
import { config } from '../config';
import { logger } from '../utils/logger';
import { auditService } from '../utils/audit';

export interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
    organizationId: string;
  };
}

export async function authenticateToken(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    const authHeader = request.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      reply.status(401).send({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'Access token required',
          timestamp: new Date(),
        },
      });
      return;
    }

    const decoded = request.server.jwt.verify(token) as any;
    request.user = decoded;

    // Log authentication event
    await auditService.log(
      decoded.id,
      decoded.organizationId,
      'read' as any,
      'auth',
      'token_verification',
      { ipAddress: request.ip, userAgent: request.headers['user-agent'] },
      request.ip,
      request.headers['user-agent']
    );

  } catch (error) {
    logger.error('Authentication error:', error);
    reply.status(401).send({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired token',
        timestamp: new Date(),
      },
    });
  }
}

export async function requireRole(
  roles: string[]
) {
  return async (request: AuthenticatedRequest, reply: FastifyReply): Promise<void> => {
    if (!request.user) {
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

    if (!roles.includes(request.user.role)) {
      reply.status(403).send({
        success: false,
        error: {
          code: 'INSUFFICIENT_PERMISSIONS',
          message: 'Insufficient permissions for this operation',
          timestamp: new Date(),
        },
      });
      return;
    }
  };
}

export async function requireOrganization(
  request: AuthenticatedRequest,
  reply: FastifyReply
): Promise<void> {
  if (!request.user) {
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

  const organizationId = request.params.organizationId || request.body?.organizationId;
  
  if (organizationId && organizationId !== request.user.organizationId) {
    reply.status(403).send({
      success: false,
      error: {
        code: 'ORGANIZATION_MISMATCH',
        message: 'Access denied to this organization',
        timestamp: new Date(),
      },
    });
    return;
  }
}
