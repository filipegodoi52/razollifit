import { supabase, type Database } from './supabase';

export type WorkoutHistoryRow = Database['public']['Tables']['workout_history']['Row'];
export type WorkoutHistoryInsert = Database['public']['Tables']['workout_history']['Insert'];

export async function createWorkoutHistory(payload: WorkoutHistoryInsert) {
  const { data, error } = await supabase
    .from('workout_history')
    .insert(payload)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function fetchWorkoutHistoryByStudent(studentId: string) {
  const { data, error } = await supabase
    .from('workout_history')
    .select('*')
    .eq('student_id', studentId)
    .order('completed_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
