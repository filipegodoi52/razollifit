import type { PostgrestError } from '@supabase/supabase-js';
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

export async function fetchLatestWorkoutForStudent(studentId: string): Promise<Workout | null> {
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(1)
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

  return mapWorkoutRowToWorkout(data);
}

export async function fetchWorkoutsForStudent(studentId: string): Promise<Workout[]> {
  // 🔥 Modo Local - Retornar treinos mock
  if (studentId.startsWith('local-')) {
    const mockWorkouts: Workout[] = [
      {
        id: 'mock-workout-1',
        title: 'Treino A - Peito e Tríceps',
        description: 'Treino focado em hipertrofia de peito e tríceps',
        studentId: studentId,
        teacherId: 'local-teacher',
        createdAt: new Date().toISOString(),
        exercises: [
          {
            id: 'ex-1',
            name: 'Supino Reto',
            series: 4,
            repetitions: '10-12',
            weight: '60kg',
            rest: '90s',
            muscleGroups: ['Peitoral'],
            completed: false,
            videoUrl: 'https://www.youtube.com/watch?v=rT7DgCr-3pg',
            notes: 'Manter os cotovelos a 45 graus do corpo'
          },
          {
            id: 'ex-2',
            name: 'Supino Inclinado com Halteres',
            series: 3,
            repetitions: '12',
            weight: '24kg cada',
            rest: '60s',
            muscleGroups: ['Peitoral'],
            completed: false,
            videoUrl: 'https://www.youtube.com/watch?v=8iPEnn-ltC8',
            notes: 'Banco inclinado a 30-45 graus'
          },
          {
            id: 'ex-3',
            name: 'Crucifixo',
            series: 3,
            repetitions: '15',
            weight: '12kg cada',
            rest: '60s',
            muscleGroups: ['Peitoral'],
            completed: false,
            videoUrl: 'https://youtu.be/eozdVDA78K0'
          },
          {
            id: 'ex-4',
            name: 'Tríceps Pulley',
            series: 3,
            repetitions: '12-15',
            weight: '30kg',
            rest: '45s',
            muscleGroups: ['Tríceps'],
            completed: false,
            videoUrl: 'https://www.youtube.com/watch?v=2-LAMcpzODU'
          },
          {
            id: 'ex-5',
            name: 'Tríceps Testa',
            series: 3,
            repetitions: '12',
            weight: '20kg',
            rest: '45s',
            muscleGroups: ['Tríceps'],
            completed: false,
            videoUrl: 'https://www.youtube.com/watch?v=d_KZxkY_0cM'
          }
        ]
      },
      {
        id: 'mock-workout-2',
        title: 'Treino B - Costas e Bíceps',
        description: 'Treino focado em hipertrofia de costas e bíceps',
        studentId: studentId,
        teacherId: 'local-teacher',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        exercises: [
          {
            id: 'ex-6',
            name: 'Barra Fixa',
            series: 4,
            repetitions: 'Máximo',
            weight: 'Peso corporal',
            rest: '90s',
            muscleGroups: ['Dorsais'],
            completed: false
          },
          {
            id: 'ex-7',
            name: 'Remada Curvada',
            series: 4,
            repetitions: '10-12',
            weight: '50kg',
            rest: '60s',
            muscleGroups: ['Dorsais'],
            completed: false
          },
          {
            id: 'ex-8',
            name: 'Pulley Frente',
            series: 3,
            repetitions: '12',
            weight: '45kg',
            rest: '60s',
            muscleGroups: ['Dorsais'],
            completed: false
          },
          {
            id: 'ex-9',
            name: 'Rosca Direta',
            series: 3,
            repetitions: '12',
            weight: '15kg',
            rest: '45s',
            muscleGroups: ['Bíceps'],
            completed: false
          },
          {
            id: 'ex-10',
            name: 'Rosca Martelo',
            series: 3,
            repetitions: '12',
            weight: '12kg cada',
            rest: '45s',
            muscleGroups: ['Bíceps'],
            completed: false
          }
        ]
      },
      {
        id: 'mock-workout-3',
        title: 'Treino C - Pernas',
        description: 'Treino completo de membros inferiores',
        studentId: studentId,
        teacherId: 'local-teacher',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        exercises: [
          {
            id: 'ex-11',
            name: 'Agachamento Livre',
            series: 4,
            repetitions: '10-12',
            weight: '80kg',
            rest: '120s',
            muscleGroups: ['Quadríceps', 'Glúteos'],
            completed: false
          },
          {
            id: 'ex-12',
            name: 'Leg Press 45°',
            series: 4,
            repetitions: '15',
            weight: '180kg',
            rest: '90s',
            muscleGroups: ['Quadríceps', 'Glúteos'],
            completed: false
          },
          {
            id: 'ex-13',
            name: 'Cadeira Extensora',
            series: 3,
            repetitions: '15',
            weight: '40kg',
            rest: '60s',
            muscleGroups: ['Quadríceps'],
            completed: false
          },
          {
            id: 'ex-14',
            name: 'Mesa Flexora',
            series: 3,
            repetitions: '12',
            weight: '35kg',
            rest: '60s',
            muscleGroups: ['Posteriores de Coxa'],
            completed: false
          },
          {
            id: 'ex-15',
            name: 'Panturrilha em Pé',
            series: 4,
            repetitions: '20',
            weight: '80kg',
            rest: '45s',
            muscleGroups: ['Panturrilhas'],
            completed: false
          }
        ]
      }
    ];
    
    return mockWorkouts;
  }
  
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapWorkoutRowToWorkout);
}

export async function fetchWorkoutById(id: string): Promise<Workout | null> {
  // 🔥 Modo Local - Retornar workout mock
  if (id.startsWith('mock-workout-')) {
    const mockWorkouts = await fetchWorkoutsForStudent('local-student-1');
    return mockWorkouts.find(w => w.id === id) || null;
  }
  
  const { data, error } = await supabase
    .from('workouts')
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

  return mapWorkoutRowToWorkout(data);
}

export async function updateWorkoutExercises(id: string, exercises: Workout['exercises']): Promise<void> {
  // 🔥 Modo Local - Simular update (não faz nada, apenas retorna sucesso)
  if (id.startsWith('mock-workout-')) {
    console.log('✅ Modo local: Exercício atualizado (simulado)', { id, exercises });
    return Promise.resolve();
  }
  
  const { error } = await supabase
    .from('workouts')
    .update({
      exercises: exercises ?? [],
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    throw error;
  }
}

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
