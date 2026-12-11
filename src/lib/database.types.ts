// Generated from the Supabase project schema (public). Regenerate after every migration.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '17.1'
  }
  public: {
    Tables: {
      dictation_history: {
        Row: {
          answer_text: string | null
          browser_access_status: string
          context_family: string
          context_icon_key: string
          context_label: string
          context_profile_id: string
          created_at: string
          device_label: string | null
          duration_ms: number | null
          id: string
          language: string | null
          local_id: number
          mode: string
          output_error: string | null
          output_status: string | null
          polished_text: string
          provider_kind: string
          raw_text: string
          synced_at: string
          user_id: string
        }
        Insert: {
          answer_text?: string | null
          browser_access_status?: string
          context_family?: string
          context_icon_key?: string
          context_label?: string
          context_profile_id?: string
          created_at: string
          device_label?: string | null
          duration_ms?: number | null
          id?: string
          language?: string | null
          local_id: number
          mode?: string
          output_error?: string | null
          output_status?: string | null
          polished_text?: string
          provider_kind?: string
          raw_text?: string
          synced_at?: string
          user_id: string
        }
        Update: {
          answer_text?: string | null
          browser_access_status?: string
          context_family?: string
          context_icon_key?: string
          context_label?: string
          context_profile_id?: string
          created_at?: string
          device_label?: string | null
          duration_ms?: number | null
          id?: string
          language?: string | null
          local_id?: number
          mode?: string
          output_error?: string | null
          output_status?: string | null
          polished_text?: string
          provider_kind?: string
          raw_text?: string
          synced_at?: string
          user_id?: string
        }
        Relationships: []
      }
      application_history: {
        Row: {
          application_id: string
          created_at: string
          id: string
          new_status: string
          note: string | null
          previous_status: string | null
          user_id: string
        }
        Insert: {
          application_id: string
          created_at?: string
          id?: string
          new_status: string
          note?: string | null
          previous_status?: string | null
          user_id: string
        }
        Update: {
          application_id?: string
          created_at?: string
          id?: string
          new_status?: string
          note?: string | null
          previous_status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'application_history_application_id_fkey'
            columns: ['application_id']
            isOneToOne: false
            referencedRelation: 'applications'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'application_history_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      applications: {
        Row: {
          applied_at: string | null
          created_at: string
          follow_up_at: string | null
          id: string
          notes: string | null
          resume_id: string | null
          saved_job_id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          applied_at?: string | null
          created_at?: string
          follow_up_at?: string | null
          id?: string
          notes?: string | null
          resume_id?: string | null
          saved_job_id: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          applied_at?: string | null
          created_at?: string
          follow_up_at?: string | null
          id?: string
          notes?: string | null
          resume_id?: string | null
          saved_job_id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'applications_resume_id_fkey'
            columns: ['resume_id']
            isOneToOne: false
            referencedRelation: 'resumes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'applications_saved_job_id_fkey'
            columns: ['saved_job_id']
            isOneToOne: false
            referencedRelation: 'saved_jobs'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'applications_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      openrouter_speech_models: {
        Row: {
          completion_price_label: string
          id: string
          is_free: boolean
          name: string
          price_sort: number
          prompt_price_label: string
          updated_at: string
        }
        Insert: {
          completion_price_label?: string
          id: string
          is_free?: boolean
          name: string
          price_sort?: number
          prompt_price_label?: string
          updated_at?: string
        }
        Update: {
          completion_price_label?: string
          id?: string
          is_free?: boolean
          name?: string
          price_sort?: number
          prompt_price_label?: string
          updated_at?: string
        }
        Relationships: []
      }
      openrouter_writing_models: {
        Row: {
          completion_price_label: string
          id: string
          is_free: boolean
          name: string
          price_sort: number
          prompt_price_label: string
          updated_at: string
        }
        Insert: {
          completion_price_label?: string
          id: string
          is_free?: boolean
          name: string
          price_sort?: number
          prompt_price_label?: string
          updated_at?: string
        }
        Update: {
          completion_price_label?: string
          id?: string
          is_free?: boolean
          name?: string
          price_sort?: number
          prompt_price_label?: string
          updated_at?: string
        }
        Relationships: []
      }
      job_matches: {
        Row: {
          analysis: Json
          confidence: string | null
          created_at: string
          id: string
          matched_skills: Json
          missing_skills: Json
          overall_score: number
          recommendation: string | null
          resume_id: string | null
          saved_job_id: string
          score_breakdown: Json
          user_id: string
        }
        Insert: {
          analysis?: Json
          confidence?: string | null
          created_at?: string
          id?: string
          matched_skills?: Json
          missing_skills?: Json
          overall_score: number
          recommendation?: string | null
          resume_id?: string | null
          saved_job_id: string
          score_breakdown?: Json
          user_id: string
        }
        Update: {
          analysis?: Json
          confidence?: string | null
          created_at?: string
          id?: string
          matched_skills?: Json
          missing_skills?: Json
          overall_score?: number
          recommendation?: string | null
          resume_id?: string | null
          saved_job_id?: string
          score_breakdown?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'job_matches_resume_id_fkey'
            columns: ['resume_id']
            isOneToOne: false
            referencedRelation: 'resumes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'job_matches_saved_job_id_fkey'
            columns: ['saved_job_id']
            isOneToOne: false
            referencedRelation: 'saved_jobs'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'job_matches_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      profile_skills: {
        Row: {
          category: string | null
          created_at: string
          id: string
          proficiency: string | null
          skill_name: string
          user_id: string
          years_of_experience: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          proficiency?: string | null
          skill_name: string
          user_id: string
          years_of_experience?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          proficiency?: string | null
          skill_name?: string
          user_id?: string
          years_of_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'profile_skills_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      profiles: {
        Row: {
          company: string | null
          created_at: string
          current_designation: string | null
          full_name: string | null
          id: string
          linkedin_url: string | null
          location: string | null
          portfolio_url: string | null
          preferred_language: string
          preferred_name: string | null
          preferred_tone: string | null
          professional_summary: string | null
          sync_enabled: boolean
          updated_at: string
        }
        Insert: {
          company?: string | null
          created_at?: string
          current_designation?: string | null
          full_name?: string | null
          id: string
          linkedin_url?: string | null
          location?: string | null
          portfolio_url?: string | null
          preferred_language?: string
          preferred_name?: string | null
          preferred_tone?: string | null
          professional_summary?: string | null
          sync_enabled?: boolean
          updated_at?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          current_designation?: string | null
          full_name?: string | null
          id?: string
          linkedin_url?: string | null
          location?: string | null
          portfolio_url?: string | null
          preferred_language?: string
          preferred_name?: string | null
          preferred_tone?: string | null
          professional_summary?: string | null
          sync_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      resumes: {
        Row: {
          created_at: string
          file_type: string | null
          id: string
          is_default: boolean
          parsed_data: Json
          storage_path: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          file_type?: string | null
          id?: string
          is_default?: boolean
          parsed_data?: Json
          storage_path?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          file_type?: string | null
          id?: string
          is_default?: boolean
          parsed_data?: Json
          storage_path?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'resumes_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      saved_jobs: {
        Row: {
          company_name: string | null
          created_at: string
          employment_type: string | null
          extracted_data: Json
          id: string
          job_description: string | null
          job_title: string
          job_url: string | null
          location: string | null
          salary_information: string | null
          source_website: string | null
          updated_at: string
          user_id: string
          workplace_type: string | null
        }
        Insert: {
          company_name?: string | null
          created_at?: string
          employment_type?: string | null
          extracted_data?: Json
          id?: string
          job_description?: string | null
          job_title: string
          job_url?: string | null
          location?: string | null
          salary_information?: string | null
          source_website?: string | null
          updated_at?: string
          user_id: string
          workplace_type?: string | null
        }
        Update: {
          company_name?: string | null
          created_at?: string
          employment_type?: string | null
          extracted_data?: Json
          id?: string
          job_description?: string | null
          job_title?: string
          job_url?: string | null
          location?: string | null
          salary_information?: string | null
          source_website?: string | null
          updated_at?: string
          user_id?: string
          workplace_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'saved_jobs_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

type PublicTables = Database['public']['Tables']
export type Tables<T extends keyof PublicTables> = PublicTables[T]['Row']
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]['Insert']
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]['Update']
