# Spec-to-Case AI - System Architecture

## High-Level Architecture

```mermaid
graph TB
    %% User Interface
    User[👤 User]
    
    %% Frontend
    subgraph "🖥️ Frontend Layer"
        UI[React Frontend<br/>📱 TypeScript + Vite]
        Auth[🔐 Authentication<br/>JWT + Context]
        Upload[📤 File Upload<br/>Drag & Drop]
        Dashboard[📊 Analytics Dashboard<br/>Real-time Metrics]
        TestGen[🤖 Test Case Generator<br/>AI Interface]
    end

    %% API Gateway
    subgraph "🚪 API Gateway"
        Gateway[API Gateway<br/>🔒 Port 3000<br/>Authentication & Routing]
    end

    %% Microservices
    subgraph "⚙️ Microservices Architecture"
        subgraph "🔧 Core Services"
            DocService[📄 Document Service<br/>🔧 Port 3001<br/>File Processing]
            AIService[🤖 AI Service<br/>🔧 Port 3002<br/>Test Generation]
            CompService[✅ Compliance Service<br/>🔧 Port 3003<br/>Regulatory Validation]
        end
        
        subgraph "🔗 Integration Services"
            IntService[🔗 Integration Service<br/>🔧 Port 3004<br/>ALM Connections]
            AnalyticsService[📈 Analytics Service<br/>🔧 Port 3005<br/>Metrics & Reporting]
            UserService[👥 User Service<br/>🔧 Port 3006<br/>Auth & Management]
        end
    end

    %% External Services
    subgraph "🌐 External AI Services"
        OpenAI[🧠 OpenAI GPT-4<br/>Test Case Generation]
    end

    %% ALM Integrations
    subgraph "🔗 ALM Platforms"
        Jira[📋 Jira<br/>Project Management]
        AzureDevOps[☁️ Azure DevOps<br/>Work Items]
        Polarion[🔬 Polarion<br/>Test Management]
    end

    %% Data Layer
    subgraph "💾 Data Layer"
        PostgreSQL[(🐘 PostgreSQL<br/>Primary Database)]
        Redis[(⚡ Redis<br/>Cache & Queues)]
        FileStorage[(📁 File Storage<br/>Documents & Assets)]
    end

    %% Monitoring
    subgraph "📊 Monitoring & Observability"
        Prometheus[📊 Prometheus<br/>Metrics Collection]
        Grafana[📈 Grafana<br/>Dashboards]
        Logs[📝 Audit Logs<br/>Compliance Tracking]
    end

    %% User interactions
    User --> UI
    User --> Auth
    User --> Upload
    User --> Dashboard
    User --> TestGen

    %% Frontend to Gateway
    UI --> Gateway
    Auth --> Gateway
    Upload --> Gateway
    Dashboard --> Gateway
    TestGen --> Gateway

    %% Gateway to Services
    Gateway --> DocService
    Gateway --> AIService
    Gateway --> CompService
    Gateway --> IntService
    Gateway --> AnalyticsService
    Gateway --> UserService

    %% Service to Data
    DocService --> FileStorage
    DocService --> PostgreSQL
    DocService --> Redis

    AIService --> OpenAI
    AIService --> PostgreSQL
    AIService --> Redis

    CompService --> PostgreSQL
    CompService --> Redis

    IntService --> Jira
    IntService --> AzureDevOps
    IntService --> Polarion
    IntService --> PostgreSQL

    AnalyticsService --> PostgreSQL
    AnalyticsService --> Redis

    UserService --> PostgreSQL
    UserService --> Redis

    %% Monitoring connections
    DocService --> Prometheus
    AIService --> Prometheus
    CompService --> Prometheus
    IntService --> Prometheus
    AnalyticsService --> Prometheus
    UserService --> Prometheus

    Prometheus --> Grafana
    UserService --> Logs
    DocService --> Logs
    AIService --> Logs

    %% Styling
    classDef frontend fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef gateway fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef service fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef external fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef data fill:#fce4ec,stroke:#880e4f,stroke-width:2px
    classDef monitoring fill:#f1f8e9,stroke:#33691e,stroke-width:2px
    classDef user fill:#fff8e1,stroke:#f57f17,stroke-width:2px

    class UI,Auth,Upload,Dashboard,TestGen frontend
    class Gateway gateway
    class DocService,AIService,CompService,IntService,AnalyticsService,UserService service
    class OpenAI,Jira,AzureDevOps,Polarion external
    class PostgreSQL,Redis,FileStorage data
    class Prometheus,Grafana,Logs monitoring
    class User user
```

## Data Flow Sequence

```mermaid
sequenceDiagram
    participant 👤 User
    participant 🖥️ Frontend
    participant 🚪 Gateway
    participant 📄 DocService
    participant 🤖 AIService
    participant 🧠 OpenAI
    participant 💾 Database
    participant 🔗 ALM

    Note over 👤 User,🔗 ALM: Document Upload & Processing Flow

    👤 User->>🖥️ Frontend: 📤 Upload Document
    🖥️ Frontend->>🚪 Gateway: POST /documents/upload
    🚪 Gateway->>📄 DocService: 🔄 Process File
    📄 DocService->>💾 Database: 💾 Store Document
    📄 DocService->>💾 Database: 📝 Extract Requirements
    📄 DocService-->>🚪 Gateway: ✅ Processing Complete
    🚪 Gateway-->>🖥️ Frontend: 📋 Document Ready
    🖥️ Frontend-->>👤 User: 🎉 Upload Success

    Note over 👤 User,🔗 ALM: AI Test Case Generation Flow

    👤 User->>🖥️ Frontend: 🤖 Generate Test Cases
    🖥️ Frontend->>🚪 Gateway: POST /test-cases/generate
    🚪 Gateway->>🤖 AIService: 🚀 Generate Test Cases
    🤖 AIService->>🧠 OpenAI: 🧠 AI Generation Request
    🧠 OpenAI-->>🤖 AIService: 📋 Generated Test Cases
    🤖 AIService->>💾 Database: 💾 Store Test Cases
    🤖 AIService-->>🚪 Gateway: ✅ Test Cases Ready
    🚪 Gateway-->>🖥️ Frontend: 🎯 Generation Complete
    🖥️ Frontend-->>👤 User: 📊 Test Cases Displayed

    Note over 👤 User,🔗 ALM: ALM Integration Flow

    👤 User->>🖥️ Frontend: 🔗 Sync to ALM
    🖥️ Frontend->>🚪 Gateway: POST /integrations/sync
    🚪 Gateway->>🔗 ALM: 📤 Create Test Cases
    🔗 ALM-->>🚪 Gateway: ✅ Sync Complete
    🚪 Gateway-->>🖥️ Frontend: 🎉 Integration Success
    🖥️ Frontend-->>👤 User: ✅ Sync Confirmed
```

## Security Architecture

```mermaid
graph TB
    subgraph "🛡️ Security Layers"
        subgraph "🖥️ Frontend Security"
            XSS[🛡️ XSS Protection<br/>Input Sanitization]
            CSRF[🔒 CSRF Protection<br/>Token Validation]
            Auth[🔐 Authentication<br/>JWT Tokens]
        end

        subgraph "🚪 API Gateway Security"
            RateLimit[⚡ Rate Limiting<br/>DDoS Protection]
            CORS[🌐 CORS Policy<br/>Origin Validation]
            JWT[🎫 JWT Validation<br/>Token Verification]
            RBAC[👥 Role-Based Access<br/>Permission Control]
        end

        subgraph "⚙️ Service Security"
            Encryption[🔐 Data Encryption<br/>AES-256-GCM]
            Validation[✅ Input Validation<br/>Schema Validation]
            Audit[📝 Audit Logging<br/>Activity Tracking]
        end

        subgraph "💾 Data Security"
            DBEncrypt[🔒 Database Encryption<br/>At Rest & Transit]
            FileEncrypt[📁 File Encryption<br/>Secure Storage]
            Backup[💾 Secure Backups<br/>Encrypted Archives]
        end
    end

    subgraph "📋 Compliance"
        GDPR[🇪🇺 GDPR Compliance<br/>Data Anonymization]
        HIPAA[🏥 HIPAA Compliance<br/>Healthcare Data]
        SOX[📊 SOX Compliance<br/>Audit Trails]
        ISO[🏆 ISO 27001<br/>Security Standards]
    end

    XSS --> RateLimit
    CSRF --> CORS
    Auth --> JWT
    RateLimit --> Encryption
    CORS --> Validation
    JWT --> Audit
    RBAC --> DBEncrypt
    Encryption --> FileEncrypt
    Validation --> Backup
    Audit --> GDPR
    DBEncrypt --> HIPAA
    FileEncrypt --> SOX
    Backup --> ISO

    classDef security fill:#ffebee,stroke:#c62828,stroke-width:2px
    classDef compliance fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px

    class XSS,CSRF,Auth,RateLimit,CORS,JWT,RBAC,Encryption,Validation,Audit,DBEncrypt,FileEncrypt,Backup security
    class GDPR,HIPAA,SOX,ISO compliance
```

## Technology Stack Overview

```mermaid
graph LR
    subgraph "🖥️ Frontend Stack"
        React[⚛️ React 18]
        TS[📘 TypeScript]
        Vite[⚡ Vite]
        Tailwind[🎨 Tailwind CSS]
        Shadcn[🧩 shadcn/ui]
        Query[🔄 React Query]
        Router[🛣️ React Router]
    end

    subgraph "⚙️ Backend Stack"
        Node[🟢 Node.js]
        Fastify[🚀 Fastify]
        Express[📡 Express]
        Knex[🗄️ Knex.js]
        Bull[⚡ Bull Queue]
        Winston[📝 Winston]
    end

    subgraph "🤖 AI & ML"
        OpenAI[🧠 OpenAI GPT-4]
        PDF[📄 PDF.js]
        Word[📝 Mammoth]
        XML[📋 xml2js]
    end

    subgraph "💾 Data & Storage"
        Postgres[🐘 PostgreSQL]
        Redis[⚡ Redis]
        Files[📁 File System]
        S3[☁️ AWS S3]
    end

    subgraph "🔗 Integrations"
        JiraAPI[📋 Jira REST API]
        AzureAPI[☁️ Azure DevOps API]
        PolarionAPI[🔬 Polarion SOAP API]
    end

    subgraph "🛠️ DevOps"
        Docker[🐳 Docker]
        Compose[🐙 Docker Compose]
        Prometheus[📊 Prometheus]
        Grafana[📈 Grafana]
    end

    React --> Node
    TS --> Fastify
    Vite --> Express
    Tailwind --> Knex
    Shadcn --> Bull
    Query --> Winston

    Node --> OpenAI
    Fastify --> PDF
    Express --> Word
    Knex --> XML

    OpenAI --> Postgres
    PDF --> Redis
    Word --> Files
    XML --> S3

    Postgres --> JiraAPI
    Redis --> AzureAPI
    Files --> PolarionAPI
    S3 --> Docker

    JiraAPI --> Compose
    AzureAPI --> Prometheus
    PolarionAPI --> Grafana

    classDef frontend fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef backend fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px
    classDef ai fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef data fill:#fce4ec,stroke:#880e4f,stroke-width:2px
    classDef integration fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef devops fill:#f1f8e9,stroke:#33691e,stroke-width:2px

    class React,TS,Vite,Tailwind,Shadcn,Query,Router frontend
    class Node,Fastify,Express,Knex,Bull,Winston backend
    class OpenAI,PDF,Word,XML ai
    class Postgres,Redis,Files,S3 data
    class JiraAPI,AzureAPI,PolarionAPI integration
    class Docker,Compose,Prometheus,Grafana devops
```

## Key Features & Capabilities

### 🚀 **Performance**
- **Processing Speed**: 50-page documents in < 5 minutes
- **Concurrency**: Supports 10+ simultaneous requests
- **Uptime**: 99.9% SLA with health monitoring
- **Response Time**: Sub-200ms for non-processing endpoints

### 🔒 **Security**
- **Authentication**: JWT with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Encryption**: AES-256 for data at rest and in transit
- **Audit Logging**: Complete activity tracking
- **Rate Limiting**: DDoS protection
- **Input Validation**: Comprehensive sanitization

### 📋 **Compliance Standards**
- **FDA 21 CFR Part 820**: Quality System Regulation
- **IEC 62304**: Medical device software lifecycle
- **ISO 13485**: Medical devices quality management
- **ISO 9001**: Quality management systems
- **ISO 27001**: Information security management
- **GDPR**: Data protection regulation
- **HIPAA**: Health insurance portability

### 🔗 **ALM Integrations**
- **Jira**: Native API integration with custom field mapping
- **Azure DevOps**: Work item creation and test case management
- **Polarion**: SOAP API integration for test management
- **Bidirectional Sync**: Real-time synchronization

This architecture provides a robust, scalable, and secure foundation for AI-powered test case generation with enterprise-grade features and regulatory compliance support.
