# TRICCU CODING - Architecture Documentation

## System Overview

TRICCU CODING is a fully autonomous AI engineering agent that transforms natural language prompts into production-ready, full-stack applications.

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                            │
│  (Web App / CLI / Chrome Extension)                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY (Hono)                          │
│  • Authentication & Authorization                                │
│  • Rate Limiting                                                 │
│  • Request Validation                                            │
│  • Error Handling                                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ORCHESTRATION LAYER                           │
│  • State Machine Manager                                         │
│  • Agent Coordination                                            │
│  • Progress Tracking                                             │
│  • Checkpoint Management                                         │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────────┐    ┌──────────────┐
│  AGENT POOL  │    │   CONTEXT REGISTRY│    │  CACHE LAYER │
│              │    │                   │    │              │
│ • Prompt     │    │ • Project State   │    │ • Component  │
│   Analyst    │    │ • Generation Log  │    │   Templates  │
│ • Architect  │    │ • User Prefs      │    │ • Code       │
│ • Supabase   │    │ • Tech Stack      │    │   Snippets   │
│ • Auth       │    │ • File Tree       │    │ • Patterns   │
│ • Frontend   │    │                   │    │              │
│   Web        │    │                   │    │              │
│ • Frontend   │    │                   │    │              │
│   Mobile     │    │                   │    │              │
│ • Backend    │    │                   │    │              │
│ • UI/UX      │    │                   │    │              │
│ • QA         │    │                   │    │              │
│ • DevOps     │    │                   │    │              │
│ • Packaging  │    │                   │    │              │
└──────────────┘    └──────────────────┘    └──────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │    LLMs     │  │  Supabase   │  │  GitHub     │             │
│  │             │  │             │  │             │             │
│  │ • OpenAI    │  │ • Database  │  │ • Repo Mgmt │             │
│  │ • Anthropic │  │ • Auth      │  │ • CI/CD     │             │
│  │ • Google    │  │ • Storage   │  │             │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Vercel    │  │   Railway   │  │   Stripe    │             │
│  │             │  │             │  │             │             │
│  │ • Hosting   │  │ • Backend   │  │ • Payments  │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
```

## Multi-Agent Architecture

### Agent Roles & Responsibilities

| Agent | Responsibility | Output | Dependencies |
|-------|---------------|--------|--------------|
| **Prompt Analyst** | Intent extraction, entity detection, stack recommendation | Structured spec JSON | LLM Provider |
| **Architect Agent** | System design, data flow, API contracts, scalability plan | Architecture diagram + tech decisions | Prompt Analyst |
| **Supabase Agent** | Schema design, RLS policies, migrations, edge functions | SQL scripts + config files | Architect Agent |
| **Auth Agent** | Unified auth wrapper, provider switching, session management | `AuthProvider` implementation | Supabase Agent |
| **Frontend Web Agent** | Next.js pages, components, routing, state, API hooks | React/TypeScript code | Architect Agent |
| **Frontend Mobile Agent** | Flutter screens, widgets, navigation, platform adaptation | Dart code + pubspec | Architect Agent |
| **Backend Agent** | API routes, middleware, validation, logging, error handling | Server-side TypeScript | Architect Agent |
| **UI/UX Agent** | Apply design tokens, animations, responsive logic, accessibility | Styled components + theme config | All Frontend Agents |
| **QA Agent** | Simulated testing, linting, security scanning, performance checks | Validation report + fixes | All Code Agents |
| **DevOps Agent** | Docker, CI/CD, deployment scripts, monitoring setup | Infrastructure-as-Code | All Agents |
| **Packaging Agent** | ZIP creation, GitHub push, deployment execution, documentation | Deliverable artifact | QA Agent, DevOps Agent |

### Agent Communication Protocol

```typescript
interface AgentMessage {
  id: string;
  from: string;
  to: string | 'broadcast';
  type: 'request' | 'response' | 'event';
  payload: any;
  timestamp: string;
  correlationId?: string;
}
```

### State Machine Orchestrator

```
                    ┌─────────────┐
                    │   IDLE      │
                    └──────┬──────┘
                           │
                           ▼
                    ┌─────────────┐
          ┌─────────│  ANALYSIS   │─────────┐
          │         └──────┬──────┘         │
          │                │                │
          │                ▼                │
          │         ┌─────────────┐         │
          │         │INFRASTRUCTURE│        │
          │         └──────┬──────┘         │
          │                │                │
          │                ▼                │
          │         ┌─────────────┐         │
          │    ┌────│CODE_GEN     │────┐    │
          │    │    └──────┬──────┘    │    │
          │    │           │           │    │
          │    │           ▼           │    │
          │    │    ┌─────────────┐    │    │
          │    │    │ VALIDATION  │    │    │
          │    │    └──────┬──────┘    │    │
          │    │           │           │    │
          │    │     ┌─────┴─────┐     │    │
          │    │     │           │     │    │
          │    ▼     ▼           │     ▼    ▼
          │  ┌─────────────┐  ┌─────────────┐
          └──│  PACKAGING  │  │   FAILED    │
             └──────┬──────┘  └─────────────┘
                    │
                    ▼
             ┌─────────────┐
             │  DELIVERED  │
             └─────────────┘
```

## Data Flow

### 1. Prompt-to-Spec Flow

```
User Prompt → Prompt Analyst → Entity Extraction → Stack Detection → Spec JSON
```

### 2. Code Generation Flow

```
Spec JSON → Architect → Component Design → Code Agents → Generated Files
```

### 3. Validation Flow

```
Generated Files → QA Agent → Lint/Type Check → Security Scan → Quality Report
```

### 4. Deployment Flow

```
Validated Code → DevOps Agent → Build → Deploy → Health Check → Live URL
```

## Database Schema

See `supabase/schema.sql` for complete schema. Key entities:

- **profiles** - Extended user profiles with preferences
- **subscriptions** - Tier management and usage tracking
- **projects** - User projects with metadata
- **generations** - Generation session tracking
- **generated_files** - File manifest and content
- **components** - Reusable component library
- **design_tokens** - Theme configuration
- **integrations** - Third-party service connections
- **api_usage** - Usage analytics and billing
- **feedback** - User feedback and ratings

## Security Architecture

### Authentication Flow

```
User Credentials → Supabase Auth → JWT Token → API Middleware → User Context
```

### Row Level Security (RLS)

All tables implement RLS policies:
- Users can only access their own data
- Admin roles have elevated permissions
- Service role bypasses RLS for system operations

### Secret Management

- Environment variables for sensitive data
- Never hardcoded in source code
- Encrypted at rest in Supabase Vault
- Rotated regularly

## Performance Optimization

### Caching Strategy

| Layer | What's Cached | TTL | Invalidation |
|-------|--------------|-----|--------------|
| **Memory** | Rate limit counters, active sessions | 1 min | Automatic |
| **Redis** | Component templates, design tokens | 1 hour | On update |
| **Database** | Query results, user profiles | 5 min | On write |
| **CDN** | Static assets, ZIP downloads | 24 hours | On deploy |

### Streaming Architecture

- Server-Sent Events (SSE) for generation progress
- Chunked file streaming for large downloads
- Background job processing for long tasks

### Scalability

- Stateless backend design for horizontal scaling
- Queue-based job processing (BullMQ/Redis)
- Database connection pooling
- LLM provider load balancing

## Monitoring & Observability

### Metrics Tracked

- Request latency (p50, p95, p99)
- Generation success rate
- LLM token usage and costs
- Error rates by category
- User engagement metrics

### Logging Strategy

```typescript
// Structured logging with context
logger.info({
  event: 'generation_started',
  userId: '...',
  projectId: '...',
  phase: 'analysis',
  estimatedDuration: 180, // seconds
});
```

### Alerting Rules

- Generation failure rate > 5%
- API latency p99 > 2s
- LLM error rate > 10%
- Database connection errors

## Disaster Recovery

### Backup Strategy

- Database: Continuous WAL archiving + daily snapshots
- File storage: Versioned backups in S3
- Configuration: Git version control

### Recovery Procedures

1. **Database Restore**: Point-in-time recovery from WAL
2. **Service Restart**: Auto-healing via container orchestration
3. **Failover**: Multi-region deployment for critical services

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Maintained By**: TRICCU CODING Team
