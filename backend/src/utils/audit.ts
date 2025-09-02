import { db } from '../config/database';
import { AuditLog, AuditAction } from '../types';
import { logger } from './logger';

export class AuditService {
  async log(
    userId: string,
    organizationId: string,
    action: AuditAction,
    resourceType: string,
    resourceId: string,
    details: Record<string, any> = {},
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    try {
      await db('audit_logs').insert({
        id: require('uuid').v4(),
        user_id: userId,
        organization_id: organizationId,
        action,
        resource_type: resourceType,
        resource_id: resourceId,
        details: JSON.stringify(details),
        ip_address: ipAddress,
        user_agent: userAgent,
        timestamp: new Date(),
      });

      logger.info('Audit log created', {
        userId,
        organizationId,
        action,
        resourceType,
        resourceId,
      });
    } catch (error) {
      logger.error('Failed to create audit log:', error);
      // Don't throw error to avoid breaking the main operation
    }
  }

  async getAuditLogs(
    organizationId: string,
    filters: {
      userId?: string;
      action?: AuditAction;
      resourceType?: string;
      startDate?: Date;
      endDate?: Date;
      page?: number;
      limit?: number;
    } = {}
  ): Promise<{ logs: AuditLog[]; total: number }> {
    try {
      const {
        userId,
        action,
        resourceType,
        startDate,
        endDate,
        page = 1,
        limit = 50,
      } = filters;

      let query = db('audit_logs')
        .where('organization_id', organizationId)
        .orderBy('timestamp', 'desc');

      if (userId) {
        query = query.where('user_id', userId);
      }

      if (action) {
        query = query.where('action', action);
      }

      if (resourceType) {
        query = query.where('resource_type', resourceType);
      }

      if (startDate) {
        query = query.where('timestamp', '>=', startDate);
      }

      if (endDate) {
        query = query.where('timestamp', '<=', endDate);
      }

      const offset = (page - 1) * limit;
      const logs = await query.limit(limit).offset(offset);
      const total = await db('audit_logs')
        .where('organization_id', organizationId)
        .count('* as count')
        .first();

      return {
        logs: logs.map(log => ({
          id: log.id,
          userId: log.user_id,
          organizationId: log.organization_id,
          action: log.action,
          resourceType: log.resource_type,
          resourceId: log.resource_id,
          details: JSON.parse(log.details || '{}'),
          ipAddress: log.ip_address,
          userAgent: log.user_agent,
          timestamp: log.timestamp,
        })),
        total: parseInt(total?.count as string) || 0,
      };
    } catch (error) {
      logger.error('Failed to get audit logs:', error);
      throw error;
    }
  }

  async cleanupOldLogs(retentionDays: number = 2555): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

      const deleted = await db('audit_logs')
        .where('timestamp', '<', cutoffDate)
        .del();

      logger.info(`Cleaned up ${deleted} old audit logs`);
    } catch (error) {
      logger.error('Failed to cleanup old audit logs:', error);
      throw error;
    }
  }
}

export const auditService = new AuditService();
