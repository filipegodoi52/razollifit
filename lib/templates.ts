import type { PostgrestError } from '@supabase/supabase-js';
import type { WorkoutTemplate } from '../types';
import { supabase, type Database } from './supabase';

export type TemplateRow = Database['public']['Tables']['templates']['Row'];
export type TemplateInsert = Database['public']['Tables']['templates']['Insert'];
export type TemplateUpdate = Database['public']['Tables']['templates']['Update'];

const parseTemplateContent = (raw: any) => {
  const defaultResult: Pick<WorkoutTemplate, 'exercises' | 'workoutDays' | 'category' | 'difficulty' | 'duration' | 'isPublic' | 'timesUsed'> = {
    exercises: [],
    workoutDays: undefined,
    category: 'outro',
    difficulty: 'intermediate',
    duration: '',
    isPublic: false,
    timesUsed: 0
  };

  if (!raw) {
    return defaultResult;
  }

  if (Array.isArray(raw)) {
    return {
      ...defaultResult,
      exercises: raw
    };
  }

  if (typeof raw === 'object') {
    const content = raw as Record<string, any>;
    const exercises = Array.isArray(content.exercises) ? content.exercises : defaultResult.exercises;
    const workoutDays = Array.isArray(content.workoutDays) ? content.workoutDays : defaultResult.workoutDays;
    return {
      exercises,
      workoutDays,
      category: (content.category as WorkoutTemplate['category']) ?? defaultResult.category,
      difficulty: (content.difficulty as WorkoutTemplate['difficulty']) ?? defaultResult.difficulty,
      duration: (content.duration as string) ?? defaultResult.duration,
      isPublic: (content.isPublic as boolean) ?? defaultResult.isPublic,
      timesUsed: Number.isFinite(content.timesUsed) ? Number(content.timesUsed) : defaultResult.timesUsed
    };
  }

  return defaultResult;
};

export const mapTemplateRowToWorkoutTemplate = (row: TemplateRow): WorkoutTemplate => {
  const parsed = parseTemplateContent(row.exercises);

  return {
    id: row.id,
    name: row.name,
    description: row.description ?? '',
    category: parsed.category,
    difficulty: parsed.difficulty,
    duration: parsed.duration,
    exercises: parsed.exercises,
    workoutDays: parsed.workoutDays,
    teacherId: row.teacher_id,
    isPublic: parsed.isPublic,
    createdAt: row.created_at ?? new Date().toISOString(),
    timesUsed: parsed.timesUsed
  };
};

export async function fetchTemplatesByTeacher(teacherId: string): Promise<WorkoutTemplate[]> {
  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .eq('teacher_id', teacherId)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapTemplateRowToWorkoutTemplate);
}

export async function fetchTemplateById(id: string): Promise<WorkoutTemplate | null> {
  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    const typed = error as PostgrestError;
    if (typed.code === 'PGRST116') {
      return null;
    }
    throw error;
  }

  if (!data) {
    return null;
  }

  return mapTemplateRowToWorkoutTemplate(data);
}

const serializeTemplateContent = (template: WorkoutTemplate) => ({
  exercises: template.exercises,
  workoutDays: template.workoutDays,
  category: template.category,
  difficulty: template.difficulty,
  duration: template.duration,
  isPublic: template.isPublic ?? false,
  timesUsed: template.timesUsed ?? 0,
});

export async function createTemplate(
  teacherId: string,
  template: Omit<WorkoutTemplate, 'id' | 'createdAt' | 'teacherId' | 'timesUsed'> & {
    timesUsed?: number;
  }
): Promise<WorkoutTemplate> {
  const payload: TemplateInsert = {
    name: template.name,
    description: template.description,
    teacher_id: teacherId,
    exercises: serializeTemplateContent({
      ...template,
      teacherId,
      timesUsed: template.timesUsed ?? 0,
      id: '',
      createdAt: new Date().toISOString(),
    }),
  };

  const { data, error } = await supabase
    .from('templates')
    .insert(payload)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return mapTemplateRowToWorkoutTemplate(data);
}

export async function updateTemplate(
  id: string,
  template: WorkoutTemplate
): Promise<WorkoutTemplate> {
  const partial: TemplateUpdate = {
    name: template.name,
    description: template.description,
    exercises: serializeTemplateContent(template),
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('templates')
    .update(partial)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return mapTemplateRowToWorkoutTemplate(data);
}

export async function deleteTemplate(id: string) {
  const { error } = await supabase
    .from('templates')
    .delete()
    .eq('id', id);

  if (error) {
    throw error;
  }
}

export async function incrementTemplateUsage(id: string): Promise<void> {
  const { data, error } = await supabase
    .from('templates')
    .select('exercises')
    .eq('id', id)
    .single();

  if (error) {
    throw error;
  }

  const parsed = parseTemplateContent(data?.exercises);
  const updatedTimesUsed = (parsed.timesUsed ?? 0) + 1;

  const { error: updateError } = await supabase
    .from('templates')
    .update({
      exercises: {
        ...parsed,
        timesUsed: updatedTimesUsed,
      },
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (updateError) {
    throw updateError;
  }
}
