'use client';
import { safeStorage } from '@/lib/storage';
import { Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import WorkoutBuilder, { Workout } from '@/components/WorkoutBuilder';
import { useAuth } from '@/context/AuthProvider';
import { toast } from 'react-hot-toast';

function NewWorkoutContent() {
  const router = useRouter();
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const templateId = searchParams.get('templateId');

  const handleSaveWorkout = (workout: Omit<Workout, 'id' | 'createdAt'>) => {
    // TODO: Integrar com sistema de backend
    const fullWorkout: Workout = {
      ...workout,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      teacherId: user?.uid || 'demo-teacher'
    };
    
    // Se veio de um template, incrementar contador
    if (templateId) {
      const templates = JSON.parse(safeStorage.getItem('workout-templates') || '[]');
      const template = templates.find((t: any) => t.id === templateId);
      if (template) {
        template.timesUsed = (template.timesUsed || 0) + 1;
        safeStorage.setItem('workout-templates', JSON.stringify(templates));
      }
    }
    
    console.log('Treino criado:', fullWorkout);
    
    // Salvar no localStorage por enquanto
    const savedWorkouts = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
    savedWorkouts.push(fullWorkout);
    safeStorage.setItem('teacher-workouts', JSON.stringify(savedWorkouts));
    
    toast.success('Treino criado com sucesso!');
    
    // Redirecionar para a lista de treinos
    router.push('/teacher/workouts');
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <DashboardLayout userRole="teacher">
      <WorkoutBuilder 
        onSave={handleSaveWorkout}
        onCancel={handleCancel}
      />
    </DashboardLayout>
  );
}

export default function NewWorkoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Carregando...</div>
    </div>}>
      <NewWorkoutContent />
    </Suspense>
  );
}
