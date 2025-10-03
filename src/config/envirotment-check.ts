import { z } from "zod";

//Variaveis de ambiente necessárias para o backend
const envSchema = z.object({
    API_KEY: z.string().min(1).describe("API Key for the backend to send in requests to the backend"),
    DATABASE_URL: z.string().min(1).describe("Database URL for the backend"),
    DIRECT_URL: z.string().min(1).describe("Direct URL for the backend"),
    JWT_SECRET: z.string().min(1).describe("JWT Secret for the backend encryption"),
    STRIPE_SECRET_KEY: z.string().min(1).describe("Stripe Secret Key for the backend"),
    STRIPE_WEBHOOK_SECRET: z.string().min(1).describe("Stripe Webhook Secret for the backend"),
    SUPABASE_URL: z.string().min(1).describe("Supabase URL for the backend"),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).describe("Supabase Service Role Key for the backend"),
    SUPABASE_ANON_KEY: z.string().min(1).describe("Supabase Anon Key for the backend"),
    AGENTVOLT_BASE_URL: z.string().min(1).describe("AgentVolt Base URL for the backend"),
    WUZAPI_URL: z.string().min(1).describe("WuzAPI URL for the backend"),
    WUZAPI_ADMIN_TOKEN: z.string().min(1).describe("WuzAPI Admin Token for the backend"),

    FRONTEND_URL: z.string().min(1).describe("Frontend URL for the backend"),

    // Google Cloud Scheduler configurações
    USE_GOOGLE_CLOUD_SCHEDULER: z.string().optional().describe("Enable Google Cloud Scheduler (true/false)"),
    GCLOUD_PROJECT_ID: z.string().optional().describe("Google Cloud Project ID"),
    GCLOUD_LOCATION: z.string().optional().describe("Google Cloud Scheduler location"),
    GOOGLE_APPLICATION_CREDENTIALS: z.string().optional().describe("Path to Google Cloud service account credentials JSON file"),
    GOOGLE_APPLICATION_CREDENTIALS_JSON: z.string().optional().describe("Google Cloud service account credentials as JSON string"),
});



export const env = envSchema.safeParse(process.env);

export const verifyEnvVariables = () => {
    const env = envSchema.safeParse(process.env);

    if (!env.success) {
        console.error("❌ Error verifying environment variables:", env.error);
        throw new Error("Environment variables are not valid");
    }

    return env;
};
