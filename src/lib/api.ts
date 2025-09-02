import { config } from './config';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
  };
  metadata?: {
    total?: number;
    page?: number;
    limit?: number;
    hasMore?: boolean;
    processingTime?: number;
  };
}

export interface Document {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  status: 'uploaded' | 'processing' | 'processed' | 'failed' | 'archived';
  metadata?: {
    pageCount?: number;
    wordCount?: number;
    extractedText?: string;
    requirements?: Requirement[];
    complianceTags?: string[];
    processingTime?: number;
    errorMessage?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Requirement {
  id: string;
  text: string;
  type: 'functional' | 'non_functional' | 'performance' | 'security' | 'usability' | 'compliance';
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  complianceStandards: string[];
  traceabilityId?: string;
  parentId?: string;
  children: string[];
}

export interface TestCase {
  id: string;
  title: string;
  description: string;
  steps: TestStep[];
  expectedResult: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  requirementIds: string[];
  complianceStandards: string[];
  traceabilityMatrix: TraceabilityEntry[];
  status: 'draft' | 'review' | 'approved' | 'rejected' | 'deployed';
  createdBy: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TestStep {
  id: string;
  stepNumber: number;
  action: string;
  expectedResult: string;
  data?: Record<string, any>;
}

export interface TraceabilityEntry {
  requirementId: string;
  testCaseId: string;
  coverage: number;
  lastUpdated: string;
}

export interface AnalyticsMetrics {
  organizationId: string;
  period: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  testCasesGenerated: number;
  timeSaved: number;
  complianceScore: number;
  activeProjects: number;
  averageProcessingTime: number;
  errorRate: number;
  userEngagement: {
    activeUsers: number;
    totalSessions: number;
    averageSessionDuration: number;
    documentsUploaded: number;
    testCasesGenerated: number;
  };
  complianceBreakdown: {
    [key: string]: number;
  };
  generatedAt: string;
}

export interface IntegrationConfig {
  id: string;
  type: 'jira' | 'azure_devops' | 'polarion' | 'testrail' | 'ptc_integrity' | 'ibm_doors';
  name: string;
  settings: Record<string, any>;
  isActive: boolean;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = config.apiBaseUrl;
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication
  async login(email: string, password: string): Promise<ApiResponse<{ token: string; user: any }>> {
    return this.request('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async register(userData: {
    email: string;
    password: string;
    name: string;
    organizationId?: string;
  }): Promise<ApiResponse<{ token: string; user: any }>> {
    return this.request('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<ApiResponse> {
    const result = await this.request('/api/v1/auth/logout', {
      method: 'POST',
    });
    this.setToken(null);
    return result;
  }

  async getCurrentUser(): Promise<ApiResponse<any>> {
    return this.request('/api/v1/auth/me');
  }

  // Documents
  async uploadDocument(file: File): Promise<ApiResponse<Document>> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/api/v1/documents/upload`, {
      method: 'POST',
      headers: {
        Authorization: this.token ? `Bearer ${this.token}` : '',
      },
      body: formData,
    });

    return response.json();
  }

  async getDocument(id: string): Promise<ApiResponse<Document>> {
    return this.request(`/api/v1/documents/${id}`);
  }

  async getDocuments(params?: {
    page?: number;
    limit?: number;
    status?: string;
    organizationId?: string;
  }): Promise<ApiResponse<Document[]>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request(`/api/v1/documents${query ? `?${query}` : ''}`);
  }

  async deleteDocument(id: string): Promise<ApiResponse> {
    return this.request(`/api/v1/documents/${id}`, {
      method: 'DELETE',
    });
  }

  async downloadDocument(id: string): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/api/v1/documents/${id}/download`, {
      headers: {
        Authorization: this.token ? `Bearer ${this.token}` : '',
      },
    });

    if (!response.ok) {
      throw new Error('Download failed');
    }

    return response.blob();
  }

  // Test Cases
  async generateTestCases(data: {
    documentId: string;
    options: {
      complianceStandards: string[];
      includeTraceability: boolean;
      priority: string;
      category?: string;
      customPrompt?: string;
    };
  }): Promise<ApiResponse<{
    testCases: TestCase[];
    traceabilityMatrix: any[];
    summary: {
      totalTestCases: number;
      totalRequirements: number;
      averageCoverage: number;
    };
  }>> {
    return this.request('/api/v1/test-cases/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getTestCases(documentId: string, params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<TestCase[]>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request(`/api/v1/test-cases/document/${documentId}${query ? `?${query}` : ''}`);
  }

  async updateTestCase(id: string, data: Partial<TestCase>): Promise<ApiResponse<TestCase>> {
    return this.request(`/api/v1/test-cases/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTestCase(id: string): Promise<ApiResponse> {
    return this.request(`/api/v1/test-cases/${id}`, {
      method: 'DELETE',
    });
  }

  // Analytics
  async getAnalyticsDashboard(params?: {
    period?: string;
    organizationId?: string;
  }): Promise<ApiResponse<AnalyticsMetrics>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request(`/api/v1/analytics/dashboard${query ? `?${query}` : ''}`);
  }

  async getComplianceMetrics(params?: {
    period?: string;
    organizationId?: string;
  }): Promise<ApiResponse<any>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }
    const query = queryParams.toString();
    return this.request(`/api/v1/analytics/compliance${query ? `?${query}` : ''}`);
  }

  // Integrations
  async getIntegrations(): Promise<ApiResponse<IntegrationConfig[]>> {
    return this.request('/api/v1/integrations');
  }

  async testIntegration(type: string, config: Record<string, any>): Promise<ApiResponse<{ success: boolean }>> {
    return this.request(`/api/v1/integrations/${type}/test`, {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async syncTestCase(integrationType: string, testCaseId: string, config: Record<string, any>): Promise<ApiResponse<{ externalId: string }>> {
    return this.request(`/api/v1/integrations/${integrationType}/sync`, {
      method: 'POST',
      body: JSON.stringify({ testCaseId, config }),
    });
  }
}

export const apiClient = new ApiClient();
