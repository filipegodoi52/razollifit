"use client";
import { safeStorage } from '@/lib/storage';
import { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { Workout, User as AppUser } from '../../types';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/context/AuthProvider';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FiAlertCircle, FiCheckCircle, FiFileText } from 'react-icons/fi';

export default function StudentPage() {
  const { user } = useAuth();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);

  useEffect(() => {
    loadUserData();
    load();
  }, [user]);

  const loadUserData = () => {
    const authUser = safeStorage.getItem('auth-user');
    if (authUser) {
      setCurrentUser(JSON.parse(authUser));
    }
  };

  async function load() {
    if (!user || !db) return;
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

  const markComplete = async (exerciseId: string) => {
    try {
      // For now, mark locally and show toast. Implement server-side update later.
      toast.success('Exercício marcado como concluído');
    } catch (e) {
      toast.error('Erro ao marcar como concluído');
    }
  };

  const hasAnamnese = currentUser?.anamnese !== undefined;

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Seu Treino</h2>

        {/* Alerta de Anamnese */}
        {!hasAnamnese && (
          <div className="card bg-orange-500/10 border-orange-500/30">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-orange-400 mb-2">
                  ⚠️ Questionário de Anamnese Pendente
                </h3>
                <p className="text-gray-300 mb-3">
                  Para sua segurança e para que seu professor possa criar treinos adequados ao seu perfil, 
                  é necessário preencher o questionário de anamnese.
                </p>
                <Link href="/student/anamnese" className="btn-primary inline-flex items-center gap-2">
                  <FiFileText className="w-5 h-5" />
                  Preencher Anamnese
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Confirmação se já preencheu */}
        {hasAnamnese && (
          <div className="card bg-green-500/10 border-green-500/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FiCheckCircle className="w-6 h-6 text-green-400" />
                <div>
                  <h3 className="text-white font-medium">Anamnese Completa</h3>
                  <p className="text-gray-400 text-sm">
                    Preenchida em {new Date(currentUser.anamnese!.completedAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
              <Link href="/student/anamnese" className="btn-secondary text-sm">
                Ver Detalhes
              </Link>
            </div>
          </div>
        )}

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
