import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;
let supabaseAdminInstance: SupabaseClient | null = null;

/**
 * Get or create a Supabase client using the anon key.
 * Safe for client-side use.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!supabaseInstance) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
    }

    supabaseInstance = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }

  return supabaseInstance;
}

/**
 * Get or create a Supabase admin client using the service role key.
 * Server-side only — never expose to the client.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdminInstance) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    }

    supabaseAdminInstance = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }

  return supabaseAdminInstance;
}

/**
 * Database types for TypeScript inference.
 */
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          created_at: string;
          updated_at: string;
          stripe_customer_id: string | null;
          display_name: string | null;
          avatar_url: string | null;
          is_active: boolean;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['users']['Row']>;
      };
      credits: {
        Row: {
          id: string;
          user_id: string;
          balance: number;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['credits']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['credits']['Row']>;
      };
      generations: {
        Row: {
          id: string;
          user_id: string;
          prompt: string;
          enhanced_prompt: string | null;
          style: string;
          status: 'queued' | 'processing' | 'completed' | 'failed';
          image_url: string | null;
          error: string | null;
          options: Record<string, unknown>;
          credit_cost: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['generations']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['generations']['Row']>;
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          styles: string[];
          preferred_lighting: string | null;
          preferred_composition: string | null;
          preferred_quality_terms: string[];
          character_data: Record<string, unknown> | null;
          history_embedding: number[] | null;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_preferences']['Row'], 'id'>;
        Update: Partial<Database['public']['Tables']['user_preferences']['Row']>;
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan: 'free' | 'starter' | 'pro' | 'unlimited';
          status: 'active' | 'cancelled' | 'past_due' | 'trialing';
          stripe_subscription_id: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['subscriptions']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['subscriptions']['Row']>;
      };
    };
    Functions: {
      deduct_credits: {
        Args: { p_user_id: string; p_amount: number };
        Returns: boolean;
      };
      add_credits: {
        Args: { p_user_id: string; p_amount: number };
        Returns: number;
      };
    };
  };
}
