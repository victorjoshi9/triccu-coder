/**
 * TRICCU CODING - Core Type Definitions
 * Autonomous AI Engineering Agent
 */

// ============================================
// USER & AUTHENTICATION TYPES
// ============================================

export type UserRole = 'admin' | 'user' | 'guest';
export type AuthProvider = 'supabase' | 'clerk' | 'auth0' | 'firebase';
export type SubscriptionTier = 'free' | 'pro' | 'team' | 'enterprise';

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role: UserRole;
  preferences: UserPreferences;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'gold';
  default_auth_provider?: AuthProvider;
  default_ui_theme?: string;
  notifications_enabled?: boolean;
}

export interface Subscription {
  id: string;
  user_id: string;
  tier: SubscriptionTier;
  status: 'active' | 'cancelled' | 'expired';
  prompts_remaining: number;
  prompts_limit: number;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  current_period_start: string;
  current_period_end: string;
  created_at: string;
  updated_at: string;
}

// ============================================
// PROJECT & GENERATION TYPES
// ============================================

export type ProjectStatus = 'draft' | 'in_progress' | 'completed' | 'archived';
export type GenerationPhase = 
  | 'analysis'
  | 'infrastructure'
  | 'code_generation'
  | 'validation'
  | 'packaging'
  | 'delivered';

export type GenerationStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface TechStack {
  frontend_web?: string[];
  frontend_mobile?: string[];
  backend?: string[];
  database?: string[];
  auth?: AuthProvider[];
  devops?: string[];
  ui_components?: string[];
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  prompt_text: string;
  status: ProjectStatus;
  tech_stack: TechStack;
  auth_provider: AuthProvider;
  ui_theme: string;
  github_repo_url?: string;
  deployment_url?: string;
  zip_download_url?: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export interface GenerationLog {
  timestamp: string;
  phase: GenerationPhase;
  message: string;
  details?: any;
}

export interface GenerationError {
  timestamp: string;
  phase: GenerationPhase;
  error: string;
  stack?: string;
  recoverable: boolean;
}

export interface GenerationArtifacts {
  files_generated?: number;
  zip_url?: string;
  github_commit?: string;
  deployment_id?: string;
  code_review_report?: any;
}

export interface Generation {
  id: string;
  project_id: string;
  phase: GenerationPhase;
  status: GenerationStatus;
  progress_percentage: number;
  logs: GenerationLog[];
  errors: GenerationError[];
  artifacts: GenerationArtifacts;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface GeneratedFile {
  id: string;
  generation_id: string;
  file_path: string;
  file_name: string;
  file_type: string;
  file_size?: number;
  content_hash?: string;
  content?: string;
  created_at: string;
}

// ============================================
// AGENT TYPES
// ============================================

export interface AgentContext {
  projectId: string;
  generationId: string;
  userId: string;
  prompt: string;
  techStack: TechStack;
  preferences: UserPreferences;
}

export interface AgentOutput {
  success: boolean;
  data?: any;
  errors?: GenerationError[];
  nextPhase?: GenerationPhase;
  metadata?: any;
}

export interface PromptAnalysisResult {
  intent: string;
  entities: Entity[];
  detectedStack: TechStack;
  complexity: 'simple' | 'medium' | 'complex' | 'enterprise';
  estimatedTimeMinutes: number;
  requiredAgents: string[];
  suggestions: string[];
}

export interface Entity {
  type: 'feature' | 'integration' | 'ui_component' | 'database_model' | 'api_endpoint';
  name: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

export interface ArchitectureDesign {
  diagram: string;
  components: ArchitecturalComponent[];
  dataFlow: DataFlow[];
  apiContracts: APIContract[];
  scalabilityNotes: string;
}

export interface ArchitecturalComponent {
  name: string;
  type: 'frontend' | 'backend' | 'database' | 'service' | 'infrastructure';
  technology: string;
  responsibilities: string[];
  dependencies: string[];
}

export interface DataFlow {
  from: string;
  to: string;
  dataType: string;
  frequency: 'realtime' | 'on_demand' | 'scheduled';
}

export interface APIContract {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  description: string;
  requestSchema?: any;
  responseSchema?: any;
  authRequired: boolean;
}

// ============================================
// UI/UX TYPES
// ============================================

export type UITheme = 'glassmorphism' | 'neomorphism' | 'minimal' | 'gradient';
export type ColorVariant = 'gold' | 'purple' | 'blue' | 'green' | 'red';

export interface DesignToken {
  id: string;
  theme_name: string;
  token_type: 'color' | 'spacing' | 'typography' | 'shadow' | 'animation';
  token_key: string;
  token_value: any;
  created_at: string;
}

export interface UIComponentConfig {
  name: string;
  variant?: string;
  props: Record<string, any>;
  styles?: Record<string, any>;
  animations?: AnimationConfig[];
}

export interface AnimationConfig {
  type: 'fade' | 'slide' | 'scale' | 'pulse' | 'bounce';
  duration?: number;
  delay?: number;
  easing?: string;
  trigger?: 'hover' | 'click' | 'scroll' | 'auto';
}

// ============================================
// INTEGRATION TYPES
// ============================================

export interface IntegrationConfig {
  id: string;
  user_id: string;
  provider: 'github' | 'vercel' | 'railway' | 'netlify' | 'stripe' | 'sendgrid' | 'resend';
  name: string;
  config: Record<string, any>;
  is_active: boolean;
  last_verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface DeploymentTarget {
  platform: 'vercel' | 'railway' | 'netlify' | 'docker';
  projectName: string;
  environment: 'production' | 'staging' | 'development';
  domain?: string;
  envVars: Record<string, string>;
}

// ============================================
// API REQUEST/RESPONSE TYPES
// ============================================

export interface CreateProjectRequest {
  name: string;
  description?: string;
  prompt: string;
  preferences?: {
    techStack?: TechStack;
    authProvider?: AuthProvider;
    uiTheme?: UITheme;
    colorVariant?: ColorVariant;
  };
}

export interface CreateProjectResponse {
  projectId: string;
  generationId: string;
  status: GenerationStatus;
  message: string;
}

export interface GenerationProgressResponse {
  generationId: string;
  phase: GenerationPhase;
  progress: number;
  logs: GenerationLog[];
  status: GenerationStatus;
  artifacts?: GenerationArtifacts;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    timestamp: string;
    requestId: string;
  };
}

// ============================================
// ANALYTICS & FEEDBACK TYPES
// ============================================

export interface ApiUsageRecord {
  id: string;
  user_id: string;
  endpoint: string;
  llm_provider?: 'openai' | 'anthropic' | 'google';
  tokens_used: number;
  cost_usd: number;
  response_time_ms: number;
  status: 'success' | 'error' | 'rate_limited';
  created_at: string;
}

export interface UserFeedback {
  id: string;
  user_id: string;
  generation_id: string;
  rating: number; // 1-5
  comment?: string;
  issues?: string[];
  suggestions?: string[];
  created_at: string;
}

export interface AnalyticsEvent {
  event_type: string;
  event_data: Record<string, any>;
  user_id?: string;
  session_id?: string;
  created_at: string;
}

// ============================================
// UTILITY TYPES
// ============================================

export type AsyncFunction<T = void> = () => Promise<T>;

export interface RetryConfig {
  maxAttempts: number;
  delayMs: number;
  backoffMultiplier: number;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface CodeQualityReport {
  lintErrors: number;
  typeErrors: number;
  testCoverage: number;
  securityIssues: SecurityIssue[];
  performanceMetrics: PerformanceMetric[];
  overallScore: number; // 0-100
}

export interface SecurityIssue {
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  location: string;
  description: string;
  recommendation: string;
}

export interface PerformanceMetric {
  metric: string;
  value: number;
  unit: string;
  benchmark: number;
  status: 'good' | 'warning' | 'critical';
}
