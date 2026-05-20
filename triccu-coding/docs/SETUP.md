# TRICCU CODING - Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 20.0.0
- **npm** or **pnpm** or **yarn**
- **Supabase** account and project
- **LLM API Keys** (OpenAI, Anthropic, or Google)

## Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd triccu-coding/backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Copy the example environment file and configure your settings:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Server
NODE_ENV=development
PORT=3000

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# LLM Provider (at least one required)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# Security
JWT_SECRET=your-secret-key-minimum-32-characters-long

# Optional: Deployment Integrations
GITHUB_TOKEN=ghp_...
VERCEL_TOKEN=...
```

### 4. Database Setup

Run the Supabase schema migration:

```bash
# In Supabase Dashboard SQL Editor, run:
# supabase/schema.sql
```

Or use Supabase CLI:

```bash
supabase db push --file supabase/schema.sql
```

### 5. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Verification

### Health Check

```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0",
  "uptime": 123.456
}
```

### Readiness Check

```bash
curl http://localhost:3000/ready
```

### API Documentation

```bash
curl http://localhost:3000/api/v1/docs
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run test` | Run test suite |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage report |

## Project Structure

```
backend/
├── src/
│   ├── agents/          # AI agent implementations
│   ├── api/             # API routes and middleware
│   │   ├── middleware/  # Auth, rate limiting, error handling
│   │   └── routes/      # Route handlers
│   ├── database/        # Database utilities and migrations
│   ├── services/        # Business logic services
│   ├── types/           # TypeScript type definitions
│   ├── utils/           # Utility functions
│   └── index.ts         # Application entry point
├── supabase/            # Database schema and migrations
├── package.json
├── tsconfig.json
└── .env.example
```

## Testing

### Run All Tests

```bash
npm test
```

### Test Specific File

```bash
npm test -- src/api/routes/projects.test.ts
```

### Test with Coverage

```bash
npm run test:coverage
```

## Deployment

### Docker

```bash
docker build -t triccu-coding .
docker run -p 3000:3000 --env-file .env triccu-coding
```

### Vercel

```bash
vercel deploy
```

### Railway

Connect your GitHub repository to Railway and deploy automatically.

## Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Change PORT in .env or kill the process
lsof -ti:3000 | xargs kill
```

**Supabase connection error:**
- Verify SUPABASE_URL and keys are correct
- Check network connectivity
- Ensure RLS policies are configured

**LLM API errors:**
- Verify API keys are valid
- Check rate limits
- Ensure model names are correct

### Debug Mode

Enable debug logging:

```env
LOG_LEVEL=debug
LOG_FORMAT=pretty
```

## Next Steps

1. **Configure Frontend** - Set up Next.js web app or Flutter mobile app
2. **Customize Agents** - Implement autonomous generation logic
3. **Add Integrations** - Connect GitHub, Vercel, Stripe, etc.
4. **Deploy** - Push to production environment

## Support

For issues and questions:
- GitHub Issues: [Create an issue]
- Documentation: `/docs` folder
- API Reference: `/api/v1/docs`

---

**TRICCU CODING** - Autonomous AI Engineering Agent
