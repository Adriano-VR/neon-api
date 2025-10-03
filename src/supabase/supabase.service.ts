import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!, // Use service role key no backend
    );
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

  // Método para registrar usuário via email
  async signUp(email: string, password: string, metadata?: any) {
    return this.supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
      },
    });
  }

  async signIn(email: string, password: string) {
    return this.supabase.auth.signInWithPassword({
      email,
      password,
    });
  }

  // Método para obter usuário pelo ID
  async getUser(userId: string) {
    return this.supabase.auth.admin.getUserById(userId);
  }
}
