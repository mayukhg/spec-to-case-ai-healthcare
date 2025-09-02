import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { TestCaseGenerator } from './generator';
import { GenerateTestCasesRequest, GenerationOptions } from '../../types';
import { db } from '../../config/database';
import { logger } from '../../utils/logger';

export async function aiRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  const { testCaseGenerator } = options as {
    testCaseGenerator: TestCaseGenerator;
  };

  // Generate test cases from document
  fastify.post('/generate-test-cases', async (request, reply) => {
    try {
      const { documentId, options } = request.body as GenerateTestCasesRequest;

      // Get document and its requirements
      const document = await db('documents')
        .where('id', documentId)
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

      if (document.status !== 'processed') {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_PROCESSED',
            message: 'Document must be processed before generating test cases',
            timestamp: new Date(),
          },
        });
      }

      const metadata = JSON.parse(document.metadata || '{}');
      const requirements = metadata.requirements || [];

      if (requirements.length === 0) {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'NO_REQUIREMENTS',
            message: 'No requirements found in document',
            timestamp: new Date(),
          },
        });
      }

      // Generate test cases
      const testCases = await testCaseGenerator.generateTestCases(requirements, options);

      // Save test cases to database
      const savedTestCases = [];
      for (const testCase of testCases) {
        const [savedTestCase] = await db('test_cases')
          .insert({
            id: testCase.id,
            title: testCase.title,
            description: testCase.description,
            steps: JSON.stringify(testCase.steps),
            expected_result: testCase.expectedResult,
            priority: testCase.priority,
            category: testCase.category,
            requirement_ids: JSON.stringify(testCase.requirementIds),
            compliance_standards: JSON.stringify(testCase.complianceStandards),
            traceability_matrix: JSON.stringify(testCase.traceabilityMatrix),
            status: testCase.status,
            created_by: request.user?.id || 'system',
            organization_id: request.user?.organizationId || 'default',
            created_at: new Date(),
            updated_at: new Date(),
          })
          .returning('*');

        savedTestCases.push(savedTestCase);
      }

      // Generate traceability matrix
      const traceabilityMatrix = await testCaseGenerator.generateTraceabilityMatrix(
        requirements,
        testCases
      );

      return reply.send({
        success: true,
        data: {
          testCases: savedTestCases.map(tc => ({
            id: tc.id,
            title: tc.title,
            description: tc.description,
            priority: tc.priority,
            category: tc.category,
            status: tc.status,
            createdAt: tc.created_at,
          })),
          traceabilityMatrix,
          summary: {
            totalTestCases: testCases.length,
            totalRequirements: requirements.length,
            averageCoverage: testCases.length > 0 ? 100 : 0,
          },
        },
      });

    } catch (error) {
      logger.error('Generate test cases error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'GENERATION_ERROR',
          message: 'Failed to generate test cases',
          timestamp: new Date(),
        },
      });
    }
  });

  // Generate test case for specific requirement
  fastify.post('/generate-test-case/:requirementId', async (request, reply) => {
    try {
      const { requirementId } = request.params as { requirementId: string };
      const { options } = request.body as { options: GenerationOptions };

      // Get requirement from document metadata
      const document = await db('documents')
        .whereRaw("metadata::text LIKE ?", [`%${requirementId}%`])
        .first();

      if (!document) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'REQUIREMENT_NOT_FOUND',
            message: 'Requirement not found',
            timestamp: new Date(),
          },
        });
      }

      const metadata = JSON.parse(document.metadata || '{}');
      const requirements = metadata.requirements || [];
      const requirement = requirements.find((req: any) => req.id === requirementId);

      if (!requirement) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'REQUIREMENT_NOT_FOUND',
            message: 'Requirement not found in document',
            timestamp: new Date(),
          },
        });
      }

      // Generate test case
      const testCases = await testCaseGenerator.generateTestCases([requirement], options);

      if (testCases.length === 0) {
        return reply.status(500).send({
          success: false,
          error: {
            code: 'GENERATION_FAILED',
            message: 'Failed to generate test case',
            timestamp: new Date(),
          },
        });
      }

      const testCase = testCases[0];

      // Save test case
      const [savedTestCase] = await db('test_cases')
        .insert({
          id: testCase.id,
          title: testCase.title,
          description: testCase.description,
          steps: JSON.stringify(testCase.steps),
          expected_result: testCase.expectedResult,
          priority: testCase.priority,
          category: testCase.category,
          requirement_ids: JSON.stringify(testCase.requirementIds),
          compliance_standards: JSON.stringify(testCase.complianceStandards),
          traceability_matrix: JSON.stringify(testCase.traceabilityMatrix),
          status: testCase.status,
          created_by: request.user?.id || 'system',
          organization_id: request.user?.organizationId || 'default',
          created_at: new Date(),
          updated_at: new Date(),
        })
        .returning('*');

      return reply.send({
        success: true,
        data: {
          testCase: {
            id: savedTestCase.id,
            title: savedTestCase.title,
            description: savedTestCase.description,
            steps: JSON.parse(savedTestCase.steps),
            expectedResult: savedTestCase.expected_result,
            priority: savedTestCase.priority,
            category: savedTestCase.category,
            status: savedTestCase.status,
            createdAt: savedTestCase.created_at,
          },
        },
      });

    } catch (error) {
      logger.error('Generate single test case error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'GENERATION_ERROR',
          message: 'Failed to generate test case',
          timestamp: new Date(),
        },
      });
    }
  });

  // Get test cases for document
  fastify.get('/test-cases/document/:documentId', async (request, reply) => {
    try {
      const { documentId } = request.params as { documentId: string };
      const { page = 1, limit = 10 } = request.query as { page?: number; limit?: number };

      const offset = (page - 1) * limit;

      const testCases = await db('test_cases')
        .whereRaw("requirement_ids::text LIKE ?", [`%${documentId}%`])
        .orderBy('created_at', 'desc')
        .limit(limit)
        .offset(offset);

      const total = await db('test_cases')
        .whereRaw("requirement_ids::text LIKE ?", [`%${documentId}%`])
        .count('* as count')
        .first();

      return reply.send({
        success: true,
        data: testCases.map(tc => ({
          id: tc.id,
          title: tc.title,
          description: tc.description,
          priority: tc.priority,
          category: tc.category,
          status: tc.status,
          createdAt: tc.created_at,
          updatedAt: tc.updated_at,
        })),
        metadata: {
          total: parseInt(total?.count as string) || 0,
          page,
          limit,
          hasMore: offset + limit < (parseInt(total?.count as string) || 0),
        },
      });

    } catch (error) {
      logger.error('Get test cases error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'GET_TEST_CASES_ERROR',
          message: 'Failed to retrieve test cases',
          timestamp: new Date(),
        },
      });
    }
  });

  // Update test case
  fastify.put('/test-cases/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const updateData = request.body as any;

      const [updatedTestCase] = await db('test_cases')
        .where('id', id)
        .update({
          ...updateData,
          updated_at: new Date(),
        })
        .returning('*');

      if (!updatedTestCase) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'TEST_CASE_NOT_FOUND',
            message: 'Test case not found',
            timestamp: new Date(),
          },
        });
      }

      return reply.send({
        success: true,
        data: {
          id: updatedTestCase.id,
          title: updatedTestCase.title,
          description: updatedTestCase.description,
          priority: updatedTestCase.priority,
          category: updatedTestCase.category,
          status: updatedTestCase.status,
          updatedAt: updatedTestCase.updated_at,
        },
      });

    } catch (error) {
      logger.error('Update test case error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'UPDATE_TEST_CASE_ERROR',
          message: 'Failed to update test case',
          timestamp: new Date(),
        },
      });
    }
  });

  // Delete test case
  fastify.delete('/test-cases/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };

      const deleted = await db('test_cases')
        .where('id', id)
        .del();

      if (deleted === 0) {
        return reply.status(404).send({
          success: false,
          error: {
            code: 'TEST_CASE_NOT_FOUND',
            message: 'Test case not found',
            timestamp: new Date(),
          },
        });
      }

      return reply.send({
        success: true,
        data: { id },
      });

    } catch (error) {
      logger.error('Delete test case error:', error);
      return reply.status(500).send({
        success: false,
        error: {
          code: 'DELETE_TEST_CASE_ERROR',
          message: 'Failed to delete test case',
          timestamp: new Date(),
        },
      });
    }
  });
}
