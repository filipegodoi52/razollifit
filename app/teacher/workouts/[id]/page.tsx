"use client";
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Workout, Exercise } from '@/types/index';
import DashboardLayout from '@/components/DashboardLayout';
import toast from 'react-hot-toast';
import { FaEdit, FaTrash, FaPlay } from 'react-icons/fa';

export default function WorkoutDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!params.id || typeof params.id !== 'string' || !db) return;
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, 'workouts', params.id));
        if (snap.exists()) {
          setWorkout({ id: snap.id, ...(snap.data() as any) });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id]);

  const deleteWorkout = async () => {
    if (!workout?.id || !confirm('Deletar este treino?') || !db) return;
    try {
      await deleteDoc(doc(db, 'workouts', workout.id));
      toast.success('Treino deletado');
      router.push('/teacher/workouts');
    } catch (e) {
      toast.error('Erro ao deletar treino');
    }
  };

  const toggleExerciseComplete = async (exerciseId: string, completed: boolean) => {
    if (!workout || !db) return;
    try {
      const updated = workout.exercises.map(ex => 
        ex.id === exerciseId ? { ...ex, completed } : ex
      );
      await updateDoc(doc(db, 'workouts', workout.id), { exercises: updated });
      setWorkout({ ...workout, exercises: updated });
      toast.success(completed ? 'Exercício concluído' : 'Exercício desmarcado');
    } catch (e) {
      toast.error('Erro ao atualizar exercício');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div>Carregando treino...</div>
      </DashboardLayout>
    );
  }

  if (!workout) {
    return (
      <DashboardLayout>
        <div>Treino não encontrado</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{workout.title}</h2>
            <p className="text-gray-400">{workout.description}</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-1 bg-blue-600 rounded">
              <FaEdit /> Editar
            </button>
            <button 
              onClick={deleteWorkout}
              className="flex items-center gap-2 px-3 py-1 bg-red-600 rounded"
            >
              <FaTrash /> Deletar
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {workout.exercises.map((exercise, idx) => (
            <div key={exercise.id || idx} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg">{exercise.name}</h3>
                    {exercise.completed && (
                      <span className="text-xs bg-green-600 px-2 py-1 rounded">Concluído</span>
                    )}
                  </div>
                  <div className="text-gray-400 mt-1">
                    {exercise.sets} séries × {exercise.reps} repetições
                    {exercise.restSeconds && ` • ${exercise.restSeconds}s descanso`}
                  </div>
                  {exercise.notes && (
                    <p className="text-sm text-gray-300 mt-2">{exercise.notes}</p>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  {exercise.mediaUrl && (
                    <a 
                      href={exercise.mediaUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-1 px-3 py-1 bg-lime-500 text-black rounded text-sm"
                    >
                      <FaPlay /> Ver
                    </a>
                  )}
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={exercise.completed || false}
                      onChange={e => toggleExerciseComplete(exercise.id, e.target.checked)}
                    />
                    <span className="text-sm">Concluído</span>
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}