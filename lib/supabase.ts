import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos do banco de dados
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          role: 'teacher' | 'student';
          phone: string | null;
          emergency_contact: string | null;
          payment_amount: number | null;
          payment_due_date: string | null;
          last_payment_date: string | null;
          payment_status: 'active' | 'pending' | 'overdue' | null;
          is_blocked: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
            };
        Insert: {
          id?: string;
          email: string;
          name: string;
          role: 'teacher' | 'student';
          phone?: string | null;
          emergency_contact?: string | null;
          payment_amount?: number | null;
          payment_due_date?: string | null;
          last_payment_date?: string | null;
          payment_status?: 'active' | 'pending' | 'overdue' | null;
          is_blocked?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          name?: string;
          role?: 'teacher' | 'student';
          phone?: string | null;
          emergency_contact?: string | null;
          payment_amount?: number | null;
          payment_due_date?: string | null;
          last_payment_date?: string | null;
          payment_status?: 'active' | 'pending' | 'overdue' | null;
          is_blocked?: boolean;
          notes?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      workouts: {
        Row: {
          id: string;
          title: string;
          description: string | null;
          student_id: string | null;
          teacher_id: string;
          exercises: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string | null;
          student_id?: string | null;
          teacher_id: string;
          exercises: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string | null;
          student_id?: string | null;
          teacher_id?: string;
          exercises?: any;
          updated_at?: string;
        };
        Relationships: [];
      };
      templates: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          teacher_id: string;
          exercises: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          teacher_id: string;
          exercises: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          teacher_id?: string;
          exercises?: any;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
  };
};
