'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import WorkoutBuilder, { Workout } from '@/components/WorkoutBuilder';
import { useAuth } from '@/context/AuthProvider';

export default function NewWorkoutPage() {
  const router = useRouter();
  const { user } = useAuth();

  const handleSaveWorkout = (workout: Omit<Workout, 'id' | 'createdAt'>) => {
    // TODO: Integrar com sistema de backend
    const fullWorkout: Workout = {
      ...workout,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      teacherId: user?.uid || 'demo-teacher'
    };
    
    console.log('Treino criado:', fullWorkout);
    
    // Salvar no localStorage por enquanto
    const savedWorkouts = JSON.parse(localStorage.getItem('teacher-workouts') || '[]');
    savedWorkouts.push(fullWorkout);
    localStorage.setItem('teacher-workouts', JSON.stringify(savedWorkouts));
    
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
