import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private client: SupabaseClient | null = null;

  isConfigured(): boolean {
    return !!(environment.supabaseUrl && environment.supabaseAnonKey);
  }

  getClient(): SupabaseClient {
    if (!this.isConfigured()) {
      throw new Error('Supabase is not configured');
    }

    if (!this.client) {
      this.client = createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      });
    }

    return this.client;
  }
}
