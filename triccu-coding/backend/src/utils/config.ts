/**
 * TRICCU CODING - Configuration Management
 */

import { z } from 'zod';

// Environment variable schema validation
const envSchema = z.object({
  nodeEnv: z.enum(['development', 'production', 'test']).default('development'),
  port: z.coerce.number().default(3000),
  host: z.string().default('localhost'),
  
  // Supabase
  supabaseUrl: z.string().url(),
  supabaseAnonKey: z.string(),
  supabaseServiceRoleKey: z.string(),
  
  // LLM Providers
  openaiApiKey: z.string().optional(),
  openaiModel: z.string().default('gpt-4o-mini'),
  anthropicApiKey: z.string().optional(),
  anthropicModel: z.string().default('claude-3-5-sonnet-20241022'),
  googleApiKey: z.string().optional(),
  googleModel: z.string().default('gemini-1.5-pro'),
  
  // Security
  jwtSecret: z.string().min(32),
  sessionExpiry: z.string().default('7d'),
  
  // Integrations
  githubToken: z.string().optional(),
  vercelToken: z.string().optional(),
  railwayToken: z.string().optional(),
  netlifyToken: z.string().optional(),
  
  // Storage
  storageProvider: z.enum(['local', 's3', 'gcs']).default('local'),
  s3Bucket: z.string().optional(),
  s3Region: z.string().optional(),
  s3AccessKey: z.string().optional(),
  s3SecretKey: z.string().optional(),
  
  // Rate Limiting
  rateLimitWindowMs: z.coerce.number().default(60000),
  rateLimitMaxRequests: z.coerce.number().default(100),
  
  // Logging
  logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  logFormat: z.enum(['pretty', 'json']).default('pretty'),
  
  // Feature Flags
  enableAnalytics: z.coerce.boolean().default(true),
  enableAutoDeploy: z.coerce.boolean().default(false),
  enableGithubPush: z.coerce.boolean().default(false),
  maxFilesPerGeneration: z.coerce.number().default(500),
  maxGenerationTimeMinutes: z.coerce.number().default(5),
});

type EnvConfig = z.infer<typeof envSchema>;

class ConfigManager {
  private config: EnvConfig;
  
  constructor() {
    this.config = this.loadConfig();
  }
  
  private loadConfig(): EnvConfig {
    try {
      const rawConfig = {
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT,
        host: process.env.HOST,
        
        supabaseUrl: process.env.SUPABASE_URL,
        supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
        supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        
        openaiApiKey: process.env.OPENAI_API_KEY,
        openaiModel: process.env.OPENAI_MODEL,
        anthropicApiKey: process.env.ANTHROPIC_API_KEY,
        anthropicModel: process.env.ANTHROPIC_MODEL,
        googleApiKey: process.env.GOOGLE_API_KEY,
        googleModel: process.env.GOOGLE_MODEL,
        
        jwtSecret: process.env.JWT_SECRET,
        sessionExpiry: process.env.SESSION_EXPIRY,
        
        githubToken: process.env.GITHUB_TOKEN,
        vercelToken: process.env.VERCEL_TOKEN,
        railwayToken: process.env.RAILWAY_TOKEN,
        netlifyToken: process.env.NETLIFY_TOKEN,
        
        storageProvider: process.env.STORAGE_PROVIDER,
        s3Bucket: process.env.S3_BUCKET,
        s3Region: process.env.S3_REGION,
        s3AccessKey: process.env.S3_ACCESS_KEY,
        s3SecretKey: process.env.S3_SECRET_KEY,
        
        rateLimitWindowMs: process.env.RATE_LIMIT_WINDOW_MS,
        rateLimitMaxRequests: process.env.RATE_LIMIT_MAX_REQUESTS,
        
        logLevel: process.env.LOG_LEVEL,
        logFormat: process.env.LOG_FORMAT,
        
        enableAnalytics: process.env.ENABLE_ANALYTICS,
        enableAutoDeploy: process.env.ENABLE_AUTO_DEPLOY,
        enableGithubPush: process.env.ENABLE_GITHUB_PUSH,
        maxFilesPerGeneration: process.env.MAX_FILES_PER_GENERATION,
        maxGenerationTimeMinutes: process.env.MAX_GENERATION_TIME_MINUTES,
      };
      
      const parsed = envSchema.parse(rawConfig);
      
      // Validate LLM providers
      if (!parsed.openaiApiKey && !parsed.anthropicApiKey && !parsed.googleApiKey) {
        console.warn('⚠️  No LLM API keys configured. At least one provider is required.');
      }
      
      return parsed;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const missingVars = error.errors
          .filter(e => e.code === 'invalid_type' && e.received === 'undefined')
          .map(e => e.path.join('.'));
        
        throw new Error(
          `Invalid environment configuration:\n${missingVars.map(v => `  - ${v}`).join('\n')}`
        );
      }
      throw error;
    }
  }
  
  get version(): string {
    return '1.0.0';
  }
  
  get corsOrigins(): string[] {
    const origins = process.env.CORS_ORIGINS;
    if (!origins) {
      return this.nodeEnv === 'development' 
        ? ['http://localhost:3000', 'http://localhost:5173']
        : [];
    }
    return origins.split(',').map(origin => origin.trim());
  }
  
  get llmProviders(): Array<{ name: string; enabled: boolean }> {
    return [
      { name: 'openai', enabled: !!this.config.openaiApiKey },
      { name: 'anthropic', enabled: !!this.config.anthropicApiKey },
      { name: 'google', enabled: !!this.config.googleApiKey },
    ];
  }
  
  get primaryLlmProvider(): 'openai' | 'anthropic' | 'google' {
    if (this.config.openaiApiKey) return 'openai';
    if (this.config.anthropicApiKey) return 'anthropic';
    if (this.config.googleApiKey) return 'google';
    throw new Error('No LLM provider configured');
  }
  
  // Expose all validated config properties
  get nodeEnv() { return this.config.nodeEnv; }
  get port() { return this.config.port; }
  get host() { return this.config.host; }
  get supabaseUrl() { return this.config.supabaseUrl; }
  get supabaseAnonKey() { return this.config.supabaseAnonKey; }
  get supabaseServiceRoleKey() { return this.config.supabaseServiceRoleKey; }
  get openaiApiKey() { return this.config.openaiApiKey; }
  get openaiModel() { return this.config.openaiModel; }
  get anthropicApiKey() { return this.config.anthropicApiKey; }
  get anthropicModel() { return this.config.anthropicModel; }
  get googleApiKey() { return this.config.googleApiKey; }
  get googleModel() { return this.config.googleModel; }
  get jwtSecret() { return this.config.jwtSecret; }
  get sessionExpiry() { return this.config.sessionExpiry; }
  get githubToken() { return this.config.githubToken; }
  get vercelToken() { return this.config.vercelToken; }
  get railwayToken() { return this.config.railwayToken; }
  get netlifyToken() { return this.config.netlifyToken; }
  get storageProvider() { return this.config.storageProvider; }
  get s3Bucket() { return this.config.s3Bucket; }
  get s3Region() { return this.config.s3Region; }
  get s3AccessKey() { return this.config.s3AccessKey; }
  get s3SecretKey() { return this.config.s3SecretKey; }
  get rateLimitWindowMs() { return this.config.rateLimitWindowMs; }
  get rateLimitMaxRequests() { return this.config.rateLimitMaxRequests; }
  get logLevel() { return this.config.logLevel; }
  get logFormat() { return this.config.logFormat; }
  get enableAnalytics() { return this.config.enableAnalytics; }
  get enableAutoDeploy() { return this.config.enableAutoDeploy; }
  get enableGithubPush() { return this.config.enableGithubPush; }
  get maxFilesPerGeneration() { return this.config.maxFilesPerGeneration; }
  get maxGenerationTimeMinutes() { return this.config.maxGenerationTimeMinutes; }
}

// Export singleton instance
export const config = new ConfigManager();
