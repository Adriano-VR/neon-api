import { SupabaseClient } from '@supabase/supabase-js';
export declare class SupabaseService {
    private supabase;
    constructor();
    getClient(): SupabaseClient;
    signUp(email: string, password: string, metadata?: any): Promise<import("@supabase/supabase-js").AuthResponse>;
    signIn(email: string, password: string): Promise<import("@supabase/supabase-js").AuthTokenResponsePassword>;
    getUser(userId: string): Promise<import("@supabase/supabase-js").UserResponse>;
}
