// Core domain types
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  isActive: boolean;
}

export enum UserRole {
  ADMIN = 'admin',
  QA_LEAD = 'qa_lead',
  QA_ENGINEER = 'qa_engineer',
  DEVELOPER = 'developer',
  VIEWER = 'viewer'
}

export interface Organization {
  id: string;
  name: string;
  domain: string;
  settings: OrganizationSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrganizationSettings {
  complianceStandards: ComplianceStandard[];
  defaultIntegrations: IntegrationConfig[];
  dataRetentionDays: number;
  allowDataExport: boolean;
}

// Document and processing types
export interface Document {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploadPath: string;
  status: DocumentStatus;
  metadata: DocumentMetadata;
  userId: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum DocumentStatus {
  UPLOADED = 'uploaded',
  PROCESSING = 'processing',
  PROCESSED = 'processed',
  FAILED = 'failed',
  ARCHIVED = 'archived'
}

export interface DocumentMetadata {
  pageCount?: number;
  wordCount?: number;
  extractedText: string;
  requirements: Requirement[];
  complianceTags: string[];
  processingTime: number;
  errorMessage?: string;
}

export interface Requirement {
  id: string;
  text: string;
  type: RequirementType;
  priority: Priority;
  category: string;
  complianceStandards: ComplianceStandard[];
  traceabilityId?: string;
  parentId?: string;
  children: string[];
}

export enum RequirementType {
  FUNCTIONAL = 'functional',
  NON_FUNCTIONAL = 'non_functional',
  PERFORMANCE = 'performance',
  SECURITY = 'security',
  USABILITY = 'usability',
  COMPLIANCE = 'compliance'
}

export enum Priority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

// Test case types
export interface TestCase {
  id: string;
  title: string;
  description: string;
  steps: TestStep[];
  expectedResult: string;
  priority: Priority;
  category: string;
  requirementIds: string[];
  complianceStandards: ComplianceStandard[];
  traceabilityMatrix: TraceabilityEntry[];
  status: TestCaseStatus;
  createdBy: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TestStep {
  id: string;
  stepNumber: number;
  action: string;
  expectedResult: string;
  data?: Record<string, any>;
}

export enum TestCaseStatus {
  DRAFT = 'draft',
  REVIEW = 'review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DEPLOYED = 'deployed'
}

export interface TraceabilityEntry {
  requirementId: string;
  testCaseId: string;
  coverage: number; // 0-100
  lastUpdated: Date;
}

// Compliance types
export enum ComplianceStandard {
  FDA_21_CFR_820 = 'fda_21_cfr_820',
  IEC_62304 = 'iec_62304',
  ISO_13485 = 'iso_13485',
  ISO_9001 = 'iso_9001',
  ISO_27001 = 'iso_27001',
  GDPR = 'gdpr',
  HIPAA = 'hipaa'
}

export interface ComplianceRule {
  id: string;
  standard: ComplianceStandard;
  ruleId: string;
  title: string;
  description: string;
  severity: ComplianceSeverity;
  category: string;
  applicableTo: RequirementType[];
  validationLogic: string; // JSON logic expression
}

export enum ComplianceSeverity {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  INFO = 'info'
}

export interface ComplianceValidation {
  id: string;
  testCaseId: string;
  ruleId: string;
  status: ValidationStatus;
  message: string;
  severity: ComplianceSeverity;
  validatedAt: Date;
}

export enum ValidationStatus {
  PASSED = 'passed',
  FAILED = 'failed',
  WARNING = 'warning',
  SKIPPED = 'skipped'
}

// Integration types
export interface IntegrationConfig {
  id: string;
  type: IntegrationType;
  name: string;
  settings: Record<string, any>;
  isActive: boolean;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum IntegrationType {
  JIRA = 'jira',
  AZURE_DEVOPS = 'azure_devops',
  POLARION = 'polarion',
  TESTRAIL = 'testrail',
  PTC_INTEGRITY = 'ptc_integrity',
  IBM_DOORS = 'ibm_doors'
}

export interface IntegrationSync {
  id: string;
  integrationId: string;
  testCaseId: string;
  externalId: string;
  status: SyncStatus;
  lastSyncAt: Date;
  errorMessage?: string;
}

export enum SyncStatus {
  PENDING = 'pending',
  SYNCING = 'syncing',
  SYNCED = 'synced',
  FAILED = 'failed'
}

// Analytics types
export interface AnalyticsMetrics {
  organizationId: string;
  period: AnalyticsPeriod;
  testCasesGenerated: number;
  timeSaved: number; // in hours
  complianceScore: number; // 0-100
  activeProjects: number;
  averageProcessingTime: number; // in minutes
  errorRate: number; // 0-100
  userEngagement: UserEngagementMetrics;
  complianceBreakdown: ComplianceBreakdown;
  generatedAt: Date;
}

export enum AnalyticsPeriod {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly'
}

export interface UserEngagementMetrics {
  activeUsers: number;
  totalSessions: number;
  averageSessionDuration: number;
  documentsUploaded: number;
  testCasesGenerated: number;
}

export interface ComplianceBreakdown {
  [ComplianceStandard.FDA_21_CFR_820]: number;
  [ComplianceStandard.IEC_62304]: number;
  [ComplianceStandard.ISO_13485]: number;
  [ComplianceStandard.ISO_9001]: number;
  [ComplianceStandard.ISO_27001]: number;
  [ComplianceStandard.GDPR]: number;
  [ComplianceStandard.HIPAA]: number;
}

// API types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  metadata?: ResponseMetadata;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: Date;
}

export interface ResponseMetadata {
  total?: number;
  page?: number;
  limit?: number;
  hasMore?: boolean;
  processingTime?: number;
}

// Request types
export interface CreateTestCaseRequest {
  documentId: string;
  requirements: string[];
  complianceStandards: ComplianceStandard[];
  priority: Priority;
  category?: string;
}

export interface UpdateTestCaseRequest {
  title?: string;
  description?: string;
  steps?: TestStep[];
  expectedResult?: string;
  priority?: Priority;
  category?: string;
  status?: TestCaseStatus;
}

export interface UploadDocumentRequest {
  file: Buffer;
  filename: string;
  mimeType: string;
  organizationId: string;
  userId: string;
}

export interface GenerateTestCasesRequest {
  documentId: string;
  options: GenerationOptions;
}

export interface GenerationOptions {
  complianceStandards: ComplianceStandard[];
  includeTraceability: boolean;
  priority: Priority;
  category?: string;
  customPrompt?: string;
}

// Queue and job types
export interface ProcessingJob {
  id: string;
  type: JobType;
  status: JobStatus;
  payload: Record<string, any>;
  progress: number;
  result?: any;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export enum JobType {
  DOCUMENT_PROCESSING = 'document_processing',
  TEST_CASE_GENERATION = 'test_case_generation',
  COMPLIANCE_VALIDATION = 'compliance_validation',
  INTEGRATION_SYNC = 'integration_sync',
  ANALYTICS_CALCULATION = 'analytics_calculation'
}

export enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

// Audit types
export interface AuditLog {
  id: string;
  userId: string;
  organizationId: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  details: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}

export enum AuditAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  UPLOAD = 'upload',
  DOWNLOAD = 'download',
  EXPORT = 'export',
  IMPORT = 'import'
}
