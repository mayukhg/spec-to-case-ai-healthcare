import { TestCase, TestStep } from '../../types';
import { logger } from '../../utils/logger';

interface JiraConfig {
  apiUrl: string;
  username: string;
  apiToken: string;
}

interface JiraSettings {
  projectKey: string;
  issueType: string;
  customFields?: Record<string, any>;
}

export class JiraIntegration {
  private config: JiraConfig;

  constructor(config: JiraConfig) {
    this.config = config;
  }

  async createTestCase(testCase: TestCase, settings: JiraSettings): Promise<string> {
    try {
      const issueData = this.buildJiraIssue(testCase, settings);
      
      const response = await fetch(`${this.config.apiUrl}/rest/api/3/issue`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(issueData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Jira API error: ${response.status} - ${error}`);
      }

      const result = await response.json();
      return result.key;

    } catch (error) {
      logger.error('Error creating Jira issue:', error);
      throw error;
    }
  }

  async updateTestCase(testCase: TestCase, settings: JiraSettings, issueKey: string): Promise<void> {
    try {
      const updateData = this.buildJiraUpdate(testCase, settings);
      
      const response = await fetch(`${this.config.apiUrl}/rest/api/3/issue/${issueKey}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Jira API error: ${response.status} - ${error}`);
      }

    } catch (error) {
      logger.error('Error updating Jira issue:', error);
      throw error;
    }
  }

  async deleteTestCase(settings: JiraSettings, issueKey: string): Promise<void> {
    try {
      const response = await fetch(`${this.config.apiUrl}/rest/api/3/issue/${issueKey}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Jira API error: ${response.status} - ${error}`);
      }

    } catch (error) {
      logger.error('Error deleting Jira issue:', error);
      throw error;
    }
  }

  async testConnection(settings: JiraSettings): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.apiUrl}/rest/api/3/myself`, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.apiToken}`).toString('base64')}`,
        },
      });

      return response.ok;

    } catch (error) {
      logger.error('Error testing Jira connection:', error);
      return false;
    }
  }

  private buildJiraIssue(testCase: TestCase, settings: JiraSettings): any {
    const stepsText = testCase.steps
      .map(step => `${step.stepNumber}. ${step.action}\n   Expected: ${step.expectedResult}`)
      .join('\n\n');

    const description = `${testCase.description}\n\n**Test Steps:**\n${stepsText}\n\n**Expected Result:**\n${testCase.expectedResult}`;

    const issueData: any = {
      fields: {
        project: {
          key: settings.projectKey,
        },
        summary: testCase.title,
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: description,
                },
              ],
            },
          ],
        },
        issuetype: {
          name: settings.issueType || 'Test',
        },
        priority: {
          name: this.mapPriority(testCase.priority),
        },
        labels: [
          'ai-generated',
          'test-case',
          testCase.category.toLowerCase().replace(/\s+/g, '-'),
        ],
      },
    };

    // Add custom fields if provided
    if (settings.customFields) {
      Object.assign(issueData.fields, settings.customFields);
    }

    return issueData;
  }

  private buildJiraUpdate(testCase: TestCase, settings: JiraSettings): any {
    const stepsText = testCase.steps
      .map(step => `${step.stepNumber}. ${step.action}\n   Expected: ${step.expectedResult}`)
      .join('\n\n');

    const description = `${testCase.description}\n\n**Test Steps:**\n${stepsText}\n\n**Expected Result:**\n${testCase.expectedResult}`;

    return {
      fields: {
        summary: testCase.title,
        description: {
          type: 'doc',
          version: 1,
          content: [
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: description,
                },
              ],
            },
          ],
        },
        priority: {
          name: this.mapPriority(testCase.priority),
        },
        labels: [
          'ai-generated',
          'test-case',
          testCase.category.toLowerCase().replace(/\s+/g, '-'),
        ],
      },
    };
  }

  private mapPriority(priority: string): string {
    const priorityMap: Record<string, string> = {
      'critical': 'Highest',
      'high': 'High',
      'medium': 'Medium',
      'low': 'Low',
    };
    
    return priorityMap[priority.toLowerCase()] || 'Medium';
  }
}
