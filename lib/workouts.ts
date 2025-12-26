import type { Workout } from '../types';
import { supabase, type Database } from './supabase';

export type WorkoutRow = Database['public']['Tables']['workouts']['Row'];
export type WorkoutInsert = Database['public']['Tables']['workouts']['Insert'];
export type WorkoutUpdate = Database['public']['Tables']['workouts']['Update'];

export const mapWorkoutRowToWorkout = (row: WorkoutRow): Workout => ({
  id: row.id,
  title: row.title,
  description: row.description ?? undefined,
  createdAt: row.created_at ?? new Date().toISOString(),
  studentId: row.student_id ?? undefined,
  teacherId: row.teacher_id,
  exercises: Array.isArray(row.exercises) ? row.exercises : [],
});

export async function fetchWorkoutsByTeacher(teacherId: string): Promise<Workout[]> {
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapWorkoutRowToWorkout);
}

const serializeExercises = (workout: Workout) => workout.exercises ?? [];

export async function createWorkout(payload: {
  title: string;
  description?: string;
  studentId?: string;
  teacherId: string;
  exercises: Workout['exercises'];
}): Promise<Workout> {
  const insertPayload: WorkoutInsert = {
    title: payload.title,
    description: payload.description,
    teacher_id: payload.teacherId,
    student_id: payload.studentId,
    exercises: serializeExercises({
      id: '',
      createdAt: new Date().toISOString(),
      teacherId: payload.teacherId,
      title: payload.title,
      description: payload.description,
      studentId: payload.studentId,
      exercises: payload.exercises,
    }),
  };

  const { data, error } = await supabase
    .from('workouts')
    .insert(insertPayload)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return mapWorkoutRowToWorkout(data);
}

export async function deleteWorkout(id: string): Promise<void> {
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', id);

  if (error) {
    throw error;
  }
}
