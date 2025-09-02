import OpenAI from 'openai';
import { 
  TestCase, 
  TestStep, 
  Requirement, 
  ComplianceStandard, 
  Priority,
  GenerationOptions 
} from '../../types';
import { config } from '../../config';
import { logger } from '../../utils/logger';

export class TestCaseGenerator {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.ai.openaiApiKey,
    });
  }

  async generateTestCases(
    requirements: Requirement[],
    options: GenerationOptions
  ): Promise<TestCase[]> {
    logger.info(`Generating test cases for ${requirements.length} requirements`);

    try {
      const testCases: TestCase[] = [];

      for (const requirement of requirements) {
        const testCase = await this.generateTestCaseForRequirement(requirement, options);
        if (testCase) {
          testCases.push(testCase);
        }
      }

      logger.info(`Generated ${testCases.length} test cases`);
      return testCases;

    } catch (error) {
      logger.error('Error generating test cases:', error);
      throw error;
    }
  }

  private async generateTestCaseForRequirement(
    requirement: Requirement,
    options: GenerationOptions
  ): Promise<TestCase | null> {
    try {
      const prompt = this.buildPrompt(requirement, options);
      
      const response = await this.openai.chat.completions.create({
        model: config.ai.model,
        messages: [
          {
            role: 'system',
            content: this.getSystemPrompt(options.complianceStandards),
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: config.ai.maxTokens,
        temperature: config.ai.temperature,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI model');
      }

      return this.parseTestCaseResponse(content, requirement, options);

    } catch (error) {
      logger.error(`Error generating test case for requirement ${requirement.id}:`, error);
      return null;
    }
  }

  private getSystemPrompt(complianceStandards: ComplianceStandard[]): string {
    const complianceContext = complianceStandards.map(standard => {
      switch (standard) {
        case ComplianceStandard.FDA_21_CFR_820:
          return 'FDA 21 CFR Part 820 - Quality System Regulation for medical devices';
        case ComplianceStandard.IEC_62304:
          return 'IEC 62304 - Medical device software lifecycle processes';
        case ComplianceStandard.ISO_13485:
          return 'ISO 13485 - Medical devices quality management systems';
        case ComplianceStandard.ISO_9001:
          return 'ISO 9001 - Quality management systems requirements';
        case ComplianceStandard.ISO_27001:
          return 'ISO 27001 - Information security management systems';
        case ComplianceStandard.GDPR:
          return 'GDPR - General Data Protection Regulation';
        case ComplianceStandard.HIPAA:
          return 'HIPAA - Health Insurance Portability and Accountability Act';
        default:
          return standard;
      }
    }).join(', ');

    return `You are an expert QA engineer specializing in healthcare software testing and regulatory compliance. 
Your task is to generate comprehensive, executable test cases from software requirements.

Key Guidelines:
1. Generate test cases that ensure full coverage of the requirement
2. Include positive, negative, and boundary test scenarios
3. Ensure compliance with healthcare regulations: ${complianceContext}
4. Make test cases specific, measurable, and executable
5. Include proper test data and expected results
6. Consider security, performance, and usability aspects
7. Use clear, unambiguous language
8. Include traceability to the original requirement

Test Case Structure:
- Title: Clear, descriptive title
- Description: Detailed explanation of what is being tested
- Test Steps: Step-by-step instructions
- Expected Results: Specific, measurable outcomes
- Test Data: Required input data
- Priority: Critical, High, Medium, or Low
- Category: Functional, Security, Performance, etc.

Return the response in JSON format with the following structure:
{
  "title": "Test case title",
  "description": "Detailed description",
  "steps": [
    {
      "stepNumber": 1,
      "action": "Action to perform",
      "expectedResult": "Expected outcome"
    }
  ],
  "expectedResult": "Overall expected result",
  "priority": "High|Medium|Low",
  "category": "Category name",
  "testData": "Required test data",
  "complianceNotes": "Compliance-related notes"
}`;
  }

  private buildPrompt(requirement: Requirement, options: GenerationOptions): string {
    let prompt = `Generate a comprehensive test case for the following requirement:

Requirement ID: ${requirement.id}
Requirement Text: "${requirement.text}"
Requirement Type: ${requirement.type}
Priority: ${requirement.priority}
Category: ${requirement.category}

Compliance Standards: ${options.complianceStandards.join(', ')}

`;

    if (options.customPrompt) {
      prompt += `Additional Instructions: ${options.customPrompt}\n\n`;
    }

    prompt += `Please generate a test case that:
1. Thoroughly tests this requirement
2. Includes positive and negative test scenarios
3. Ensures compliance with the specified standards
4. Is executable by QA engineers
5. Includes proper test data and expected results

Focus on creating test cases that would be suitable for healthcare software validation and regulatory compliance.`;

    return prompt;
  }

  private parseTestCaseResponse(
    content: string,
    requirement: Requirement,
    options: GenerationOptions
  ): TestCase {
    try {
      // Try to parse as JSON first
      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch {
        // If JSON parsing fails, try to extract JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No valid JSON found in response');
        }
      }

      const testCase: TestCase = {
        id: `tc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title: parsed.title || `Test Case for ${requirement.id}`,
        description: parsed.description || `Test case for requirement: ${requirement.text}`,
        steps: this.parseTestSteps(parsed.steps || []),
        expectedResult: parsed.expectedResult || 'Test passes as expected',
        priority: this.mapPriority(parsed.priority) || options.priority,
        category: parsed.category || requirement.category,
        requirementIds: [requirement.id],
        complianceStandards: options.complianceStandards,
        traceabilityMatrix: [{
          requirementId: requirement.id,
          testCaseId: '', // Will be set after creation
          coverage: 100,
          lastUpdated: new Date(),
        }],
        status: 'draft' as any,
        createdBy: 'ai-generator',
        organizationId: 'default',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return testCase;

    } catch (error) {
      logger.error('Error parsing test case response:', error);
      
      // Fallback: create a basic test case
      return this.createFallbackTestCase(requirement, options);
    }
  }

  private parseTestSteps(steps: any[]): TestStep[] {
    return steps.map((step, index) => ({
      id: `step-${index + 1}`,
      stepNumber: step.stepNumber || index + 1,
      action: step.action || step.description || `Step ${index + 1}`,
      expectedResult: step.expectedResult || 'Expected result not specified',
      data: step.data || {},
    }));
  }

  private mapPriority(priority: string): Priority | null {
    const priorityMap: Record<string, Priority> = {
      'critical': Priority.CRITICAL,
      'high': Priority.HIGH,
      'medium': Priority.MEDIUM,
      'low': Priority.LOW,
    };
    
    return priorityMap[priority?.toLowerCase()] || null;
  }

  private createFallbackTestCase(
    requirement: Requirement,
    options: GenerationOptions
  ): TestCase {
    return {
      id: `tc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: `Test Case for ${requirement.id}`,
      description: `Automated test case for requirement: ${requirement.text}`,
      steps: [
        {
          id: 'step-1',
          stepNumber: 1,
          action: 'Execute the functionality described in the requirement',
          expectedResult: 'The functionality works as specified',
        },
        {
          id: 'step-2',
          stepNumber: 2,
          action: 'Verify the output meets the requirement criteria',
          expectedResult: 'Output is correct and compliant',
        },
      ],
      expectedResult: 'Requirement is satisfied and compliant with standards',
      priority: options.priority,
      category: requirement.category,
      requirementIds: [requirement.id],
      complianceStandards: options.complianceStandards,
      traceabilityMatrix: [{
        requirementId: requirement.id,
        testCaseId: '',
        coverage: 100,
        lastUpdated: new Date(),
      }],
      status: 'draft' as any,
      createdBy: 'ai-generator',
      organizationId: 'default',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  async generateTraceabilityMatrix(
    requirements: Requirement[],
    testCases: TestCase[]
  ): Promise<any[]> {
    const matrix = [];

    for (const requirement of requirements) {
      const relatedTestCases = testCases.filter(tc => 
        tc.requirementIds.includes(requirement.id)
      );

      matrix.push({
        requirementId: requirement.id,
        requirementText: requirement.text,
        testCases: relatedTestCases.map(tc => ({
          testCaseId: tc.id,
          testCaseTitle: tc.title,
          coverage: 100, // Simplified for now
        })),
        coverage: relatedTestCases.length > 0 ? 100 : 0,
      });
    }

    return matrix;
  }
}
