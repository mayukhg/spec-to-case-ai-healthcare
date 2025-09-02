import { TestCase, TestStep } from '../../types';
import { logger } from '../../utils/logger';

interface PolarionConfig {
  url: string;
  username: string;
  password: string;
}

interface PolarionSettings {
  projectId: string;
  testCaseType: string;
  customFields?: Record<string, any>;
}

export class PolarionIntegration {
  private config: PolarionConfig;

  constructor(config: PolarionConfig) {
    this.config = config;
  }

  async createTestCase(testCase: TestCase, settings: PolarionSettings): Promise<string> {
    try {
      const testCaseData = this.buildPolarionTestCase(testCase, settings);
      
      const response = await fetch(`${this.config.url}/polarion/ws/services/TestManagementWebService`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`,
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': 'createTestCase',
        },
        body: this.buildSoapRequest('createTestCase', testCaseData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Polarion API error: ${response.status} - ${error}`);
      }

      const result = await response.text();
      const testCaseId = this.extractTestCaseIdFromSoapResponse(result);
      
      return testCaseId;

    } catch (error) {
      logger.error('Error creating Polarion test case:', error);
      throw error;
    }
  }

  async updateTestCase(testCase: TestCase, settings: PolarionSettings, testCaseId: string): Promise<void> {
    try {
      const updateData = this.buildPolarionTestCaseUpdate(testCase, settings);
      
      const response = await fetch(`${this.config.url}/polarion/ws/services/TestManagementWebService`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`,
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': 'updateTestCase',
        },
        body: this.buildSoapRequest('updateTestCase', { testCaseId, ...updateData }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Polarion API error: ${response.status} - ${error}`);
      }

    } catch (error) {
      logger.error('Error updating Polarion test case:', error);
      throw error;
    }
  }

  async deleteTestCase(settings: PolarionSettings, testCaseId: string): Promise<void> {
    try {
      const response = await fetch(`${this.config.url}/polarion/ws/services/TestManagementWebService`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`,
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': 'deleteTestCase',
        },
        body: this.buildSoapRequest('deleteTestCase', { testCaseId }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Polarion API error: ${response.status} - ${error}`);
      }

    } catch (error) {
      logger.error('Error deleting Polarion test case:', error);
      throw error;
    }
  }

  async testConnection(settings: PolarionSettings): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.url}/polarion/ws/services/ProjectWebService`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`${this.config.username}:${this.config.password}`).toString('base64')}`,
          'Content-Type': 'text/xml; charset=utf-8',
          'SOAPAction': 'getProject',
        },
        body: this.buildSoapRequest('getProject', { projectId: settings.projectId }),
      });

      return response.ok;

    } catch (error) {
      logger.error('Error testing Polarion connection:', error);
      return false;
    }
  }

  private buildPolarionTestCase(testCase: TestCase, settings: PolarionSettings): any {
    const stepsText = testCase.steps
      .map(step => `${step.stepNumber}. ${step.action}\n   Expected: ${step.expectedResult}`)
      .join('\n\n');

    const description = `${testCase.description}\n\n**Test Steps:**\n${stepsText}\n\n**Expected Result:**\n${testCase.expectedResult}`;

    return {
      projectId: settings.projectId,
      title: testCase.title,
      description: description,
      testCaseType: settings.testCaseType || 'Manual',
      priority: this.mapPriority(testCase.priority),
      category: testCase.category,
      customFields: settings.customFields || {},
    };
  }

  private buildPolarionTestCaseUpdate(testCase: TestCase, settings: PolarionSettings): any {
    const stepsText = testCase.steps
      .map(step => `${step.stepNumber}. ${step.action}\n   Expected: ${step.expectedResult}`)
      .join('\n\n');

    const description = `${testCase.description}\n\n**Test Steps:**\n${stepsText}\n\n**Expected Result:**\n${testCase.expectedResult}`;

    return {
      title: testCase.title,
      description: description,
      priority: this.mapPriority(testCase.priority),
      category: testCase.category,
    };
  }

  private buildSoapRequest(operation: string, data: any): string {
    const soapBody = this.buildSoapBody(operation, data);
    
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:ws="http://ws.polarion.com/TestManagementWebService">
  <soap:Header/>
  <soap:Body>
    ${soapBody}
  </soap:Body>
</soap:Envelope>`;
  }

  private buildSoapBody(operation: string, data: any): string {
    switch (operation) {
      case 'createTestCase':
        return `<ws:createTestCase>
          <ws:projectId>${data.projectId}</ws:projectId>
          <ws:title>${this.escapeXml(data.title)}</ws:title>
          <ws:description>${this.escapeXml(data.description)}</ws:description>
          <ws:testCaseType>${data.testCaseType}</ws:testCaseType>
          <ws:priority>${data.priority}</ws:priority>
          <ws:category>${this.escapeXml(data.category)}</ws:category>
        </ws:createTestCase>`;
        
      case 'updateTestCase':
        return `<ws:updateTestCase>
          <ws:testCaseId>${data.testCaseId}</ws:testCaseId>
          <ws:title>${this.escapeXml(data.title)}</ws:title>
          <ws:description>${this.escapeXml(data.description)}</ws:description>
          <ws:priority>${data.priority}</ws:priority>
          <ws:category>${this.escapeXml(data.category)}</ws:category>
        </ws:updateTestCase>`;
        
      case 'deleteTestCase':
        return `<ws:deleteTestCase>
          <ws:testCaseId>${data.testCaseId}</ws:testCaseId>
        </ws:deleteTestCase>`;
        
      case 'getProject':
        return `<ws:getProject>
          <ws:projectId>${data.projectId}</ws:projectId>
        </ws:getProject>`;
        
      default:
        throw new Error(`Unknown SOAP operation: ${operation}`);
    }
  }

  private extractTestCaseIdFromSoapResponse(soapResponse: string): string {
    // Simple XML parsing to extract test case ID
    const match = soapResponse.match(/<return>([^<]+)<\/return>/);
    return match ? match[1] : '';
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private mapPriority(priority: string): string {
    const priorityMap: Record<string, string> = {
      'critical': 'Critical',
      'high': 'High',
      'medium': 'Medium',
      'low': 'Low',
    };
    
    return priorityMap[priority.toLowerCase()] || 'Medium';
  }
}
