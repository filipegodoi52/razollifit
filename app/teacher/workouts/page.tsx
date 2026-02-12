"use client";
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Workout, User } from '../../../types';
import DashboardLayout from '@/components/DashboardLayout';
import { fetchWorkoutsByTeacher } from '@/lib/workouts';
import { fetchStudents } from '@/lib/members';
import { useAuth } from '@/context/AuthProvider';
import { safeStorage } from '@/lib/storage';
import { toast } from 'react-hot-toast';

export default function TeacherWorkouts() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const workoutsByStudent = workouts.reduce<Record<string, Workout[]>>((acc, workout) => {
    const key = workout.studentId ?? 'unassigned';
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(workout);
    return acc;
  }, {});

  const loadWorkouts = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const [remoteWorkouts, remoteStudents] = await Promise.all([
        fetchWorkoutsByTeacher(user.uid),
        fetchStudents()
      ]);

      setWorkouts(remoteWorkouts);
      setStudents(remoteStudents);

      safeStorage.setItem('teacher-workouts', JSON.stringify(remoteWorkouts));
      safeStorage.setItem('all-students', JSON.stringify(remoteStudents));
    } catch (error) {
      console.error('Erro ao carregar treinos:', error);
      toast.error('Não foi possível carregar os treinos. Exibindo dados em cache.');

      try {
        const cachedWorkouts = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
        const cachedStudents = JSON.parse(safeStorage.getItem('all-students') || '[]');
        setWorkouts(cachedWorkouts);
        setStudents(cachedStudents);
      } catch (cacheError) {
        console.error('Erro ao carregar treinos do cache:', cacheError);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    void loadWorkouts();
  }, [loadWorkouts]);

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Treinos</h2>
          <Link href="/teacher/workouts/new" className="btn-primary">+ Novo Treino</Link>
        </div>

        {loading ? (
          <div>Carregando treinos...</div>
        ) : (
          <div className="space-y-4">
            {Object.entries(workoutsByStudent).map(([studentId, studentWorkouts]) => {
              const studentName = studentId === 'unassigned'
                ? 'Não atribuído'
                : (students.find(st => st.uid === studentId)?.name ?? studentId);

              return (
                <div key={studentId} className="card">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-lg">{studentName}</div>
                      <div className="text-sm text-gray-400">{studentWorkouts.length} treino(s)</div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {studentWorkouts.map(workout => (
                      <div key={workout.id} className="flex items-center justify-between p-3 bg-gray-800 rounded">
                        <div>
                          <div className="font-medium">{workout.title}</div>
                          <div className="text-sm text-gray-500">{workout.description}</div>
                        </div>
                        <Link href={`/teacher/workouts/${workout.id}`} className="px-3 py-1 bg-gray-700 rounded text-sm">Abrir</Link>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
