"use client";
import { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { Workout } from '../../types';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/context/AuthProvider';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function StudentPage() {
  const { user } = useAuth();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      setLoading(true);
      try {
        const q = query(collection(db, 'workouts'), where('studentId', '==', user.uid), orderBy('createdAt', 'desc'), limit(1));
        const snaps = await getDocs(q);
        if (!snaps.empty) {
          const d = snaps.docs[0];
          setWorkout({ id: d.id, ...(d.data() as any) });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const markComplete = async (exerciseId: string) => {
    try {
      // For now, mark locally and show toast. Implement server-side update later.
      toast.success('Exercício marcado como concluído');
    } catch (e) {
      toast.error('Erro ao marcar como concluído');
    }
  };

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Seu Treino</h2>

        {loading ? (
          <div>Carregando...</div>
        ) : workout ? (
          <div className="card">
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold text-lg">{workout.title}</div>
                <div className="text-sm text-gray-400">Professor: {workout.teacherId}</div>
              </div>
              <Link href={`/student/workouts/${workout.id}`} className="px-3 py-1 bg-gray-700 rounded text-sm">Detalhes</Link>
            </div>

            <div className="mt-4 space-y-3">
              {workout.exercises.map((ex: any) => (
                <div key={ex.id} className="p-3 bg-gray-800 rounded flex justify-between items-center">
                  <div>
                    <div className="font-medium">{ex.name}</div>
                    <div className="text-sm text-gray-400">{ex.sets} x {ex.reps}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {ex.mediaUrl && <a href={ex.mediaUrl} target="_blank" rel="noreferrer" className="text-lime-500">Ver</a>}
                    <button onClick={() => markComplete(ex.id)} className="px-3 py-1 bg-lime-500 text-black rounded">Concluir</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card">Nenhum treino disponível. Aguarde seu professor.</div>
        )}
      </div>
    </DashboardLayout>
  );
}
