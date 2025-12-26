"use client";
import { safeStorage } from '@/lib/storage';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Workout, User } from '../../../types';
import DashboardLayout from '@/components/DashboardLayout';

export default function TeacherWorkouts() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    try {
      const savedWorkouts = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
      const savedStudents = JSON.parse(safeStorage.getItem('all-students') || '[]');
      setWorkouts(savedWorkouts);
      setStudents(savedStudents);
    } catch (e) {
      console.error('Erro carregando treinos locais', e);
      setWorkouts([]);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workouts.map(w => (
              <div key={w.id} className="card">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-lg">{(w as any).name || (w as any).title}</div>
                    <div className="text-sm text-gray-400">
                      Alvos: {w.assignedMemberIds && w.assignedMemberIds.length > 0 ? (
                        w.assignedMemberIds.map((id: string) => {
                          const s = students.find(st => st.uid === id);
                          return s ? s.name : id;
                        }).join(', ')
                      ) : w.studentId ? w.studentId : 'Não atribuído'}
                    </div>
                    <div className="text-sm text-gray-500 mt-2">{w.description}</div>
                  </div>
                  <div>
                    <Link href={`/teacher/workouts/${w.id}`} className="px-3 py-1 bg-gray-700 rounded text-sm">Abrir</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
