# Frontend-Backend Integration Guide

This guide explains how to integrate and run the Spec-to-Case AI frontend and backend together.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Docker and Docker Compose
- PostgreSQL (or use Docker)
- Redis (or use Docker)

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env file with your configuration
# Important: Set your OpenAI API key and database credentials

# Start services with Docker
docker-compose up -d

# Run database migrations
npm run migrate

# Seed initial data
npm run seed
```

### 2. Frontend Setup

```bash
# Navigate to frontend directory (root)
cd ..

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env file
# Set VITE_API_BASE_URL=http://localhost:3000

# Start development server
npm run dev
```

### 3. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/health

## 🔧 Configuration

### Backend Environment Variables

Key environment variables to configure in `backend/.env`:

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/spec_to_case_ai

# Redis
REDIS_URL=redis://localhost:6379

# AI Service (Required)
OPENAI_API_KEY=your-openai-api-key

# JWT Secrets
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-key-here

# Encryption
ENCRYPTION_KEY=your-32-character-encryption-key

# CORS
CORS_ORIGIN=http://localhost:5173
```

### Frontend Environment Variables

Key environment variables to configure in `.env`:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:3000

# Environment
VITE_NODE_ENV=development
```

## 🔐 Authentication Flow

The integration includes a complete authentication system:

1. **Registration**: Users can create accounts with email/password
2. **Login**: JWT-based authentication with refresh tokens
3. **Protected Routes**: Components check authentication status
4. **Auto-login**: Tokens are persisted in localStorage

### Default Admin Account

After running seeds, you can use:
- **Email**: admin@spec-to-case-ai.com
- **Password**: admin123

## 📁 File Upload Integration

The upload system supports:

- **Drag & Drop**: Visual feedback during file operations
- **File Validation**: Type and size checking
- **Progress Tracking**: Real-time upload status
- **Multiple Formats**: PDF, Word, XML, Markdown, TXT

### Supported File Types
- PDF documents
- Microsoft Word (.docx)
- XML files
- Markdown (.md)
- Plain text (.txt)

## 🤖 AI Test Case Generation

The AI integration provides:

- **OpenAI GPT-4**: For intelligent test case generation
- **Compliance Rules**: Automatic application of regulatory standards
- **Custom Prompts**: User-defined generation instructions
- **Traceability**: Links between requirements and test cases

### Generation Options
- Priority levels (Critical, High, Medium, Low)
- Compliance standards (FDA, IEC 62304, ISO, etc.)
- Custom categories
- Traceability matrix inclusion

## 📊 Analytics Integration

Real-time analytics dashboard showing:

- **Test Cases Generated**: Total count with trends
- **Time Saved**: Efficiency metrics
- **Compliance Score**: Regulatory coverage
- **Active Projects**: Current workload
- **Compliance Breakdown**: Per-standard coverage

## 🔗 ALM Integrations

The system integrates with:

### Jira
- Native API integration
- Custom field mapping
- Bidirectional synchronization

### Azure DevOps
- Work item creation
- Test case management
- Project integration

### Polarion
- SOAP API integration
- Test case synchronization
- Project management

## 🛠 Development Workflow

### Backend Development
```bash
# Start all services
docker-compose up -d

# Run specific service in development
npm run dev:gateway
npm run dev:document
npm run dev:ai
# ... etc

# View logs
docker-compose logs -f [service-name]
```

### Frontend Development
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🧪 Testing the Integration

### 1. Test Authentication
1. Open http://localhost:5173
2. Click "Get Started" or "Sign In"
3. Register a new account or use admin credentials
4. Verify login/logout functionality

### 2. Test File Upload
1. Log in to the application
2. Navigate to the upload section
3. Drag and drop a PDF or Word document
4. Verify upload progress and processing status

### 3. Test AI Generation
1. Upload a requirements document
2. Wait for processing to complete
3. Use the test case generator
4. Verify generated test cases

### 4. Test Analytics
1. Generate some test cases
2. Navigate to the dashboard
3. Verify analytics data is displayed

## 🐛 Troubleshooting

### Common Issues

#### Backend Not Starting
- Check if ports 3000-3006 are available
- Verify Docker is running
- Check database connection in .env

#### Frontend Can't Connect to Backend
- Verify VITE_API_BASE_URL is correct
- Check if backend is running on port 3000
- Check browser console for CORS errors

#### File Upload Failing
- Verify file size is under 50MB
- Check file type is supported
- Ensure user is authenticated

#### AI Generation Not Working
- Verify OPENAI_API_KEY is set
- Check OpenAI API quota
- Review backend logs for errors

### Logs and Debugging

#### Backend Logs
```bash
# View all service logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f gateway
docker-compose logs -f ai-service
```

#### Frontend Debugging
- Open browser DevTools
- Check Network tab for API calls
- Review Console for errors
- Verify localStorage for auth tokens

## 📈 Performance Considerations

### Backend
- Services are designed to scale independently
- Redis caching for improved performance
- Database connection pooling
- Rate limiting for API protection

### Frontend
- React Query for efficient data fetching
- Optimistic updates for better UX
- Lazy loading for large components
- Error boundaries for graceful failures

## 🔒 Security Features

### Backend Security
- JWT authentication with refresh tokens
- Role-based access control (RBAC)
- Input validation and sanitization
- Rate limiting and DDoS protection
- Audit logging for compliance

### Frontend Security
- Secure token storage
- XSS protection
- CSRF protection
- Input validation
- Error message sanitization

## 🚀 Production Deployment

### Backend Deployment
1. Set production environment variables
2. Use production database
3. Configure SSL certificates
4. Set up monitoring and logging
5. Deploy with Docker or Kubernetes

### Frontend Deployment
1. Build production bundle: `npm run build`
2. Deploy to CDN or static hosting
3. Configure environment variables
4. Set up monitoring

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review backend and frontend logs
3. Verify environment configuration
4. Test individual components

The integration provides a complete end-to-end solution for AI-powered test case generation with enterprise-grade features and compliance support.
