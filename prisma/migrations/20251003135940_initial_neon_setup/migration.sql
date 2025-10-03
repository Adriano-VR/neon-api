-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "vector";

-- CreateEnum
CREATE TYPE "public"."FrameworkAgent" AS ENUM ('VOLTAGENT', 'AGNO');

-- CreateEnum
CREATE TYPE "public"."ThreadType" AS ENUM ('CONVERSATION', 'TICKET', 'TASK', 'SHIPMENT', 'GENERIC', 'ORDER');

-- CreateEnum
CREATE TYPE "public"."AppType" AS ENUM ('MODEL_PROVIDER', 'AGENT', 'MESSENGER', 'SOCIAL', 'MEDIA_TOOL', 'BANK', 'CEX', 'DEX', 'FINTECH', 'HARDWALLET', 'COLDWALLET', 'AUTOMATION', 'ERP', 'CRM', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'EDITOR', 'VIEWER', 'SUPPORT', 'SELF_MAKER');

-- CreateEnum
CREATE TYPE "public"."WorkspaceRole" AS ENUM ('ADMIN', 'EDITOR', 'VIEWER');

-- CreateEnum
CREATE TYPE "public"."Sector" AS ENUM ('INDUSTRY', 'SERVICE', 'COMMERCE', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."Status" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'ACTIVE', 'INACTIVE', 'BLOCKED', 'SUSPENDED', 'DRAFT', 'FAILED', 'RUNNING');

-- CreateEnum
CREATE TYPE "public"."SessionStatus" AS ENUM ('CONNECTING', 'CONNECTED', 'DISCONNECTED', 'QR_READY', 'PAIRING', 'STARTING', 'STARTED', 'STOPPING', 'STOPPED', 'ERROR', 'SCAN_QR_CODE', 'WORKING', 'FAILED');

-- CreateEnum
CREATE TYPE "public"."ProjectType" AS ENUM ('PROJECT', 'ACTION_PLAN');

-- CreateEnum
CREATE TYPE "public"."ProgressStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'NOT_STARTED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "public"."PermissionStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED', 'REMOVED');

-- CreateEnum
CREATE TYPE "public"."InviteStatus" AS ENUM ('PENDING', 'ACCEPTED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "public"."CommunityMemberStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'BLOCKED', 'PENDING');

-- CreateEnum
CREATE TYPE "public"."ContentType" AS ENUM ('ARTICLE', 'VIDEO', 'PODCAST', 'BOOK', 'COURSE', 'WEBINAR', 'WORKSHOP', 'TOOL', 'TEMPLATE', 'CHECKLIST', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."ContentCategory" AS ENUM ('PRODUCTIVITY', 'HEALTH', 'FINANCE', 'RELATIONSHIPS', 'CAREER', 'PERSONAL_DEVELOPMENT', 'CREATIVITY', 'SPIRITUALITY', 'TECHNOLOGY', 'LIFESTYLE', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."CredentialType" AS ENUM ('DEFAULT', 'MCP', 'APP');

-- CreateEnum
CREATE TYPE "public"."CredentialStatus" AS ENUM ('PENDING', 'ACTIVE', 'INACTIVE', 'ERROR', 'CONNECTING');

-- CreateEnum
CREATE TYPE "public"."DialogEntity" AS ENUM ('USER', 'CONTACT', 'AGENT');

-- CreateEnum
CREATE TYPE "public"."DialogApp" AS ENUM ('WEB_CHAT', 'WHATSAPP_WEB', 'WHATSAPP_API', 'INSTAGRAM', 'TELEGRAM', 'AGENT');

-- CreateEnum
CREATE TYPE "public"."DialogContentType" AS ENUM ('TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'FILE');

-- CreateEnum
CREATE TYPE "public"."WebhookStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'RETRYING');

-- CreateEnum
CREATE TYPE "public"."PricingType" AS ENUM ('FREE', 'ONE_TIME', 'SUBSCRIPTION', 'USAGE_BASED');

-- CreateEnum
CREATE TYPE "public"."MarketplaceStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "public"."ChannelType" AS ENUM ('WHATSAPP', 'EMAIL', 'INSTAGRAM', 'TELEGRAM', 'SMS', 'LINKEDIN', 'FACEBOOK', 'TWITTER');

-- CreateEnum
CREATE TYPE "public"."ThreadEntity" AS ENUM ('USER', 'CONTACT', 'AGENT');

-- CreateEnum
CREATE TYPE "public"."BillingInterval" AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY');

-- CreateEnum
CREATE TYPE "public"."SubscriptionStatus" AS ENUM ('ACTIVE', 'CANCELED', 'PAST_DUE', 'UNPAID', 'TRIALING', 'INCOMPLETE', 'INCOMPLETE_EXPIRED', 'PAUSED');

-- CreateEnum
CREATE TYPE "public"."InvoiceStatus" AS ENUM ('DRAFT', 'OPEN', 'PAID', 'VOID', 'UNCOLLECTIBLE');

-- CreateEnum
CREATE TYPE "public"."PaymentStatus" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED', 'CANCELED', 'REQUIRES_PAYMENT_METHOD', 'REQUIRES_CONFIRMATION', 'REQUIRES_ACTION', 'PROCESSING');

-- CreateEnum
CREATE TYPE "public"."AccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'CLOSED', 'PENDING');

-- CreateEnum
CREATE TYPE "public"."TransactionType" AS ENUM ('CHARGE', 'REFUND', 'CREDIT', 'DEBIT', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "public"."ProductType" AS ENUM ('AGENT', 'SQUAD', 'TEMPLATE');

-- CreateEnum
CREATE TYPE "public"."OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "public"."MarketplaceTransactionType" AS ENUM ('SALE', 'COMMISSION', 'REFUND', 'PAYOUT');

-- CreateEnum
CREATE TYPE "public"."PayoutStatus" AS ENUM ('PENDING', 'PROCESSING', 'PAID', 'FAILED', 'CANCELED');

-- CreateEnum
CREATE TYPE "public"."BillingStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'OVERDUE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "public"."AlertType" AS ENUM ('PAYMENT_FAILED', 'PAYMENT_DUE', 'SUBSCRIPTION_EXPIRING', 'TRIAL_ENDING', 'SUSPENSION_WARNING', 'SERVICE_SUSPENDED');

-- CreateEnum
CREATE TYPE "public"."AlertSeverity" AS ENUM ('INFO', 'WARNING', 'ERROR', 'CRITICAL');

-- CreateEnum
CREATE TYPE "public"."BillingScheme" AS ENUM ('PER_UNIT', 'TIERED');

-- CreateEnum
CREATE TYPE "public"."TiersMode" AS ENUM ('GRADUATED', 'VOLUME');

-- CreateEnum
CREATE TYPE "public"."PriceType" AS ENUM ('ONE_TIME', 'RECURRING');

-- CreateEnum
CREATE TYPE "public"."TaxBehavior" AS ENUM ('EXCLUSIVE', 'INCLUSIVE', 'UNSPECIFIED');

-- CreateEnum
CREATE TYPE "public"."ToolsType" AS ENUM ('SEARCH', 'SOCIAL', 'WEBSCRAPER', 'DATA', 'LOCAL', 'MODELS', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."TaskStatus" AS ENUM ('DRAFT', 'ACTIVE', 'SUSPENDED', 'FAILED', 'PAUSED', 'COMPLETED', 'CANCELLED', 'IN_PROGRESS', 'PENDING');

-- CreateEnum
CREATE TYPE "public"."ExecutionStatus" AS ENUM ('ENQUEUED', 'PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED', 'TIMEOUT');

-- CreateEnum
CREATE TYPE "public"."Visibility" AS ENUM ('PRIVATE', 'PUBLIC');

-- CreateEnum
CREATE TYPE "public"."TaskThreadType" AS ENUM ('SINGLE', 'PER_EXECUTION', 'MULTIPLE');

-- CreateEnum
CREATE TYPE "public"."LimitStatus" AS ENUM ('ACTIVE', 'WARNING', 'EXCEEDED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "public"."McpServerStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'CONNECTING', 'ERROR', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "public"."McpConnectionType" AS ENUM ('WEBSOCKET', 'HTTP', 'GRPC', 'TCP', 'UDP');

-- CreateEnum
CREATE TYPE "public"."McpConnectionStatus" AS ENUM ('PENDING', 'CONNECTED', 'DISCONNECTED', 'ERROR', 'RECONNECTING');

-- CreateEnum
CREATE TYPE "public"."McpLogLevel" AS ENUM ('DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL');

-- CreateEnum
CREATE TYPE "public"."MessageRole" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM');

-- CreateTable
CREATE TABLE "public"."storage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workspaceId" TEXT NOT NULL,

    CONSTRAINT "storage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."vector_file" (
    "id" VARCHAR(255) NOT NULL,
    "name" VARCHAR(255),
    "meta_data" JSONB,
    "filters" JSONB,
    "content" TEXT,
    "embedding" vector,
    "usage" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "content_hash" VARCHAR(255),
    "url" TEXT,
    "path" TEXT,
    "size" INTEGER,
    "storageId" TEXT,

    CONSTRAINT "vector_file_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."file" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "path" TEXT,
    "url" TEXT,
    "size" INTEGER NOT NULL,
    "storageId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "meta_data" JSONB,

    CONSTRAINT "file_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."file_chunk" (
    "id" TEXT NOT NULL,
    "fileId" TEXT,
    "vectorFileId" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "file_chunk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."vector_embedding" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vector_embedding_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."workspaces" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "slug" TEXT NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by_id" TEXT,

    CONSTRAINT "workspaces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."tag" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT DEFAULT '#64748b',
    "workspace_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."prompt" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "contentJson" JSONB,
    "category" TEXT,
    "workspace_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "project_id" TEXT NOT NULL,

    CONSTRAINT "prompt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."workspace_member" (
    "id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "role" "public"."WorkspaceRole" NOT NULL DEFAULT 'VIEWER',
    "status" "public"."PermissionStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "workspace_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."workspace_invite" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "role" "public"."WorkspaceRole" NOT NULL DEFAULT 'VIEWER',
    "status" "public"."InviteStatus" NOT NULL DEFAULT 'PENDING',
    "token" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "message" TEXT,
    "invited_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workspace_invite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."credential" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "workspace_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "appId" TEXT,
    "type" "public"."CredentialType" NOT NULL,
    "slug" TEXT NOT NULL,
    "settings" JSONB DEFAULT '{}',
    "status" "public"."CredentialStatus" NOT NULL DEFAULT 'PENDING',
    "agent_id" TEXT,
    "mcp_server_id" TEXT,
    "tools" JSONB DEFAULT '[]',

    CONSTRAINT "credential_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."api_keys" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "entity" TEXT,
    "permissions" JSONB,
    "publicKey" TEXT,
    "secretKey" TEXT,
    "workspace_id" TEXT NOT NULL,

    CONSTRAINT "api_keys_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."webhook" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "events" TEXT[],
    "secret" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "retries" INTEGER NOT NULL DEFAULT 0,
    "maxRetries" INTEGER NOT NULL DEFAULT 3,
    "lastError" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "profileId" TEXT NOT NULL,

    CONSTRAINT "webhook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."webhook_delivery" (
    "id" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "public"."WebhookStatus" NOT NULL DEFAULT 'PENDING',
    "response" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextRetry" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "webhookId" TEXT NOT NULL,

    CONSTRAINT "webhook_delivery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."profile" (
    "id" TEXT NOT NULL,
    "role" "public"."Role" NOT NULL DEFAULT 'VIEWER',
    "name" TEXT NOT NULL,
    "profile_picture" TEXT,
    "completed_onboarding" BOOLEAN NOT NULL DEFAULT false,
    "display_name" TEXT,
    "email" TEXT NOT NULL,
    "gender" TEXT,
    "birth_date" TIMESTAMP(3),
    "cpf" TEXT,
    "whatsapp" TEXT,
    "bio" TEXT,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "email_confirmed" BOOLEAN NOT NULL DEFAULT false,
    "settings" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "username" TEXT NOT NULL,
    "workspace_selected_id" TEXT,

    CONSTRAINT "profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."agent" (
    "id" TEXT NOT NULL,
    "framework" "public"."FrameworkAgent" NOT NULL DEFAULT 'VOLTAGENT',
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "workspace_id" TEXT,
    "model_id" TEXT,
    "project_id" TEXT,
    "is_template" BOOLEAN NOT NULL DEFAULT false,
    "status" "public"."Status" NOT NULL DEFAULT 'PENDING',
    "category" TEXT,
    "created_by_id" TEXT,
    "widget" JSONB DEFAULT '{}',
    "demo_url" TEXT,
    "documentation" TEXT,
    "downloads" INTEGER NOT NULL DEFAULT 0,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "marketplaceStatus" "public"."MarketplaceStatus" NOT NULL DEFAULT 'DRAFT',
    "rating" DOUBLE PRECISION DEFAULT 0,
    "thumbnail" TEXT,
    "total_ratings" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "squad_id" TEXT,
    "add_context" BOOLEAN NOT NULL DEFAULT false,
    "add_history_to_messages" BOOLEAN NOT NULL DEFAULT false,
    "add_references" BOOLEAN NOT NULL DEFAULT false,
    "add_transfer_instructions" BOOLEAN NOT NULL DEFAULT true,
    "agent_data" JSONB DEFAULT '{}',
    "agent_id" TEXT,
    "supervisor_agent_id" TEXT,
    "context" JSONB DEFAULT '{}',
    "mcp_servers" JSONB DEFAULT '{}',
    "debug_mode" BOOLEAN NOT NULL DEFAULT false,
    "delay_between_retries" INTEGER NOT NULL DEFAULT 1,
    "enable_agentic_knowledge_filters" BOOLEAN NOT NULL DEFAULT false,
    "events_to_skip" JSONB DEFAULT '[]',
    "exponential_backoff" BOOLEAN NOT NULL DEFAULT false,
    "extra_data" JSONB DEFAULT '{}',
    "integration" JSONB DEFAULT '{}',
    "introduction" TEXT,
    "knowledge" JSONB DEFAULT '{}',
    "knowledge_filters" JSONB DEFAULT '{}',
    "memory" JSONB DEFAULT '{}',
    "monitoring" BOOLEAN NOT NULL DEFAULT false,
    "num_history_runs" INTEGER NOT NULL DEFAULT 3,
    "num_history_sessions" INTEGER NOT NULL DEFAULT 2,
    "parse_response" BOOLEAN NOT NULL DEFAULT true,
    "parser_model" JSONB DEFAULT '{}',
    "parser_model_prompt" TEXT,
    "read_chat_history" BOOLEAN NOT NULL DEFAULT false,
    "read_tool_call_history" BOOLEAN NOT NULL DEFAULT false,
    "reasoning" BOOLEAN NOT NULL DEFAULT false,
    "reasoning_agent" JSONB DEFAULT '{}',
    "reasoning_max_steps" INTEGER NOT NULL DEFAULT 10,
    "reasoning_min_steps" INTEGER NOT NULL DEFAULT 1,
    "reasoning_model" JSONB DEFAULT '{}',
    "references_format" TEXT NOT NULL DEFAULT 'json',
    "resolve_context" BOOLEAN NOT NULL DEFAULT true,
    "respond_directly" BOOLEAN NOT NULL DEFAULT false,
    "response_model" JSONB DEFAULT '{}',
    "retries" INTEGER NOT NULL DEFAULT 3,
    "retriever" JSONB DEFAULT '{}',
    "role" TEXT,
    "save_response_to_file" TEXT,
    "search_knowledge" BOOLEAN NOT NULL DEFAULT true,
    "search_previous_sessions_history" BOOLEAN NOT NULL DEFAULT false,
    "show_tool_calls" BOOLEAN NOT NULL DEFAULT false,
    "storage" JSONB DEFAULT '{}',
    "store_events" BOOLEAN NOT NULL DEFAULT false,
    "stream" BOOLEAN,
    "stream_intermediate_steps" BOOLEAN NOT NULL DEFAULT false,
    "team" JSONB DEFAULT '[]',
    "team_data" JSONB DEFAULT '{}',
    "team_response_separator" TEXT NOT NULL DEFAULT '
',
    "telemetry" BOOLEAN NOT NULL DEFAULT true,
    "tool_call_limit" INTEGER,
    "tool_choice" JSONB DEFAULT '{}',
    "update_knowledge" BOOLEAN NOT NULL DEFAULT false,
    "use_json_mode" BOOLEAN NOT NULL DEFAULT false,
    "user_data" JSONB DEFAULT '{}',
    "user_id" TEXT,
    "workflow" TEXT,
    "vector_store_id" TEXT,
    "tools_config" JSONB DEFAULT '{}',
    "enable_agno_tools" BOOLEAN NOT NULL DEFAULT false,
    "custom_tools" JSONB DEFAULT '[]',
    "mcp_connections" JSONB DEFAULT '[]',
    "deleted_at" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."squad" (
    "id" TEXT NOT NULL,
    "framework" "public"."FrameworkAgent" NOT NULL DEFAULT 'VOLTAGENT',
    "name" TEXT NOT NULL,
    "slug" TEXT,
    "instructions" TEXT,
    "description" TEXT,
    "workspace_id" TEXT NOT NULL,
    "model_id" TEXT,
    "project_id" TEXT,
    "is_template" BOOLEAN NOT NULL DEFAULT false,
    "status" "public"."Status" NOT NULL DEFAULT 'ACTIVE',
    "category" TEXT,
    "created_by_id" TEXT,
    "demo_url" TEXT,
    "documentation" TEXT,
    "downloads" INTEGER NOT NULL DEFAULT 0,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "marketplaceStatus" "public"."MarketplaceStatus" NOT NULL DEFAULT 'DRAFT',
    "rating" DOUBLE PRECISION DEFAULT 0,
    "thumbnail" TEXT,
    "total_ratings" INTEGER NOT NULL DEFAULT 0,
    "views" INTEGER NOT NULL DEFAULT 0,
    "add_context" BOOLEAN NOT NULL DEFAULT false,
    "add_history_to_messages" BOOLEAN NOT NULL DEFAULT false,
    "add_references" BOOLEAN NOT NULL DEFAULT false,
    "add_transfer_instructions" BOOLEAN NOT NULL DEFAULT true,
    "agent_data" JSONB DEFAULT '{}',
    "agent_id" TEXT,
    "context" JSONB DEFAULT '{}',
    "mcp_servers" JSONB DEFAULT '{}',
    "debug_mode" BOOLEAN NOT NULL DEFAULT false,
    "delay_between_retries" INTEGER NOT NULL DEFAULT 1,
    "enable_agentic_knowledge_filters" BOOLEAN NOT NULL DEFAULT false,
    "events_to_skip" JSONB DEFAULT '[]',
    "exponential_backoff" BOOLEAN NOT NULL DEFAULT false,
    "extra_data" JSONB DEFAULT '{}',
    "integration" JSONB DEFAULT '{}',
    "introduction" TEXT,
    "knowledge" JSONB DEFAULT '{}',
    "knowledge_filters" JSONB DEFAULT '{}',
    "memory" JSONB DEFAULT '{}',
    "monitoring" BOOLEAN NOT NULL DEFAULT false,
    "num_history_runs" INTEGER NOT NULL DEFAULT 3,
    "num_history_sessions" INTEGER NOT NULL DEFAULT 2,
    "parse_response" BOOLEAN NOT NULL DEFAULT true,
    "parser_model" JSONB DEFAULT '{}',
    "parser_model_prompt" TEXT,
    "read_chat_history" BOOLEAN NOT NULL DEFAULT false,
    "read_tool_call_history" BOOLEAN NOT NULL DEFAULT false,
    "reasoning" BOOLEAN NOT NULL DEFAULT false,
    "reasoning_agent" JSONB DEFAULT '{}',
    "reasoning_max_steps" INTEGER NOT NULL DEFAULT 10,
    "reasoning_min_steps" INTEGER NOT NULL DEFAULT 1,
    "reasoning_model_id" TEXT,
    "references_format" TEXT NOT NULL DEFAULT 'json',
    "resolve_context" BOOLEAN NOT NULL DEFAULT true,
    "respond_directly" BOOLEAN NOT NULL DEFAULT false,
    "response_model" JSONB DEFAULT '{}',
    "retries" INTEGER NOT NULL DEFAULT 3,
    "retriever" JSONB DEFAULT '{}',
    "role" TEXT,
    "save_response_to_file" TEXT,
    "search_knowledge" BOOLEAN NOT NULL DEFAULT true,
    "search_previous_sessions_history" BOOLEAN NOT NULL DEFAULT false,
    "show_tool_calls" BOOLEAN NOT NULL DEFAULT true,
    "storage" JSONB DEFAULT '{}',
    "store_events" BOOLEAN NOT NULL DEFAULT false,
    "stream" BOOLEAN,
    "stream_intermediate_steps" BOOLEAN NOT NULL DEFAULT false,
    "team" JSONB DEFAULT '[]',
    "team_data" JSONB DEFAULT '{}',
    "team_response_separator" TEXT NOT NULL DEFAULT '
',
    "telemetry" BOOLEAN NOT NULL DEFAULT true,
    "tool_call_limit" INTEGER,
    "tool_choice" JSONB DEFAULT '{}',
    "update_knowledge" BOOLEAN NOT NULL DEFAULT false,
    "use_json_mode" BOOLEAN NOT NULL DEFAULT false,
    "user_data" JSONB DEFAULT '{}',
    "user_id" TEXT,
    "workflow" TEXT,
    "workflow_id" TEXT,
    "vector_store_id" TEXT,
    "tools_config" JSONB DEFAULT '{}',
    "enable_agno_tools" BOOLEAN NOT NULL DEFAULT false,
    "custom_tools" JSONB DEFAULT '[]',
    "mcp_connections" JSONB DEFAULT '[]',
    "add_datetime_to_instructions" BOOLEAN NOT NULL DEFAULT false,
    "add_location_to_instructions" BOOLEAN NOT NULL DEFAULT false,
    "add_member_tools_to_system_message" BOOLEAN NOT NULL DEFAULT true,
    "add_memory_references" BOOLEAN,
    "add_session_summary_references" BOOLEAN,
    "add_state_in_messages" BOOLEAN NOT NULL DEFAULT false,
    "additional_context" TEXT,
    "app_id" TEXT,
    "enable_agentic_context" BOOLEAN NOT NULL DEFAULT false,
    "enable_agentic_memory" BOOLEAN NOT NULL DEFAULT false,
    "enable_session_summaries" BOOLEAN NOT NULL DEFAULT false,
    "enable_user_memories" BOOLEAN NOT NULL DEFAULT false,
    "expected_output" TEXT,
    "get_member_information_tool" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "markdown" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB DEFAULT '{}',
    "mode" TEXT NOT NULL DEFAULT 'coordinate',
    "parent_team_id" TEXT,
    "read_team_history" BOOLEAN NOT NULL DEFAULT false,
    "session_id" TEXT,
    "session_name" TEXT,
    "session_state" JSONB DEFAULT '{}',
    "share_member_interactions" BOOLEAN NOT NULL DEFAULT false,
    "show_members_responses" BOOLEAN NOT NULL DEFAULT false,
    "stream_member_events" BOOLEAN NOT NULL DEFAULT true,
    "success_criteria" TEXT,
    "team_id" TEXT,
    "team_session_id" TEXT,
    "team_session_state" JSONB DEFAULT '{}',
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "squad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."tool" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "type" "public"."ToolsType",
    "config" JSONB NOT NULL DEFAULT '{}',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "agent_id" TEXT,
    "app_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "input_schema" JSONB,
    "output_schema" JSONB,
    "parameters" JSONB DEFAULT '{}',

    CONSTRAINT "tool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."agent_mcp_connections" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "mcp_server_id" TEXT NOT NULL,
    "connection_type" TEXT NOT NULL DEFAULT 'tools',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_mcp_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."agent_custom_tools" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "function_name" TEXT NOT NULL,
    "parameters" JSONB NOT NULL DEFAULT '{}',
    "code" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_custom_tools_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."thread" (
    "id" TEXT NOT NULL,
    "title" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "status" "public"."Status" NOT NULL DEFAULT 'ACTIVE',
    "type" "public"."ThreadType" NOT NULL DEFAULT 'CONVERSATION',
    "responsable" JSONB,
    "context" JSONB,
    "is_favorite" BOOLEAN NOT NULL DEFAULT false,
    "is_archived" BOOLEAN NOT NULL DEFAULT false,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "is_muted" BOOLEAN NOT NULL DEFAULT false,
    "is_pinned" BOOLEAN NOT NULL DEFAULT false,
    "project_stage_id" TEXT,
    "metadata" JSONB DEFAULT '{}',
    "internal_id" TEXT,
    "red_flag" BOOLEAN NOT NULL DEFAULT false,
    "duration" INTEGER,
    "end_time" TIMESTAMP(3),
    "flow_id" TEXT,
    "start_time" TIMESTAMP(3),
    "task_execution_id" TEXT,
    "bugged" BOOLEAN NOT NULL DEFAULT false,
    "bugged_at" TIMESTAMP(3),
    "bugged_description" TEXT,
    "nps_comment" TEXT,
    "nps_created_at" TIMESTAMP(3),
    "nps_rating" INTEGER,

    CONSTRAINT "thread_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."thread_member" (
    "id" TEXT NOT NULL,
    "entity" "public"."ThreadEntity" NOT NULL,
    "entity_id" TEXT NOT NULL,
    "status" "public"."Status" NOT NULL DEFAULT 'ACTIVE',
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by_id" TEXT,
    "thread_id" TEXT NOT NULL,

    CONSTRAINT "thread_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."dialog" (
    "id" TEXT NOT NULL,
    "thread_id" TEXT,
    "session_id" TEXT,
    "sender" JSONB,
    "destination" JSONB,
    "content" JSONB DEFAULT '{}',
    "metadata" JSONB DEFAULT '{}',
    "timestamp" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dialog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."product" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "stripe_product_id" TEXT,
    "images" JSONB NOT NULL DEFAULT '[]',
    "marketingFeatures" JSONB NOT NULL DEFAULT '[]',
    "packageDimensions" JSONB DEFAULT '{}',
    "shippable" BOOLEAN,
    "statement_descriptor" TEXT,
    "unit_label" TEXT,
    "url" TEXT,
    "tax_code" TEXT,
    "limits" JSONB NOT NULL DEFAULT '{}',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."price" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "stripe_price_id" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "unit_amount" INTEGER NOT NULL,
    "unit_amount_decimal" TEXT NOT NULL,
    "billing_scheme" "public"."BillingScheme" NOT NULL DEFAULT 'PER_UNIT',
    "custom_unit_amount" JSONB,
    "lookup_key" TEXT,
    "nickname" TEXT,
    "recurring" JSONB,
    "tiers_mode" "public"."TiersMode",
    "transform_quantity" JSONB,
    "type" "public"."PriceType" NOT NULL DEFAULT 'ONE_TIME',
    "tax_behavior" "public"."TaxBehavior" NOT NULL DEFAULT 'UNSPECIFIED',
    "transfer_lookup_key" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "price_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."billing_subscription" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "price_id" TEXT NOT NULL,
    "stripe_subscription_id" TEXT,
    "stripe_customer_id" TEXT,
    "status" "public"."SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "current_period_start" TIMESTAMP(3) NOT NULL,
    "current_period_end" TIMESTAMP(3) NOT NULL,
    "cancel_at_period_end" BOOLEAN NOT NULL DEFAULT false,
    "canceled_at" TIMESTAMP(3),
    "trial_start" TIMESTAMP(3),
    "trial_end" TIMESTAMP(3),
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."billing_invoice" (
    "id" TEXT NOT NULL,
    "subscription_id" TEXT NOT NULL,
    "stripe_invoice_id" TEXT,
    "amount_due" INTEGER NOT NULL,
    "amount_paid" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "public"."InvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "billing_reason" TEXT,
    "invoice_pdf" TEXT,
    "hosted_invoice_url" TEXT,
    "payment_intent" TEXT,
    "paymentStatus" "public"."PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "due_date" TIMESTAMP(3),
    "paid_at" TIMESTAMP(3),
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."service_status" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "subscriptionStatus" "public"."SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "billingStatus" "public"."BillingStatus" NOT NULL DEFAULT 'ACTIVE',
    "is_suspended" BOOLEAN NOT NULL DEFAULT false,
    "suspended_at" TIMESTAMP(3),
    "suspended_reason" TEXT,
    "last_payment_date" TIMESTAMP(3),
    "next_payment_date" TIMESTAMP(3),
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_status_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."billing_addon" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "interval" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_addon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."billing_subscription_addon" (
    "id" TEXT NOT NULL,
    "subscription_id" TEXT NOT NULL,
    "addon_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "stripe_price_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_subscription_addon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."billing_account" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "subscription_id" TEXT,
    "default_payment" TEXT,
    "status" "public"."AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."billing_transaction" (
    "id" TEXT NOT NULL,
    "invoice_id" TEXT NOT NULL,
    "type" "public"."TransactionType" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "public"."PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."billing_alert" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "service_status_id" TEXT,
    "title" TEXT,
    "type" "public"."AlertType" NOT NULL,
    "severity" "public"."AlertSeverity" NOT NULL DEFAULT 'INFO',
    "message" TEXT NOT NULL,
    "is_resolved" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "billing_alert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."stripe_customer" (
    "id" TEXT NOT NULL,
    "stripe_customer_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "address" JSONB DEFAULT '{}',
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stripe_customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."stripe_subscription" (
    "id" TEXT NOT NULL,
    "stripe_subscription_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "plan_id" TEXT NOT NULL,
    "plan_name" TEXT NOT NULL,
    "price_id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "interval" TEXT NOT NULL,
    "current_period_start" TIMESTAMP(3) NOT NULL,
    "current_period_end" TIMESTAMP(3) NOT NULL,
    "cancel_at_period_end" BOOLEAN NOT NULL DEFAULT false,
    "canceled_at" TIMESTAMP(3),
    "trial_start" TIMESTAMP(3),
    "trial_end" TIMESTAMP(3),
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stripe_subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."stripe_invoices" (
    "id" TEXT NOT NULL,
    "stripe_invoice_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "subscription_id" TEXT,
    "amount_due" INTEGER NOT NULL,
    "amount_paid" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "status" TEXT NOT NULL,
    "billing_reason" TEXT,
    "invoice_pdf" TEXT,
    "hosted_invoice_url" TEXT,
    "payment_intent" TEXT,
    "payment_status" TEXT NOT NULL,
    "due_date" TIMESTAMP(3),
    "paid_at" TIMESTAMP(3),
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stripe_invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."stripe_payment_method" (
    "id" TEXT NOT NULL,
    "stripe_payment_method_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "card_brand" TEXT,
    "card_last4" TEXT,
    "card_exp_month" INTEGER,
    "card_exp_year" INTEGER,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stripe_payment_method_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."agent_pricing" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "pricingType" "public"."PricingType" NOT NULL DEFAULT 'FREE',
    "price" DOUBLE PRECISION,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "interval" TEXT,
    "trial_days" INTEGER DEFAULT 0,
    "usage_limit" INTEGER,
    "overage_price" DOUBLE PRECISION,
    "features" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_pricing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."squad_pricing" (
    "id" TEXT NOT NULL,
    "squad_id" TEXT NOT NULL,
    "pricingType" "public"."PricingType" NOT NULL DEFAULT 'FREE',
    "price" DOUBLE PRECISION,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "interval" TEXT,
    "trial_days" INTEGER DEFAULT 0,
    "usage_limit" INTEGER,
    "overage_price" DOUBLE PRECISION,
    "features" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "squad_pricing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."agent_review" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "reviewer_id" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "comment" TEXT,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."agent_purchase" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "buyer_id" TEXT NOT NULL,
    "pricingType" "public"."PricingType" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "subscription_id" TEXT,
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "usage_count" INTEGER NOT NULL DEFAULT 0,
    "usage_limit" INTEGER,
    "payment_method" TEXT,
    "transaction_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_purchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logo" TEXT,
    "fantasy_name" TEXT,
    "cnpj" TEXT,
    "corporate_email" TEXT,
    "user_id" TEXT,
    "number_of_employees" TEXT,
    "whatsapp" TEXT,
    "invite_code" TEXT NOT NULL,
    "type" TEXT,
    "opening_date" TIMESTAMP(3),
    "situation" TEXT,
    "situation_date" TIMESTAMP(3),
    "situation_special" TEXT,
    "situation_special_date" TIMESTAMP(3),
    "legal_nature" TEXT,
    "company_size" TEXT,
    "main_activity" JSONB,
    "secondary_activities" JSONB,
    "qsa" JSONB,
    "capital_stock" TEXT,
    "efr" TEXT,
    "status" TEXT,
    "motive_situation" TEXT,
    "last_update" TIMESTAMP(3),
    "billing" JSONB,
    "simples" JSONB,
    "simei" JSONB,
    "extra" JSONB,
    "address_id" TEXT,
    "created_by_id" TEXT,
    "slug" TEXT NOT NULL,
    "number_of_collaborators" TEXT,
    "has_completed_onboarding" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "registration_code" TEXT,
    "settings" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."address" (
    "id" TEXT NOT NULL,
    "street" TEXT,
    "number" TEXT,
    "complement" TEXT,
    "district" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip_code" TEXT,

    CONSTRAINT "address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."activity" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT,
    "data" JSONB,
    "organization_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "activity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."notification" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "profile_id" TEXT NOT NULL,
    "data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "workspace_id" TEXT NOT NULL,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."marketplace_products" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "type" "public"."ProductType" NOT NULL,
    "entity_id" TEXT NOT NULL,
    "creator_id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "pricingType" "public"."PricingType" NOT NULL DEFAULT 'ONE_TIME',
    "price" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "interval" "public"."BillingInterval" DEFAULT 'MONTHLY',
    "trial_days" INTEGER NOT NULL DEFAULT 0,
    "commission_rate" DOUBLE PRECISION NOT NULL DEFAULT 0.10,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "category" TEXT,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0.0,

    CONSTRAINT "marketplace_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."marketplace_orders" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "buyer_id" TEXT NOT NULL,
    "buyer_workspace_id" TEXT NOT NULL,
    "stripe_payment_intent_id" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "public"."OrderStatus" NOT NULL DEFAULT 'PENDING',
    "paymentStatus" "public"."PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."creator_payouts" (
    "id" TEXT NOT NULL,
    "creator_id" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "public"."PayoutStatus" NOT NULL DEFAULT 'PENDING',
    "stripe_payout_id" TEXT,
    "stripe_account_id" TEXT,
    "description" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "processed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "creator_payouts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."marketplace_transactions" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "type" "public"."MarketplaceTransactionType" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "public"."PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "description" TEXT,

    CONSTRAINT "marketplace_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."marketplace_reviews" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "reviewer_id" TEXT NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL,
    "comment" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marketplace_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."provider" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT NOT NULL DEFAULT '',
    "color" TEXT NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{"instances": []}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "provider_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."model" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "version" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "internal" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'published',
    "provider_id" TEXT NOT NULL,

    CONSTRAINT "model_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."app" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "icon" TEXT NOT NULL DEFAULT '',
    "color" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{"instances": []}',
    "slug" TEXT NOT NULL,
    "type" "public"."AppType" NOT NULL,

    CONSTRAINT "app_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."action" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "input" JSONB NOT NULL DEFAULT '{}',
    "output" JSONB NOT NULL DEFAULT '{}',
    "config" JSONB NOT NULL DEFAULT '{}',
    "message_type" TEXT NOT NULL,
    "stop" BOOLEAN NOT NULL,
    "app_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "action_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."contact" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "workspace_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "photo_url" TEXT,

    CONSTRAINT "contact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."channel" (
    "id" TEXT NOT NULL,
    "type" "public"."ChannelType" NOT NULL,
    "source" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_verified" BOOLEAN NOT NULL DEFAULT false,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "last_used" TIMESTAMP(3),
    "contact_id" TEXT,
    "raw_contact_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "channel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."raw_contacts" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "company" TEXT,
    "place_id" TEXT,
    "workspace_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "website" TEXT,
    "location" TEXT,
    "niche" TEXT,
    "industry" TEXT,
    "source" TEXT,
    "status" TEXT NOT NULL DEFAULT 'cold',
    "size" TEXT,
    "budget" TEXT,
    "position" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "notes" TEXT,
    "score" INTEGER NOT NULL DEFAULT 0,
    "last_contact" TIMESTAMP(3),
    "next_follow_up" TIMESTAMP(3),
    "linkedin_url" TEXT,
    "timeline" TEXT,

    CONSTRAINT "raw_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "public"."Status" NOT NULL DEFAULT 'PENDING',
    "created_by" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."project_member" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "profile_id" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'member',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "project_member_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."project_stage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "project_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "project_stage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."post" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" "public"."Status" NOT NULL DEFAULT 'PENDING',
    "workspace_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."event" (
    "id" TEXT NOT NULL,
    "origin" TEXT,
    "type" TEXT NOT NULL,
    "data" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "workspace_id" TEXT,

    CONSTRAINT "event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."task" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "instructions" TEXT NOT NULL,
    "status" "public"."TaskStatus" NOT NULL DEFAULT 'DRAFT',
    "agentId" TEXT,
    "squadId" TEXT,
    "project_id" TEXT,
    "frequency" JSONB,
    "metadata" JSONB,
    "workspaceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "next_execution_at" TIMESTAMP(3),
    "last_execution_at" TIMESTAMP(3),
    "maxRetries" INTEGER NOT NULL DEFAULT 3,
    "retryDelay" INTEGER NOT NULL DEFAULT 300,
    "timeout" INTEGER NOT NULL DEFAULT 3600,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "thread_type" "public"."TaskThreadType" NOT NULL DEFAULT 'SINGLE',

    CONSTRAINT "task_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."task_execution" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "status" "public"."ExecutionStatus" NOT NULL DEFAULT 'RUNNING',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),
    "result" JSONB,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "retry_count" INTEGER NOT NULL DEFAULT 0,
    "max_retries" INTEGER NOT NULL DEFAULT 3,
    "timeout" INTEGER NOT NULL DEFAULT 3600,
    "worker_id" TEXT,
    "task_queue_id" TEXT,
    "scheduled_at" TIMESTAMP(3),

    CONSTRAINT "task_execution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."task_queue" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "scheduled_at" TIMESTAMP(3) NOT NULL,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "cron_expression" TEXT,
    "is_recurring" BOOLEAN NOT NULL DEFAULT false,
    "max_retries" INTEGER NOT NULL DEFAULT 3,
    "timeout" INTEGER NOT NULL DEFAULT 3600,

    CONSTRAINT "task_queue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."token_usage" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "thread_id" TEXT,
    "dialog_id" TEXT,
    "input_tokens" INTEGER NOT NULL DEFAULT 0,
    "output_tokens" INTEGER NOT NULL DEFAULT 0,
    "total_tokens" INTEGER NOT NULL DEFAULT 0,
    "estimated_cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "model" TEXT,
    "provider" TEXT,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usage_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "token_usage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."plan_limits" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "monthly_token_limit" INTEGER,
    "monthly_input_limit" INTEGER,
    "monthly_output_limit" INTEGER,
    "daily_token_limit" INTEGER,
    "daily_input_limit" INTEGER,
    "daily_output_limit" INTEGER,
    "max_tokens_per_request" INTEGER,
    "max_users_per_workspace" INTEGER,
    "requests_per_minute" INTEGER,
    "requests_per_hour" INTEGER,
    "allowed_models" JSONB NOT NULL DEFAULT '[]',
    "allowed_providers" JSONB NOT NULL DEFAULT '[]',
    "features" JSONB NOT NULL DEFAULT '{}',
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plan_limits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."token_usage_aggregation" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "user_id" TEXT,
    "agent_id" TEXT,
    "period" TEXT NOT NULL,
    "period_start" TIMESTAMP(3) NOT NULL,
    "period_end" TIMESTAMP(3) NOT NULL,
    "total_tokens" INTEGER NOT NULL DEFAULT 0,
    "total_input_tokens" INTEGER NOT NULL DEFAULT 0,
    "total_output_tokens" INTEGER NOT NULL DEFAULT 0,
    "total_cost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "request_count" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "token_usage_aggregation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."usage_limit_alert" (
    "id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,
    "user_id" TEXT,
    "limit_type" TEXT NOT NULL,
    "status" "public"."LimitStatus" NOT NULL DEFAULT 'ACTIVE',
    "current_usage" INTEGER NOT NULL,
    "limit_value" INTEGER NOT NULL,
    "usage_percentage" DOUBLE PRECISION NOT NULL,
    "period_start" TIMESTAMP(3) NOT NULL,
    "period_end" TIMESTAMP(3) NOT NULL,
    "is_notified" BOOLEAN NOT NULL DEFAULT false,
    "notified_at" TIMESTAMP(3),
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usage_limit_alert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."mcp_servers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logo_url" TEXT,
    "description" TEXT,
    "url" TEXT,
    "port" INTEGER,
    "protocol" TEXT NOT NULL DEFAULT 'http',
    "version" TEXT,
    "status" "public"."McpServerStatus" NOT NULL DEFAULT 'INACTIVE',
    "visibility" "public"."Visibility" NOT NULL DEFAULT 'PRIVATE',
    "in_marketplace" BOOLEAN NOT NULL DEFAULT false,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "metadata" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "workspace_id" TEXT NOT NULL,
    "project_id" TEXT,
    "created_by_id" TEXT NOT NULL,
    "tools" JSONB DEFAULT '{}',

    CONSTRAINT "mcp_servers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."mcp_resources" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL,
    "uri" TEXT NOT NULL,
    "mime_type" TEXT,
    "size" INTEGER,
    "metadata" JSONB DEFAULT '{}',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "server_id" TEXT NOT NULL,

    CONSTRAINT "mcp_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."mcp_connections" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "connection_type" "public"."McpConnectionType" NOT NULL,
    "status" "public"."McpConnectionStatus" NOT NULL DEFAULT 'PENDING',
    "settings" JSONB NOT NULL DEFAULT '{}',
    "last_connected" TIMESTAMP(3),
    "last_disconnected" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "server_id" TEXT NOT NULL,
    "workspace_id" TEXT NOT NULL,

    CONSTRAINT "mcp_connections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."mcp_server_logs" (
    "id" TEXT NOT NULL,
    "level" "public"."McpLogLevel" NOT NULL,
    "message" TEXT NOT NULL,
    "details" JSONB DEFAULT '{}',
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "server_id" TEXT NOT NULL,

    CONSTRAINT "mcp_server_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."flow" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "public"."Status" NOT NULL DEFAULT 'PENDING',
    "workspace_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),
    "definition" JSONB DEFAULT '{}',
    "debug_mode" BOOLEAN NOT NULL DEFAULT false,
    "events_to_skip" JSONB DEFAULT '[]',
    "store_events" BOOLEAN NOT NULL DEFAULT false,
    "stream" BOOLEAN DEFAULT false,
    "stream_intermediate_steps" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "flow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."node" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "flow_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "node_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."edge" (
    "id" TEXT NOT NULL,
    "source_id" TEXT NOT NULL,
    "target_id" TEXT NOT NULL,
    "flow_id" TEXT NOT NULL,
    "source_handle" TEXT,
    "target_handle" TEXT,
    "type" TEXT NOT NULL DEFAULT 'smoothstep',
    "animated" BOOLEAN NOT NULL DEFAULT true,
    "style" JSONB NOT NULL DEFAULT '{"stroke": "#64748b", "strokeWidth": 2}',
    "marker_end" JSONB NOT NULL DEFAULT '{"type": "arrowclosed", "color": "#64748b", "width": 20, "height": 20}',
    "label" TEXT DEFAULT '×',
    "label_style" JSONB NOT NULL DEFAULT '{"fill": "#ef4444", "cursor": "pointer", "opacity": 0, "fontSize": 20, "fontWeight": 700}',
    "label_bg_style" JSONB NOT NULL DEFAULT '{"fill": "#e5e7eb", "opacity": 0, "fillOpacity": 0.8}',
    "label_bg_padding" JSONB NOT NULL DEFAULT '[4, 4]',
    "label_bg_border_radius" INTEGER NOT NULL DEFAULT 4,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "edge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."widget_contacts" (
    "id" TEXT NOT NULL,
    "agent_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "ip_address" TEXT,
    "user_agent" TEXT,
    "country" TEXT,
    "city" TEXT,
    "region" TEXT,
    "timezone" TEXT,
    "language" TEXT,
    "referrer" TEXT,
    "first_visit" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_visit" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "visit_count" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "widget_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."widget_messages" (
    "id" TEXT NOT NULL,
    "widget_contact_id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "role" "public"."MessageRole" NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "widget_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."_TagToThread" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_TagToThread_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_AgentToTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_AgentToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_AgentToThread" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_AgentToThread_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_ContactToTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ContactToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "public"."_RawContactToTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_RawContactToTag_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "workspaces_slug_key" ON "public"."workspaces"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tag_name_key" ON "public"."tag"("name");

-- CreateIndex
CREATE UNIQUE INDEX "workspace_member_profile_id_workspace_id_key" ON "public"."workspace_member"("profile_id", "workspace_id");

-- CreateIndex
CREATE UNIQUE INDEX "workspace_invite_token_key" ON "public"."workspace_invite"("token");

-- CreateIndex
CREATE UNIQUE INDEX "workspace_invite_email_workspace_id_key" ON "public"."workspace_invite"("email", "workspace_id");

-- CreateIndex
CREATE UNIQUE INDEX "credential_slug_key" ON "public"."credential"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "api_keys_key_key" ON "public"."api_keys"("key");

-- CreateIndex
CREATE UNIQUE INDEX "profile_id_key" ON "public"."profile"("id");

-- CreateIndex
CREATE UNIQUE INDEX "profile_email_key" ON "public"."profile"("email");

-- CreateIndex
CREATE UNIQUE INDEX "profile_cpf_key" ON "public"."profile"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "profile_username_key" ON "public"."profile"("username");

-- CreateIndex
CREATE INDEX "profile_role_email_id_idx" ON "public"."profile"("role", "email", "id");

-- CreateIndex
CREATE UNIQUE INDEX "agent_slug_key" ON "public"."agent"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "agent_agent_id_key" ON "public"."agent"("agent_id");

-- CreateIndex
CREATE UNIQUE INDEX "squad_slug_key" ON "public"."squad"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "squad_agent_id_key" ON "public"."squad"("agent_id");

-- CreateIndex
CREATE UNIQUE INDEX "squad_team_id_key" ON "public"."squad"("team_id");

-- CreateIndex
CREATE UNIQUE INDEX "tool_slug_key" ON "public"."tool"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "agent_mcp_connections_agent_id_mcp_server_id_connection_typ_key" ON "public"."agent_mcp_connections"("agent_id", "mcp_server_id", "connection_type");

-- CreateIndex
CREATE UNIQUE INDEX "thread_member_thread_id_entity_entity_id_key" ON "public"."thread_member"("thread_id", "entity", "entity_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_slug_key" ON "public"."product"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "product_stripe_product_id_key" ON "public"."product"("stripe_product_id");

-- CreateIndex
CREATE UNIQUE INDEX "price_stripe_price_id_key" ON "public"."price"("stripe_price_id");

-- CreateIndex
CREATE UNIQUE INDEX "price_lookup_key_key" ON "public"."price"("lookup_key");

-- CreateIndex
CREATE UNIQUE INDEX "billing_subscription_workspace_id_key" ON "public"."billing_subscription"("workspace_id");

-- CreateIndex
CREATE UNIQUE INDEX "billing_subscription_stripe_subscription_id_key" ON "public"."billing_subscription"("stripe_subscription_id");

-- CreateIndex
CREATE UNIQUE INDEX "billing_invoice_stripe_invoice_id_key" ON "public"."billing_invoice"("stripe_invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX "service_status_workspace_id_key" ON "public"."service_status"("workspace_id");

-- CreateIndex
CREATE UNIQUE INDEX "billing_subscription_addon_subscription_id_addon_id_key" ON "public"."billing_subscription_addon"("subscription_id", "addon_id");

-- CreateIndex
CREATE UNIQUE INDEX "billing_account_workspace_id_key" ON "public"."billing_account"("workspace_id");

-- CreateIndex
CREATE UNIQUE INDEX "billing_account_subscription_id_key" ON "public"."billing_account"("subscription_id");

-- CreateIndex
CREATE UNIQUE INDEX "stripe_customer_stripe_customer_id_key" ON "public"."stripe_customer"("stripe_customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "stripe_subscription_stripe_subscription_id_key" ON "public"."stripe_subscription"("stripe_subscription_id");

-- CreateIndex
CREATE UNIQUE INDEX "stripe_invoices_stripe_invoice_id_key" ON "public"."stripe_invoices"("stripe_invoice_id");

-- CreateIndex
CREATE UNIQUE INDEX "stripe_payment_method_stripe_payment_method_id_key" ON "public"."stripe_payment_method"("stripe_payment_method_id");

-- CreateIndex
CREATE UNIQUE INDEX "agent_pricing_agent_id_key" ON "public"."agent_pricing"("agent_id");

-- CreateIndex
CREATE UNIQUE INDEX "squad_pricing_squad_id_key" ON "public"."squad_pricing"("squad_id");

-- CreateIndex
CREATE UNIQUE INDEX "agent_review_agent_id_reviewer_id_key" ON "public"."agent_review"("agent_id", "reviewer_id");

-- CreateIndex
CREATE UNIQUE INDEX "organization_cnpj_key" ON "public"."organization"("cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "organization_user_id_key" ON "public"."organization"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "organization_invite_code_key" ON "public"."organization"("invite_code");

-- CreateIndex
CREATE UNIQUE INDEX "organization_slug_key" ON "public"."organization"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "organization_registration_code_key" ON "public"."organization"("registration_code");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_products_slug_key" ON "public"."marketplace_products"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "marketplace_reviews_product_id_reviewer_id_key" ON "public"."marketplace_reviews"("product_id", "reviewer_id");

-- CreateIndex
CREATE UNIQUE INDEX "provider_slug_key" ON "public"."provider"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "model_slug_key" ON "public"."model"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "app_slug_key" ON "public"."app"("slug");

-- CreateIndex
CREATE INDEX "channel_contact_id_idx" ON "public"."channel"("contact_id");

-- CreateIndex
CREATE INDEX "channel_raw_contact_id_idx" ON "public"."channel"("raw_contact_id");

-- CreateIndex
CREATE UNIQUE INDEX "channel_contact_id_type_source_key" ON "public"."channel"("contact_id", "type", "source");

-- CreateIndex
CREATE UNIQUE INDEX "channel_raw_contact_id_type_source_key" ON "public"."channel"("raw_contact_id", "type", "source");

-- CreateIndex
CREATE UNIQUE INDEX "raw_contacts_place_id_key" ON "public"."raw_contacts"("place_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_member_project_id_profile_id_key" ON "public"."project_member"("project_id", "profile_id");

-- CreateIndex
CREATE INDEX "token_usage_workspace_id_usage_date_idx" ON "public"."token_usage"("workspace_id", "usage_date");

-- CreateIndex
CREATE INDEX "token_usage_user_id_usage_date_idx" ON "public"."token_usage"("user_id", "usage_date");

-- CreateIndex
CREATE INDEX "token_usage_agent_id_usage_date_idx" ON "public"."token_usage"("agent_id", "usage_date");

-- CreateIndex
CREATE INDEX "token_usage_workspace_id_user_id_usage_date_idx" ON "public"."token_usage"("workspace_id", "user_id", "usage_date");

-- CreateIndex
CREATE UNIQUE INDEX "plan_limits_product_id_key" ON "public"."plan_limits"("product_id");

-- CreateIndex
CREATE INDEX "token_usage_aggregation_workspace_id_period_period_start_idx" ON "public"."token_usage_aggregation"("workspace_id", "period", "period_start");

-- CreateIndex
CREATE INDEX "token_usage_aggregation_user_id_period_period_start_idx" ON "public"."token_usage_aggregation"("user_id", "period", "period_start");

-- CreateIndex
CREATE INDEX "token_usage_aggregation_agent_id_period_period_start_idx" ON "public"."token_usage_aggregation"("agent_id", "period", "period_start");

-- CreateIndex
CREATE UNIQUE INDEX "token_usage_aggregation_workspace_id_user_id_agent_id_perio_key" ON "public"."token_usage_aggregation"("workspace_id", "user_id", "agent_id", "period", "period_start");

-- CreateIndex
CREATE INDEX "usage_limit_alert_workspace_id_status_idx" ON "public"."usage_limit_alert"("workspace_id", "status");

-- CreateIndex
CREATE INDEX "usage_limit_alert_user_id_status_idx" ON "public"."usage_limit_alert"("user_id", "status");

-- CreateIndex
CREATE INDEX "mcp_servers_workspace_id_status_idx" ON "public"."mcp_servers"("workspace_id", "status");

-- CreateIndex
CREATE INDEX "mcp_servers_created_by_id_idx" ON "public"."mcp_servers"("created_by_id");

-- CreateIndex
CREATE INDEX "mcp_resources_server_id_type_idx" ON "public"."mcp_resources"("server_id", "type");

-- CreateIndex
CREATE INDEX "mcp_connections_server_id_status_idx" ON "public"."mcp_connections"("server_id", "status");

-- CreateIndex
CREATE INDEX "mcp_connections_workspace_id_idx" ON "public"."mcp_connections"("workspace_id");

-- CreateIndex
CREATE INDEX "mcp_server_logs_server_id_timestamp_idx" ON "public"."mcp_server_logs"("server_id", "timestamp");

-- CreateIndex
CREATE INDEX "mcp_server_logs_level_timestamp_idx" ON "public"."mcp_server_logs"("level", "timestamp");

-- CreateIndex
CREATE INDEX "widget_contacts_agent_id_idx" ON "public"."widget_contacts"("agent_id");

-- CreateIndex
CREATE INDEX "widget_contacts_ip_address_idx" ON "public"."widget_contacts"("ip_address");

-- CreateIndex
CREATE INDEX "widget_contacts_first_visit_idx" ON "public"."widget_contacts"("first_visit");

-- CreateIndex
CREATE UNIQUE INDEX "widget_contacts_agent_id_user_id_key" ON "public"."widget_contacts"("agent_id", "user_id");

-- CreateIndex
CREATE INDEX "widget_messages_widget_contact_id_idx" ON "public"."widget_messages"("widget_contact_id");

-- CreateIndex
CREATE INDEX "widget_messages_timestamp_idx" ON "public"."widget_messages"("timestamp");

-- CreateIndex
CREATE INDEX "_TagToThread_B_index" ON "public"."_TagToThread"("B");

-- CreateIndex
CREATE INDEX "_AgentToTag_B_index" ON "public"."_AgentToTag"("B");

-- CreateIndex
CREATE INDEX "_AgentToThread_B_index" ON "public"."_AgentToThread"("B");

-- CreateIndex
CREATE INDEX "_ContactToTag_B_index" ON "public"."_ContactToTag"("B");

-- CreateIndex
CREATE INDEX "_RawContactToTag_B_index" ON "public"."_RawContactToTag"("B");

-- AddForeignKey
ALTER TABLE "public"."storage" ADD CONSTRAINT "storage_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "public"."workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vector_file" ADD CONSTRAINT "vector_file_storageId_fkey" FOREIGN KEY ("storageId") REFERENCES "public"."storage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."file" ADD CONSTRAINT "file_storageId_fkey" FOREIGN KEY ("storageId") REFERENCES "public"."storage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."file_chunk" ADD CONSTRAINT "file_chunk_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "public"."file"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."file_chunk" ADD CONSTRAINT "file_chunk_vectorFileId_fkey" FOREIGN KEY ("vectorFileId") REFERENCES "public"."vector_file"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."workspaces" ADD CONSTRAINT "workspaces_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tag" ADD CONSTRAINT "tag_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."prompt" ADD CONSTRAINT "prompt_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."prompt" ADD CONSTRAINT "prompt_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."workspace_member" ADD CONSTRAINT "workspace_member_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."workspace_member" ADD CONSTRAINT "workspace_member_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."workspace_invite" ADD CONSTRAINT "workspace_invite_invited_by_id_fkey" FOREIGN KEY ("invited_by_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."workspace_invite" ADD CONSTRAINT "workspace_invite_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."credential" ADD CONSTRAINT "credential_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."credential" ADD CONSTRAINT "credential_appId_fkey" FOREIGN KEY ("appId") REFERENCES "public"."app"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."credential" ADD CONSTRAINT "credential_mcp_server_id_fkey" FOREIGN KEY ("mcp_server_id") REFERENCES "public"."mcp_servers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."credential" ADD CONSTRAINT "credential_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."api_keys" ADD CONSTRAINT "api_keys_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."webhook" ADD CONSTRAINT "webhook_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."webhook_delivery" ADD CONSTRAINT "webhook_delivery_webhookId_fkey" FOREIGN KEY ("webhookId") REFERENCES "public"."webhook"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."profile" ADD CONSTRAINT "profile_workspace_selected_id_fkey" FOREIGN KEY ("workspace_selected_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent" ADD CONSTRAINT "agent_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "public"."profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent" ADD CONSTRAINT "agent_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "public"."model"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent" ADD CONSTRAINT "agent_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent" ADD CONSTRAINT "agent_squad_id_fkey" FOREIGN KEY ("squad_id") REFERENCES "public"."squad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent" ADD CONSTRAINT "agent_supervisor_agent_id_fkey" FOREIGN KEY ("supervisor_agent_id") REFERENCES "public"."agent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent" ADD CONSTRAINT "agent_vector_store_id_fkey" FOREIGN KEY ("vector_store_id") REFERENCES "public"."storage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent" ADD CONSTRAINT "agent_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."squad" ADD CONSTRAINT "squad_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "public"."profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."squad" ADD CONSTRAINT "squad_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "public"."model"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."squad" ADD CONSTRAINT "squad_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."squad" ADD CONSTRAINT "squad_reasoning_model_id_fkey" FOREIGN KEY ("reasoning_model_id") REFERENCES "public"."model"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."squad" ADD CONSTRAINT "squad_vector_store_id_fkey" FOREIGN KEY ("vector_store_id") REFERENCES "public"."storage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."squad" ADD CONSTRAINT "squad_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tool" ADD CONSTRAINT "tool_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_mcp_connections" ADD CONSTRAINT "agent_mcp_connections_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_mcp_connections" ADD CONSTRAINT "agent_mcp_connections_mcp_server_id_fkey" FOREIGN KEY ("mcp_server_id") REFERENCES "public"."mcp_servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_custom_tools" ADD CONSTRAINT "agent_custom_tools_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."thread" ADD CONSTRAINT "thread_flow_id_fkey" FOREIGN KEY ("flow_id") REFERENCES "public"."flow"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."thread" ADD CONSTRAINT "thread_project_stage_id_fkey" FOREIGN KEY ("project_stage_id") REFERENCES "public"."project_stage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."thread" ADD CONSTRAINT "thread_task_execution_id_fkey" FOREIGN KEY ("task_execution_id") REFERENCES "public"."task_execution"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."thread_member" ADD CONSTRAINT "thread_member_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "public"."profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."thread_member" ADD CONSTRAINT "thread_member_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."thread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."dialog" ADD CONSTRAINT "dialog_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."thread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."price" ADD CONSTRAINT "price_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_subscription" ADD CONSTRAINT "billing_subscription_price_id_fkey" FOREIGN KEY ("price_id") REFERENCES "public"."price"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_subscription" ADD CONSTRAINT "billing_subscription_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_invoice" ADD CONSTRAINT "billing_invoice_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."billing_subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."service_status" ADD CONSTRAINT "service_status_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_addon" ADD CONSTRAINT "billing_addon_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_subscription_addon" ADD CONSTRAINT "billing_subscription_addon_addon_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "public"."billing_addon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_subscription_addon" ADD CONSTRAINT "billing_subscription_addon_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."billing_subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_account" ADD CONSTRAINT "billing_account_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."billing_subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_account" ADD CONSTRAINT "billing_account_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_transaction" ADD CONSTRAINT "billing_transaction_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "public"."billing_invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_alert" ADD CONSTRAINT "billing_alert_service_status_id_fkey" FOREIGN KEY ("service_status_id") REFERENCES "public"."service_status"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."billing_alert" ADD CONSTRAINT "billing_alert_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."stripe_subscription" ADD CONSTRAINT "stripe_subscription_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."stripe_customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."stripe_invoices" ADD CONSTRAINT "stripe_invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."stripe_customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."stripe_invoices" ADD CONSTRAINT "stripe_invoices_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."stripe_subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."stripe_payment_method" ADD CONSTRAINT "stripe_payment_method_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."stripe_customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_pricing" ADD CONSTRAINT "agent_pricing_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."squad_pricing" ADD CONSTRAINT "squad_pricing_squad_id_fkey" FOREIGN KEY ("squad_id") REFERENCES "public"."squad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_review" ADD CONSTRAINT "agent_review_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_review" ADD CONSTRAINT "agent_review_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_purchase" ADD CONSTRAINT "agent_purchase_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."agent_purchase" ADD CONSTRAINT "agent_purchase_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."organization" ADD CONSTRAINT "organization_address_id_fkey" FOREIGN KEY ("address_id") REFERENCES "public"."address"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."organization" ADD CONSTRAINT "organization_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "public"."profile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."activity" ADD CONSTRAINT "activity_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notification" ADD CONSTRAINT "notification_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notification" ADD CONSTRAINT "notification_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_products" ADD CONSTRAINT "marketplace_products_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_products" ADD CONSTRAINT "marketplace_products_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_orders" ADD CONSTRAINT "marketplace_orders_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "public"."profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_orders" ADD CONSTRAINT "marketplace_orders_buyer_workspace_id_fkey" FOREIGN KEY ("buyer_workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_orders" ADD CONSTRAINT "marketplace_orders_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."marketplace_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."creator_payouts" ADD CONSTRAINT "creator_payouts_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_transactions" ADD CONSTRAINT "marketplace_transactions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."marketplace_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_transactions" ADD CONSTRAINT "marketplace_transactions_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."marketplace_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_reviews" ADD CONSTRAINT "marketplace_reviews_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."marketplace_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."marketplace_reviews" ADD CONSTRAINT "marketplace_reviews_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "public"."profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."model" ADD CONSTRAINT "model_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."provider"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."action" ADD CONSTRAINT "action_app_id_fkey" FOREIGN KEY ("app_id") REFERENCES "public"."app"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."contact" ADD CONSTRAINT "contact_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."channel" ADD CONSTRAINT "channel_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "public"."contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."channel" ADD CONSTRAINT "channel_raw_contact_id_fkey" FOREIGN KEY ("raw_contact_id") REFERENCES "public"."raw_contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."raw_contacts" ADD CONSTRAINT "raw_contacts_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project" ADD CONSTRAINT "project_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project" ADD CONSTRAINT "project_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_member" ADD CONSTRAINT "project_member_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_member" ADD CONSTRAINT "project_member_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_stage" ADD CONSTRAINT "project_stage_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."post" ADD CONSTRAINT "post_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."event" ADD CONSTRAINT "event_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task" ADD CONSTRAINT "task_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "public"."agent"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task" ADD CONSTRAINT "task_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task" ADD CONSTRAINT "task_squadId_fkey" FOREIGN KEY ("squadId") REFERENCES "public"."squad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task" ADD CONSTRAINT "task_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task_execution" ADD CONSTRAINT "task_execution_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "public"."task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task_execution" ADD CONSTRAINT "task_execution_task_queue_id_fkey" FOREIGN KEY ("task_queue_id") REFERENCES "public"."task_queue"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."task_queue" ADD CONSTRAINT "task_queue_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "public"."task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage" ADD CONSTRAINT "token_usage_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage" ADD CONSTRAINT "token_usage_dialog_id_fkey" FOREIGN KEY ("dialog_id") REFERENCES "public"."dialog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage" ADD CONSTRAINT "token_usage_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "public"."thread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage" ADD CONSTRAINT "token_usage_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage" ADD CONSTRAINT "token_usage_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."plan_limits" ADD CONSTRAINT "plan_limits_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage_aggregation" ADD CONSTRAINT "token_usage_aggregation_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage_aggregation" ADD CONSTRAINT "token_usage_aggregation_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."token_usage_aggregation" ADD CONSTRAINT "token_usage_aggregation_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usage_limit_alert" ADD CONSTRAINT "usage_limit_alert_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usage_limit_alert" ADD CONSTRAINT "usage_limit_alert_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mcp_servers" ADD CONSTRAINT "mcp_servers_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "public"."profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mcp_servers" ADD CONSTRAINT "mcp_servers_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mcp_servers" ADD CONSTRAINT "mcp_servers_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mcp_resources" ADD CONSTRAINT "mcp_resources_server_id_fkey" FOREIGN KEY ("server_id") REFERENCES "public"."mcp_servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mcp_connections" ADD CONSTRAINT "mcp_connections_server_id_fkey" FOREIGN KEY ("server_id") REFERENCES "public"."mcp_servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mcp_connections" ADD CONSTRAINT "mcp_connections_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."mcp_server_logs" ADD CONSTRAINT "mcp_server_logs_server_id_fkey" FOREIGN KEY ("server_id") REFERENCES "public"."mcp_servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."flow" ADD CONSTRAINT "flow_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."node" ADD CONSTRAINT "node_flow_id_fkey" FOREIGN KEY ("flow_id") REFERENCES "public"."flow"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."edge" ADD CONSTRAINT "edge_flow_id_fkey" FOREIGN KEY ("flow_id") REFERENCES "public"."flow"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."edge" ADD CONSTRAINT "edge_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "public"."node"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."edge" ADD CONSTRAINT "edge_target_id_fkey" FOREIGN KEY ("target_id") REFERENCES "public"."node"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."widget_contacts" ADD CONSTRAINT "widget_contacts_agent_id_fkey" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."widget_messages" ADD CONSTRAINT "widget_messages_widget_contact_id_fkey" FOREIGN KEY ("widget_contact_id") REFERENCES "public"."widget_contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_TagToThread" ADD CONSTRAINT "_TagToThread_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_TagToThread" ADD CONSTRAINT "_TagToThread_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."thread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_AgentToTag" ADD CONSTRAINT "_AgentToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_AgentToTag" ADD CONSTRAINT "_AgentToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_AgentToThread" ADD CONSTRAINT "_AgentToThread_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_AgentToThread" ADD CONSTRAINT "_AgentToThread_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."thread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ContactToTag" ADD CONSTRAINT "_ContactToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ContactToTag" ADD CONSTRAINT "_ContactToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_RawContactToTag" ADD CONSTRAINT "_RawContactToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."raw_contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_RawContactToTag" ADD CONSTRAINT "_RawContactToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
