import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { DocumentProcessor } from './processor';
import { FileStorage } from './storage';
import { Document, DocumentStatus } from '../../types';
import { db } from '../../config/database';
import { logger } from '../../utils/logger';

export async function documentRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  const { documentProcessor, fileStorage } = options as {
    documentProcessor: DocumentProcessor;
    fileStorage: FileStorage;
  };

  // Upload document
  fastify.post('/upload', async (request, reply) => {
    try {
      const data = await request.file();
      
      if (!data) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'NO_FILE',
            message: 'No file provided',
            timestamp: new Date(),
          },
        });
      }

      // Validate file type
      if (!fileStorage.validateFileType(data.mimetype)) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'INVALID_FILE_TYPE',
            message: 'File type not supported',
            timestamp: new Date(),
          },
        });
      }

      // Validate file size
      if (!fileStorage.validateFileSize(data.file.bytesRead)) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: 'File size exceeds limit',
            timestamp: new Date(),
          },
        });
      }

      // Read file buffer
      const buffer = await data.toBuffer();
      
      // Save file
      const uploadPath = await fileStorage.saveFile(buffer, data.filename, data.mimetype);
      
      // Create document record
      const [document] = await db('documents')
        .insert({
          id: require('uuid').v4(),
          filename: data.filename,
          original_name: data.filename,
          mime_type: data.mimetype,
          size: data.file.bytesRead,
          upload_path: uploadPath,
          status: DocumentStatus.UPLOADED,
          user_id: request.user?.id || 'system',
          organization_id: request.user?.organizationId || 'default',
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');

      // Process document asynchronously
      setImmediate(async () => {
        try {
          await db('documents')
            .where('id', document.id)
            .update({ status: DocumentStatus.PROCESSING });

          const metadata = await documentProcessor.processDocument(document);
          
          await db('documents')
            .where('id', document.id)
            .update({
              status: DocumentStatus.PROCESSED,
              metadata: JSON.stringify(metadata),
              updated_at: new Date(),
            });

          logger.info(`Document processed successfully: ${document.id}`);
        } catch (error) {
          logger.error(`Error processing document ${document.id}:`, error);
          
          await db('documents')
            .where('id', document.id)
            .update({
              status: DocumentStatus.FAILED,
              metadata: JSON.stringify({ errorMessage: error.message }),
              updated_at: new Date(),
            });
        }
      });

      return reply.send({
        success: true,
        data: {
          id: document.id,
          filename: document.filename,
          status: document.status,
          size: document.size,
          uploadedAt: document.created_at,
        },
      });

    } catch (error) {
      logger.error('Upload error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'UPLOAD_ERROR',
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
      
      const document = await db('documents')
        .where('id', id)
        .first();

      if (!document) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found',
            timestamp: new Date(),
          },
        });
      }

      return reply.send({
        success: true,
        data: {
          id: document.id,
          filename: document.filename,
          originalName: document.original_name,
          mimeType: document.mime_type,
          size: document.size,
          status: document.status,
          metadata: document.metadata ? JSON.parse(document.metadata) : null,
          createdAt: document.created_at,
          updatedAt: document.updated_at,
        },
      });

    } catch (error) {
      logger.error('Get document error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'GET_DOCUMENT_ERROR',
          message: 'Failed to retrieve document',
          timestamp: new Date(),
        },
      });
    }
  });

  // List documents
  fastify.get('/', async (request, reply) => {
    try {
      const { page = 1, limit = 10, status, organizationId } = request.query as {
        page?: number;
        limit?: number;
        status?: DocumentStatus;
        organizationId?: string;
      };

      const offset = (page - 1) * limit;
      
      let query = db('documents')
        .select('*')
        .orderBy('created_at', 'desc')
        .limit(limit)
        .offset(offset);

      if (status) {
        query = query.where('status', status);
      }

      if (organizationId) {
        query = query.where('organization_id', organizationId);
      }

      const documents = await query;
      const total = await db('documents').count('* as count').first();

      return reply.send({
        success: true,
        data: documents.map(doc => ({
          id: doc.id,
          filename: doc.filename,
          originalName: doc.original_name,
          mimeType: doc.mime_type,
          size: doc.size,
          status: doc.status,
          createdAt: doc.created_at,
          updatedAt: doc.updated_at,
        })),
        metadata: {
          total: parseInt(total?.count as string) || 0,
          page,
          limit,
          hasMore: offset + limit < (parseInt(total?.count as string) || 0),
        },
      });

    } catch (error) {
      logger.error('List documents error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'LIST_DOCUMENTS_ERROR',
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
      
      const document = await db('documents')
        .where('id', id)
        .first();

      if (!document) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found',
            timestamp: new Date(),
          },
        });
      }

      // Delete file from storage
      await fileStorage.deleteFile(document.upload_path);

      // Delete from database
      await db('documents')
        .where('id', id)
        .del();

      return reply.send({
        success: true,
        data: { id },
      });

    } catch (error) {
      logger.error('Delete document error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'DELETE_DOCUMENT_ERROR',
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
      
      const document = await db('documents')
        .where('id', id)
        .first();

      if (!document) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found',
            timestamp: new Date(),
          },
        });
      }

      const fileBuffer = await fileStorage.getFile(document.upload_path);

      return reply
        .type(document.mime_type)
        .header('Content-Disposition', `attachment; filename="${document.original_name}"`)
        .send(fileBuffer);

    } catch (error) {
      logger.error('Download document error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'DOWNLOAD_DOCUMENT_ERROR',
          message: 'Failed to download document',
          timestamp: new Date(),
        },
      });
    }
  });
}
