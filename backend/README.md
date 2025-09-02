# Spec-to-Case AI Backend

A microservices-based backend system for automated test case generation from healthcare requirements documents.

## Architecture Overview

The backend follows a microservices architecture with the following services:

### Core Services
- **API Gateway**: Entry point for all client requests, handles authentication and routing
- **Document Processing Service**: Handles file upload, parsing, and content extraction
- **AI Generation Service**: Core AI service for test case generation using LLM
- **Compliance Service**: Validates compliance with regulatory standards
- **Integration Service**: Manages ALM platform integrations (Jira, Polarion, Azure DevOps)
- **Analytics Service**: Tracks metrics and generates reports
- **User Management Service**: Handles authentication, authorization, and user data

### Supporting Services
- **Notification Service**: Handles email, webhook, and in-app notifications
- **Audit Service**: Logs all system activities for compliance
- **File Storage Service**: Manages document storage and retrieval
- **Queue Service**: Handles asynchronous processing with Redis

## Technology Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with Fastify for high-performance services
- **Database**: PostgreSQL (primary), Redis (caching/queues)
- **Message Queue**: Redis with Bull Queue
- **AI/ML**: OpenAI GPT-4, Anthropic Claude, or local models
- **File Processing**: PDF.js, mammoth (Word), xml2js
- **Authentication**: JWT with refresh tokens
- **Monitoring**: Prometheus + Grafana
- **Containerization**: Docker with Docker Compose

## Security Features

- End-to-end encryption (AES-256)
- Role-based access control (RBAC)
- GDPR compliance with data anonymization
- Comprehensive audit logging
- API rate limiting and DDoS protection
- Input validation and sanitization

## Performance Requirements

- Process 50-page documents in < 5 minutes
- Support 10+ concurrent generation requests
- 99.9% uptime SLA
- Sub-200ms API response times for non-processing endpoints

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment variables (see `.env.example`)
3. Start services: `docker-compose up -d`
4. Run migrations: `npm run migrate`
5. Start development: `npm run dev`

## API Documentation

See `/docs` directory for detailed API documentation.
