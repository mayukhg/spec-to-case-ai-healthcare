import { TestCase, TestStep } from '../../types';
import { logger } from '../../utils/logger';

interface AzureDevOpsConfig {
  url: string;
  token: string;
}

interface AzureDevOpsSettings {
  project: string;
  workItemType: string;
  areaPath?: string;
  iterationPath?: string;
  customFields?: Record<string, any>;
}

export class AzureDevOpsIntegration {
  private config: AzureDevOpsConfig;

  constructor(config: AzureDevOpsConfig) {
    this.config = config;
  }

  async createTestCase(testCase: TestCase, settings: AzureDevOpsSettings): Promise<string> {
    try {
      const workItemData = this.buildWorkItem(testCase, settings);
      
      const response = await fetch(
        `${this.config.url}/${settings.project}/_apis/wit/workitems/$/${settings.workItemType}?api-version=7.0`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${Buffer.from(`:${this.config.token}`).toString('base64')}`,
            'Content-Type': 'application/json-patch+json',
          },
          body: JSON.stringify(workItemData),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Azure DevOps API error: ${response.status} - ${error}`);
      }

      const result = await response.json();
      return result.id.toString();

    } catch (error) {
      logger.error('Error creating Azure DevOps work item:', error);
      throw error;
    }
  }

  async updateTestCase(testCase: TestCase, settings: AzureDevOpsSettings, workItemId: string): Promise<void> {
    try {
      const updateData = this.buildWorkItemUpdate(testCase, settings);
      
      const response = await fetch(
        `${this.config.url}/${settings.project}/_apis/wit/workitems/${workItemId}?api-version=7.0`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Basic ${Buffer.from(`:${this.config.token}`).toString('base64')}`,
            'Content-Type': 'application/json-patch+json',
          },
          body: JSON.stringify(updateData),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Azure DevOps API error: ${response.status} - ${error}`);
      }

    } catch (error) {
      logger.error('Error updating Azure DevOps work item:', error);
      throw error;
    }
  }

  async deleteTestCase(settings: AzureDevOpsSettings, workItemId: string): Promise<void> {
    try {
      const response = await fetch(
        `${this.config.url}/${settings.project}/_apis/wit/workitems/${workItemId}?api-version=7.0`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Basic ${Buffer.from(`:${this.config.token}`).toString('base64')}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Azure DevOps API error: ${response.status} - ${error}`);
      }

    } catch (error) {
      logger.error('Error deleting Azure DevOps work item:', error);
      throw error;
    }
  }

  async testConnection(settings: AzureDevOpsSettings): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.config.url}/${settings.project}/_apis/projects?api-version=7.0`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Basic ${Buffer.from(`:${this.config.token}`).toString('base64')}`,
          },
        }
      );

      return response.ok;

    } catch (error) {
      logger.error('Error testing Azure DevOps connection:', error);
      return false;
    }
  }

  private buildWorkItem(testCase: TestCase, settings: AzureDevOpsSettings): any[] {
    const stepsText = testCase.steps
      .map(step => `${step.stepNumber}. ${step.action}\n   Expected: ${step.expectedResult}`)
      .join('\n\n');

    const description = `${testCase.description}\n\n**Test Steps:**\n${stepsText}\n\n**Expected Result:**\n${testCase.expectedResult}`;

    const patches = [
      {
        op: 'add',
        path: '/fields/System.Title',
        value: testCase.title,
      },
      {
        op: 'add',
        path: '/fields/System.Description',
        value: description,
      },
      {
        op: 'add',
        path: '/fields/Microsoft.VSTS.Common.Priority',
        value: this.mapPriority(testCase.priority),
      },
      {
        op: 'add',
        path: '/fields/System.Tags',
        value: 'ai-generated;test-case',
      },
    ];

    // Add area path if provided
    if (settings.areaPath) {
      patches.push({
        op: 'add',
        path: '/fields/System.AreaPath',
        value: settings.areaPath,
      });
    }

    // Add iteration path if provided
    if (settings.iterationPath) {
      patches.push({
        op: 'add',
        path: '/fields/System.IterationPath',
        value: settings.iterationPath,
      });
    }

    // Add custom fields if provided
    if (settings.customFields) {
      Object.entries(settings.customFields).forEach(([field, value]) => {
        patches.push({
          op: 'add',
          path: `/fields/${field}`,
          value: value,
        });
      });
    }

    return patches;
  }

  private buildWorkItemUpdate(testCase: TestCase, settings: AzureDevOpsSettings): any[] {
    const stepsText = testCase.steps
      .map(step => `${step.stepNumber}. ${step.action}\n   Expected: ${step.expectedResult}`)
      .join('\n\n');

    const description = `${testCase.description}\n\n**Test Steps:**\n${stepsText}\n\n**Expected Result:**\n${testCase.expectedResult}`;

    const patches = [
      {
        op: 'replace',
        path: '/fields/System.Title',
        value: testCase.title,
      },
      {
        op: 'replace',
        path: '/fields/System.Description',
        value: description,
      },
      {
        op: 'replace',
        path: '/fields/Microsoft.VSTS.Common.Priority',
        value: this.mapPriority(testCase.priority),
      },
    ];

    return patches;
  }

  private mapPriority(priority: string): number {
    const priorityMap: Record<string, number> = {
      'critical': 1,
      'high': 2,
      'medium': 3,
      'low': 4,
    };
    
    return priorityMap[priority.toLowerCase()] || 3;
  }
}
