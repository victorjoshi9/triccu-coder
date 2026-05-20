-- TRICCU CODING - Supabase Database Schema
-- Autonomous AI Engineering Agent Database Structure

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS
-- ============================================

-- User roles for access control
CREATE TYPE user_role AS ENUM ('admin', 'user', 'guest');

-- Project status tracking
CREATE TYPE project_status AS ENUM ('draft', 'in_progress', 'completed', 'archived');

-- Generation phase tracking
CREATE TYPE generation_phase AS ENUM (
  'analysis',
  'infrastructure',
  'code_generation',
  'validation',
  'packaging',
  'delivered'
);

-- Auth provider types
CREATE TYPE auth_provider AS ENUM ('supabase', 'clerk', 'auth0', 'firebase');

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

-- Extended user profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role DEFAULT 'user',
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User subscriptions/tiers
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  tier TEXT NOT NULL DEFAULT 'free', -- free, pro, team, enterprise
  status TEXT NOT NULL DEFAULT 'active',
  prompts_remaining INTEGER DEFAULT 3,
  prompts_limit INTEGER DEFAULT 3,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- PROJECTS & GENERATIONS
-- ============================================

-- Main projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  prompt_text TEXT NOT NULL,
  status project_status DEFAULT 'draft',
  tech_stack JSONB DEFAULT '{}',
  auth_provider auth_provider DEFAULT 'supabase',
  ui_theme TEXT DEFAULT 'glassmorphism',
  github_repo_url TEXT,
  deployment_url TEXT,
  zip_download_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  deleted_at TIMESTAMP WITH TIME ZONE
);

-- Generation sessions
CREATE TABLE generations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  phase generation_phase NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, running, completed, failed
  progress_percentage INTEGER DEFAULT 0,
  logs JSONB DEFAULT '[]',
  errors JSONB DEFAULT '[]',
  artifacts JSONB DEFAULT '{}',
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Generated files tracking
CREATE TABLE generated_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  generation_id UUID REFERENCES generations(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER,
  content_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- COMPONENTS & TEMPLATES
-- ============================================

-- Reusable component library
CREATE TABLE components (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL, -- ui, auth, api, database, etc.
  description TEXT,
  code_template TEXT NOT NULL,
  config_schema JSONB,
  dependencies TEXT[],
  tags TEXT[],
  is_premium BOOLEAN DEFAULT false,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Design tokens and themes
CREATE TABLE design_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  theme_name TEXT NOT NULL,
  token_type TEXT NOT NULL, -- color, spacing, typography, shadow, etc.
  token_key TEXT NOT NULL,
  token_value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INTEGRATIONS & API KEYS
-- ============================================

-- User integration configurations
CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL, -- github, vercel, railway, stripe, etc.
  name TEXT NOT NULL,
  config JSONB NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- API usage tracking
CREATE TABLE api_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL,
  llm_provider TEXT, -- openai, anthropic, gemini
  tokens_used INTEGER DEFAULT 0,
  cost_usd DECIMAL(10, 6) DEFAULT 0,
  response_time_ms INTEGER,
  status TEXT NOT NULL, -- success, error, rate_limited
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- ANALYTICS & FEEDBACK
-- ============================================

-- User feedback on generations
CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  generation_id UUID REFERENCES generations(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  issues TEXT[],
  suggestions TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- System analytics
CREATE TABLE analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  event_data JSONB NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_profiles_user_id ON profiles(id);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_generations_project_id ON generations(project_id);
CREATE INDEX idx_generations_status ON generations(status);
CREATE INDEX idx_generated_files_generation_id ON generated_files(generation_id);
CREATE INDEX idx_components_category ON components(category);
CREATE INDEX idx_integrations_user_id ON integrations(user_id);
CREATE INDEX idx_api_usage_user_id ON api_usage(user_id);
CREATE INDEX idx_api_usage_created_at ON api_usage(created_at);
CREATE INDEX idx_feedback_user_id ON feedback(user_id);
CREATE INDEX idx_analytics_event_type ON analytics(event_type);
CREATE INDEX idx_analytics_created_at ON analytics(created_at);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE generated_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE components ENABLE ROW LEVEL SECURITY;
ALTER TABLE design_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Subscriptions policies
CREATE POLICY "Users can view own subscription"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Projects policies
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);

-- Generations policies
CREATE POLICY "Users can view own generations"
  ON generations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = generations.project_id
      AND projects.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create generations"
  ON generations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = generations.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- Generated files policies
CREATE POLICY "Users can view own generated files"
  ON generated_files FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM generations
      JOIN projects ON projects.id = generations.project_id
      WHERE generations.id = generated_files.generation_id
      AND projects.user_id = auth.uid()
    )
  );

-- Integrations policies
CREATE POLICY "Users can manage own integrations"
  ON integrations FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- API usage policies
CREATE POLICY "Users can view own api usage"
  ON api_usage FOR SELECT
  USING (auth.uid() = user_id);

-- Feedback policies
CREATE POLICY "Users can create feedback"
  ON feedback FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own feedback"
  ON feedback FOR SELECT
  USING (auth.uid() = user_id);

-- Components & Design Tokens (public read, admin write)
CREATE POLICY "Anyone can view components"
  ON components FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage components"
  ON components FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

CREATE POLICY "Anyone can view design tokens"
  ON design_tokens FOR SELECT
  TO authenticated
  USING (true);

-- Analytics (admin only)
CREATE POLICY "Admins can view analytics"
  ON analytics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables with updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_components_updated_at
  BEFORE UPDATE ON components
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_integrations_updated_at
  BEFORE UPDATE ON integrations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  
  INSERT INTO subscriptions (user_id, tier, prompts_remaining, prompts_limit)
  VALUES (NEW.id, 'free', 3, 3);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- Decrement prompts remaining on generation creation
CREATE OR REPLACE FUNCTION decrement_prompts_remaining()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE subscriptions
  SET prompts_remaining = prompts_remaining - 1,
      updated_at = NOW()
  WHERE user_id = (
    SELECT user_id FROM projects WHERE id = NEW.project_id
  )
  AND prompts_remaining > 0;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_generation_created
  AFTER INSERT ON generations
  FOR EACH ROW
  WHEN (NEW.phase = 'analysis')
  EXECUTE FUNCTION decrement_prompts_remaining();

-- ============================================
-- SEED DATA
-- ============================================

-- Default design tokens for glassmorphism theme
INSERT INTO design_tokens (theme_name, token_type, token_key, token_value) VALUES
('glassmorphism', 'color', 'primary', '{"light": "#6366f1", "dark": "#818cf8"}'),
('glassmorphism', 'color', 'secondary', '{"light": "#8b5cf6", "dark": "#a78bfa"}'),
('glassmorphism', 'color', 'accent', '{"light": "#f59e0b", "dark": "#fbbf24"}'),
('glassmorphism', 'color', 'background', '{"light": "#f8fafc", "dark": "#0f172a"}'),
('glassmorphism', 'color', 'surface', '{"light": "rgba(255, 255, 255, 0.7)", "dark": "rgba(30, 41, 59, 0.7)"}'),
('glassmorphism', 'spacing', 'scale', '{"xs": "0.25rem", "sm": "0.5rem", "md": "1rem", "lg": "1.5rem", "xl": "2rem"}'),
('glassmorphism', 'typography', 'fontFamily', '{"sans": "Inter, sans-serif", "mono": "Fira Code, monospace"}'),
('glassmorphism', 'shadow', 'glass', '{"light": "0 8px 32px rgba(0, 0, 0, 0.1)", "dark": "0 8px 32px rgba(0, 0, 0, 0.3)"}');

-- Default components
INSERT INTO components (name, category, description, code_template, config_schema, dependencies, tags) VALUES
('GlassCard', 'ui', 'Premium glassmorphism card component', 
 '<template>...</template>', 
 '{"props": {"title": "string", "gradient": "boolean"}}', 
 ARRAY['framer-motion'], 
 ARRAY['ui', 'glass', 'card']),
('AuthProvider', 'auth', 'Unified authentication wrapper', 
 'export const AuthProvider = ...', 
 '{"providers": ["supabase", "clerk", "auth0"]}', 
 ARRAY['@supabase/supabase-js'], 
 ARRAY['auth', 'security']),
('GradientButton', 'ui', 'Animated gradient button with hover effects',
 '<button class="gradient-btn">...</button>',
 '{"props": {"variant": "gold|purple|blue"}}',
 ARRAY['framer-motion'],
 ARRAY['ui', 'button', 'gradient']);
