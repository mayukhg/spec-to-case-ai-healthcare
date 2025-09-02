import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  
  // Database
  database: z.object({
    url: z.string(),
    ssl: z.boolean().default(false),
  }),
  
  // Redis
  redis: z.object({
    url: z.string(),
  }),
  
  // JWT
  jwt: z.object({
    secret: z.string(),
    refreshSecret: z.string(),
    expiresIn: z.string().default('15m'),
    refreshExpiresIn: z.string().default('7d'),
  }),
  
  // AI Services
  ai: z.object({
    openaiApiKey: z.string().optional(),
    anthropicApiKey: z.string().optional(),
    model: z.string().default('gpt-4-turbo-preview'),
    maxTokens: z.number().default(4000),
    temperature: z.number().default(0.3),
  }),
  
  // File Storage
  storage: z.object({
    maxSize: z.string().default('50MB'),
    allowedTypes: z.array(z.string()).default(['pdf', 'docx', 'xml', 'md', 'txt']),
    path: z.string().default('./uploads'),
    aws: z.object({
      bucket: z.string().optional(),
      accessKeyId: z.string().optional(),
      secretAccessKey: z.string().optional(),
      region: z.string().default('us-east-1'),
    }).optional(),
  }),
  
  // Service Ports
  ports: z.object({
    gateway: z.number().default(3000),
    document: z.number().default(3001),
    ai: z.number().default(3002),
    compliance: z.number().default(3003),
    integration: z.number().default(3004),
    analytics: z.number().default(3005),
    user: z.number().default(3006),
  }),
  
  // Integrations
  integrations: z.object({
    jira: z.object({
      apiUrl: z.string().optional(),
      username: z.string().optional(),
      apiToken: z.string().optional(),
    }).optional(),
    azureDevOps: z.object({
      url: z.string().optional(),
      token: z.string().optional(),
    }).optional(),
    polarion: z.object({
      url: z.string().optional(),
      username: z.string().optional(),
      password: z.string().optional(),
    }).optional(),
  }),
  
  // Email
  email: z.object({
    smtp: z.object({
      host: z.string().optional(),
      port: z.number().default(587),
      user: z.string().optional(),
      pass: z.string().optional(),
    }).optional(),
    fromEmail: z.string().default('noreply@spec-to-case-ai.com'),
  }),
  
  // Security
  security: z.object({
    encryptionKey: z.string(),
    corsOrigin: z.string().default('http://localhost:5173'),
    rateLimit: z.object({
      windowMs: z.number().default(900000), // 15 minutes
      maxRequests: z.number().default(100),
    }),
  }),
  
  // Compliance
  compliance: z.object({
    rulesPath: z.string().default('./config/compliance-rules.json'),
    auditRetentionDays: z.number().default(2555), // 7 years
    dataAnonymizationEnabled: z.boolean().default(true),
  }),
  
  // Monitoring
  monitoring: z.object({
    logLevel: z.string().default('info'),
    prometheusPort: z.number().default(9090),
    grafanaPort: z.number().default(3001),
  }),
});

const rawConfig = {
  nodeEnv: process.env.NODE_ENV || 'development',
  
  database: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/spec_to_case_ai',
    ssl: process.env.DATABASE_SSL === 'true',
  },
  
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-here',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-here',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  
  ai: {
    openaiApiKey: process.env.OPENAI_API_KEY,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.AI_MODEL || 'gpt-4-turbo-preview',
    maxTokens: parseInt(process.env.AI_MAX_TOKENS || '4000'),
    temperature: parseFloat(process.env.AI_TEMPERATURE || '0.3'),
  },
  
  storage: {
    maxSize: process.env.UPLOAD_MAX_SIZE || '50MB',
    allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'pdf,docx,xml,md,txt').split(','),
    path: process.env.STORAGE_PATH || './uploads',
    aws: {
      bucket: process.env.AWS_S3_BUCKET,
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    },
  },
  
  ports: {
    gateway: parseInt(process.env.GATEWAY_PORT || '3000'),
    document: parseInt(process.env.DOCUMENT_SERVICE_PORT || '3001'),
    ai: parseInt(process.env.AI_SERVICE_PORT || '3002'),
    compliance: parseInt(process.env.COMPLIANCE_SERVICE_PORT || '3003'),
    integration: parseInt(process.env.INTEGRATION_SERVICE_PORT || '3004'),
    analytics: parseInt(process.env.ANALYTICS_SERVICE_PORT || '3005'),
    user: parseInt(process.env.USER_SERVICE_PORT || '3006'),
  },
  
  integrations: {
    jira: {
      apiUrl: process.env.JIRA_API_URL,
      username: process.env.JIRA_USERNAME,
      apiToken: process.env.JIRA_API_TOKEN,
    },
    azureDevOps: {
      url: process.env.AZURE_DEVOPS_URL,
      token: process.env.AZURE_DEVOPS_TOKEN,
    },
    polarion: {
      url: process.env.POLARION_URL,
      username: process.env.POLARION_USERNAME,
      password: process.env.POLARION_PASSWORD,
    },
  },
  
  email: {
    smtp: {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    fromEmail: process.env.FROM_EMAIL || 'noreply@spec-to-case-ai.com',
  },
  
  security: {
    encryptionKey: process.env.ENCRYPTION_KEY || 'your-32-character-encryption-key',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    },
  },
  
  compliance: {
    rulesPath: process.env.COMPLIANCE_RULES_PATH || './config/compliance-rules.json',
    auditRetentionDays: parseInt(process.env.AUDIT_LOG_RETENTION_DAYS || '2555'),
    dataAnonymizationEnabled: process.env.DATA_ANONYMIZATION_ENABLED === 'true',
  },
  
  monitoring: {
    logLevel: process.env.LOG_LEVEL || 'info',
    prometheusPort: parseInt(process.env.PROMETHEUS_PORT || '9090'),
    grafanaPort: parseInt(process.env.GRAFANA_PORT || '3001'),
  },
};

export const config = configSchema.parse(rawConfig);
