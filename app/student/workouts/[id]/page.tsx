"use client";
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Workout } from '@/types/index';
import DashboardLayout from '@/components/DashboardLayout';
import toast from 'react-hot-toast';
import { FaPlay, FaCheck } from 'react-icons/fa';

export default function StudentWorkoutDetailPage() {
  const params = useParams();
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

  const completeExercise = async (exerciseId: string) => {
    if (!workout || !db) return;
    try {
      const updated = workout.exercises.map(ex => 
        ex.id === exerciseId ? { ...ex, completed: true } : ex
      );
      await updateDoc(doc(db, 'workouts', workout.id), { exercises: updated });
      setWorkout({ ...workout, exercises: updated });
      toast.success('Exercício concluído! 💪');
    } catch (e) {
      toast.error('Erro ao marcar exercício');
    }
  };

  const completedCount = workout?.exercises.filter(ex => ex.completed).length || 0;
  const totalCount = workout?.exercises.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (loading) {
    return (
      <DashboardLayout userRole="student">
        <div>Carregando treino...</div>
      </DashboardLayout>
    );
  }

  if (!workout) {
    return (
      <DashboardLayout userRole="student">
        <div>Treino não encontrado</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">{workout.title}</h2>
          <p className="text-gray-400">{workout.description}</p>
          
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-1">
              <span>Progresso do treino</span>
              <span>{completedCount}/{totalCount} exercícios</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-lime-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {workout.exercises.map((exercise, idx) => (
            <div key={exercise.id || idx} className={`card ${exercise.completed ? 'bg-green-900/20 border-green-500/30' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-semibold text-lg">{exercise.name}</h3>
                    {exercise.completed && (
                      <FaCheck className="text-green-500" />
                    )}
                  </div>
                  <div className="text-gray-400 mt-1 text-lg">
                    {exercise.sets} séries × {exercise.reps} repetições
                  </div>
                  {exercise.restSeconds && (
                    <div className="text-gray-500 text-sm">
                      Descanso: {exercise.restSeconds}s
                    </div>
                  )}
                  {exercise.notes && (
                    <p className="text-sm text-gray-300 mt-2 italic">{exercise.notes}</p>
                  )}
                </div>
                
                <div className="flex flex-col gap-2">
                  {exercise.mediaUrl && (
                    <a 
                      href={exercise.mediaUrl} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-1 px-4 py-2 bg-gray-700 rounded text-sm hover:bg-gray-600 transition"
                    >
                      <FaPlay /> Ver demo
                    </a>
                  )}
                  
                  {!exercise.completed ? (
                    <button
                      onClick={() => completeExercise(exercise.id)}
                      className="px-4 py-2 bg-lime-500 text-black rounded font-semibold hover:bg-lime-600 transition"
                    >
                      Concluir
                    </button>
                  ) : (
                    <div className="px-4 py-2 bg-green-600 rounded text-center">
                      ✓ Concluído
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {progress === 100 && (
          <div className="card bg-lime-500/20 border-lime-500/50 text-center">
            <h3 className="text-xl font-bold text-lime-500">🎉 Parabéns!</h3>
            <p className="text-gray-300 mt-2">Você completou todos os exercícios do treino!</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}