"use client";
import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useParams } from 'next/navigation';
import { fetchWorkoutById, updateWorkoutExercises } from '@/lib/workouts';
import { Workout } from '@/types/index';
import DashboardLayout from '@/components/DashboardLayout';
import toast from 'react-hot-toast';
import { FaPlay, FaCheck, FaPause, FaWeight, FaYoutube } from 'react-icons/fa';
import { FiClock, FiCheckCircle } from 'react-icons/fi';

export default function StudentWorkoutDetailPage() {
  const params = useParams();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [timerActive, setTimerActive] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerDuration, setTimerDuration] = useState(60);
  const [currentSeries, setCurrentSeries] = useState<Record<string, number>>({});
  const [personalWeights, setPersonalWeights] = useState<Record<string, string>>({});
  const [portalReady, setPortalReady] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    async function load() {
      if (!params.id || typeof params.id !== 'string') return;
      setLoading(true);
      try {
        const data = await fetchWorkoutById(params.id);
        setWorkout(data);
        
        // Carregar pesos salvos do localStorage
        const savedWeights = localStorage.getItem(`workout-${params.id}-weights`);
        if (savedWeights) {
          setPersonalWeights(JSON.parse(savedWeights));
        }
        
        // Inicializar séries em 0
        if (data) {
          const initialSeries: Record<string, number> = {};
          data.exercises.forEach(ex => {
            initialSeries[ex.id] = 0;
          });
          setCurrentSeries(initialSeries);
        }
      } catch (e) {
        console.error('Erro ao carregar treino:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id]);

  useEffect(() => {
    // Limpar timer ao desmontar
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const normalizeExercise = (exercise: Workout['exercises'][number]) => {
    const anyExercise = exercise as any;
    const series = Number(anyExercise.series ?? anyExercise.sets ?? 1) || 1;
    const repetitions = anyExercise.repetitions ?? anyExercise.reps ?? '';
    const restSeconds = Number(
      anyExercise.restSeconds ??
      (typeof anyExercise.rest === 'string' ? parseInt(anyExercise.rest.replace(/\D/g, '')) : anyExercise.rest)
    );
    const restLabel = anyExercise.rest ?? (Number.isFinite(restSeconds) ? `${restSeconds}s` : '60s');
    const muscleGroups = Array.isArray(anyExercise.muscleGroups)
      ? anyExercise.muscleGroups
      : anyExercise.muscleGroup
        ? [anyExercise.muscleGroup]
        : [];
    const weight = anyExercise.weight ?? '';
    return {
      series,
      repetitions,
      restSeconds: Number.isFinite(restSeconds) ? restSeconds : 60,
      restLabel,
      muscleGroups,
      weight
    };
  };

  const startTimer = (exerciseId: string, restTime: number = 60) => {
    // Parar timer anterior se existir
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setTimerActive(exerciseId);
    setTimeLeft(restTime);
    setTimerDuration(restTime);

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setTimerActive(null);
          toast.success('Descanso finalizado! Próxima série! 💪', {
            duration: 3000,
            icon: '⏰'
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      setTimerActive(null);
    }
  };

  const completeSeries = (exerciseId: string, restTime: string | undefined, restSeconds?: number) => {
    const newCount = (currentSeries[exerciseId] || 0) + 1;
    setCurrentSeries(prev => ({ ...prev, [exerciseId]: newCount }));
    
    const exercise = workout?.exercises.find(ex => ex.id === exerciseId);
    const totalSeries = Math.max(1, Number((exercise as any)?.series ?? (exercise as any)?.sets ?? 1) || 1);
    
    if (newCount >= totalSeries) {
      toast.success('Séries concluídas! Finalize o exercício. 💪');
    } else {
      toast.success(`Série ${newCount}/${totalSeries} concluída!`);
    }

    // Iniciar timer de descanso
    const restFromString = restTime ? parseInt(restTime.replace(/\D/g, '')) : NaN;
    const rest = Number.isFinite(restSeconds) ? restSeconds : (Number.isFinite(restFromString) ? restFromString : 60);
    startTimer(exerciseId, rest);
  };

  const updatePersonalWeight = (exerciseId: string, weight: string) => {
    const updated = { ...personalWeights, [exerciseId]: weight };
    setPersonalWeights(updated);
    
    // Salvar no localStorage
    if (params.id) {
      localStorage.setItem(`workout-${params.id}-weights`, JSON.stringify(updated));
    }
    
    toast.success('Carga atualizada! 💪');
  };

  const completeExercise = async (exerciseId: string) => {
    if (!workout) return;
    const updated = workout.exercises.map(ex =>
      ex.id === exerciseId ? { ...ex, completed: true } : ex
    );
    setWorkout({ ...workout, exercises: updated });

    try {
      await updateWorkoutExercises(workout.id, updated);
      toast.success('Exercício concluído! 💪');
    } catch (error) {
      console.error('Erro ao atualizar treino:', error);
      toast.error('Não foi possível salvar o progresso agora.');
    }
  };

  const getYouTubeEmbedUrl = (url: string) => {
    if (!url) return null;
    
    // Extrair ID do YouTube de vários formatos
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s]+)/,
      /youtube\.com\/v\/([^&\s]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return `https://www.youtube.com/embed/${match[1]}`;
      }
    }
    
    return null;
  };

  const completedCount = workout?.exercises.filter(ex => ex.completed).length || 0;
  const totalCount = workout?.exercises.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (loading) {
    return (
      <DashboardLayout userRole="student">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Carregando treino...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!workout) {
    return (
      <DashboardLayout userRole="student">
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
          <h3 className="text-xl font-bold text-red-400 mb-2">Treino não encontrado</h3>
          <p className="text-gray-400">O treino que você procura não existe ou foi removido.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        {/* Header do Treino */}
        <div className="bg-gradient-to-r from-gymGray-800 to-gymGray-700 rounded-xl p-6 border border-gymGray-600">
          <h2 className="text-3xl font-bold text-white mb-2">{workout.title}</h2>
          <p className="text-gray-300 mb-4">{workout.description}</p>
          
          {/* Barra de Progresso */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-300 font-semibold">Progresso do treino</span>
              <span className="text-lime-400 font-bold">{completedCount}/{totalCount} exercícios</span>
            </div>
            <div className="w-full bg-gymGray-900 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-lime-500 to-lime-400 h-3 rounded-full transition-all duration-500 shadow-lg shadow-lime-500/50"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Lista de Exercícios */}
        <div className="space-y-6">
          {workout.exercises.map((exercise, idx) => {
            const currentSeriesCount = currentSeries[exercise.id] || 0;
            const normalized = normalizeExercise(exercise);
            const totalSeries = normalized.series;
            const isTimerRunning = timerActive === exercise.id;
            const youtubeUrl = exercise.videoUrl ? getYouTubeEmbedUrl(exercise.videoUrl) : null;
            const personalWeight = personalWeights[exercise.id];
            const displayWeight = personalWeight || normalized.weight || '';

            return (
              <div 
                key={exercise.id || idx} 
                className={`bg-gradient-to-br rounded-2xl p-6 border-2 transition-all duration-300 ${
                  exercise.completed 
                    ? 'from-green-900/30 to-green-800/20 border-green-500/50' 
                    : 'from-gymGray-800 to-gymGray-700 border-gymGray-600 hover:border-lime-500/50'
                }`}
              >
                {/* Cabeçalho do Exercício */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-lime-500 text-black font-bold w-8 h-8 rounded-full flex items-center justify-center text-sm">
                        {idx + 1}
                      </span>
                      <h3 className="font-bold text-xl text-white">{exercise.name}</h3>
                      {exercise.completed && (
                        <FiCheckCircle className="text-green-400 w-6 h-6" />
                      )}
                    </div>
                    
                    {/* Grupos Musculares */}
                    {normalized.muscleGroups.length > 0 && (
                      <div className="flex gap-2 mb-3">
                        {normalized.muscleGroups.map((muscle, i) => (
                          <span key={i} className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full">
                            {muscle}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Informações do Exercício */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div className="bg-gymGray-900/50 rounded-lg p-3">
                        <div className="text-gray-400 text-xs mb-1">Séries</div>
                        <div className="text-white font-bold text-lg">{currentSeriesCount}/{totalSeries}</div>
                      </div>
                      
                      <div className="bg-gymGray-900/50 rounded-lg p-3">
                        <div className="text-gray-400 text-xs mb-1">Repetições</div>
                        <div className="text-white font-bold text-lg">{normalized.repetitions}</div>
                      </div>
                      
                      <div className="bg-gymGray-900/50 rounded-lg p-4 border-2 border-dashed border-lime-500/30 hover:border-lime-500/60 transition-colors">
                        <div className="text-gray-400 text-xs mb-1 flex items-center gap-2">
                          <FaWeight className="text-lime-400 w-3 h-3" />
                          Carga (clique para editar)
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={displayWeight}
                            onChange={(e) => updatePersonalWeight(exercise.id, e.target.value)}
                            placeholder="Ex: 20kg"
                            className="w-full bg-gymGray-800 text-white font-bold text-lg px-3 py-2 rounded outline-none border-2 border-transparent focus:border-lime-500 focus:bg-gymGray-700 transition-colors"
                            disabled={exercise.completed}
                          />
                        </div>
                        <div className="text-xs text-lime-400/60 mt-1">✏️ Ajuste sua carga aqui</div>
                      </div>
                      
                      <div className="bg-gymGray-900/50 rounded-lg p-3">
                        <div className="text-gray-400 text-xs mb-1">Descanso</div>
                        <div className="text-white font-bold text-lg flex items-center gap-1">
                          <FiClock className="w-4 h-4" />
                          {normalized.restLabel}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vídeo do YouTube */}
                {youtubeUrl && (
                  <div className="mb-4 rounded-xl overflow-hidden border-2 border-gymGray-600">
                    <div className="relative" style={{ paddingBottom: '56.25%', height: 0 }}>
                      <iframe
                        src={youtubeUrl}
                        className="absolute top-0 left-0 w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={exercise.name}
                      ></iframe>
                    </div>
                    <div className="bg-red-600/20 px-3 py-2 flex items-center gap-2 text-sm">
                      <FaYoutube className="text-red-500 w-5 h-5" />
                      <span className="text-gray-300">Vídeo demonstrativo</span>
                    </div>
                  </div>
                )}

                {/* Timer de Descanso */}
                {isTimerRunning && (
                  <div className="mb-4 bg-lime-500/10 border-2 border-lime-500 rounded-xl p-4 hidden lg:block">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FiClock className="w-6 h-6 text-lime-400 animate-pulse" />
                        <div>
                          <div className="text-sm text-gray-300">Tempo de descanso</div>
                          <div className="text-3xl font-bold text-lime-400">{timeLeft}s</div>
                        </div>
                      </div>
                      <button
                        onClick={pauseTimer}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <FaPause /> Pausar
                      </button>
                    </div>
                    <div className="mt-3 w-full bg-gymGray-900 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-lime-500 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${timerDuration > 0 ? ((timerDuration - timeLeft) / timerDuration) * 100 : 0}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Notas */}
                {exercise.notes && (
                  <div className="mb-4 bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                    <div className="text-xs text-blue-300 mb-1">📝 Observações</div>
                    <p className="text-sm text-gray-300 italic">{exercise.notes}</p>
                  </div>
                )}

                {/* Botões de Ação */}
                <div className="flex gap-3">
                  {!exercise.completed ? (
                    <>
                      <button
                        onClick={() => completeSeries(exercise.id, (exercise as any).rest, normalized.restSeconds)}
                        disabled={isTimerRunning}
                        className={`flex-1 py-3 rounded-xl font-bold text-lg transition-all duration-300 ${
                          isTimerRunning
                            ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-lime-500 to-lime-600 text-black hover:from-lime-400 hover:to-lime-500 shadow-lg shadow-lime-500/30 hover:scale-105'
                        }`}
                      >
                        {currentSeriesCount === 0 ? 'Iniciar Série' : `Série ${currentSeriesCount + 1}/${totalSeries}`}
                      </button>
                      
                      {currentSeriesCount > 0 && (
                        <button
                          onClick={() => completeExercise(exercise.id)}
                          className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all hover:scale-105"
                        >
                          ✓ Finalizar
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="flex-1 py-3 bg-gradient-to-r from-green-600 to-green-700 rounded-xl text-center font-bold text-white flex items-center justify-center gap-2">
                      <FaCheck /> Exercício Concluído
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Mensagem de Conclusão */}
        {progress === 100 && (
          <div className="bg-gradient-to-r from-lime-500/20 to-green-500/20 border-2 border-lime-500 rounded-2xl p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-3xl font-bold text-lime-400 mb-2">Parabéns!</h3>
            <p className="text-gray-300 text-lg">Você completou todos os exercícios do treino!</p>
            <p className="text-gray-400 mt-2">Continue assim e alcance seus objetivos! 💪</p>
          </div>
        )}
      </div>

      {portalReady && timerActive && createPortal(
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center px-6 lg:hidden">
          <div className="w-full max-w-sm bg-gymGray-900/90 border border-gymGray-600 rounded-2xl p-8 flex flex-col items-center gap-6 text-center">
            <div className="text-gray-300 text-sm">Tempo de descanso</div>
            <div className="w-44 h-44 rounded-full border-4 border-lime-500 flex items-center justify-center text-lime-400 text-5xl font-bold">
              {timeLeft}s
            </div>
            <div className="w-full bg-gymGray-800 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-lime-500 h-2 rounded-full transition-all duration-1000"
                style={{ width: `${timerDuration > 0 ? ((timerDuration - timeLeft) / timerDuration) * 100 : 0}%` }}
              ></div>
            </div>
            <button
              onClick={pauseTimer}
              className="w-full px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl flex items-center justify-center gap-2 text-lg"
            >
              <FaPause /> Pausar
            </button>
          </div>
        </div>,
        document.body
      )}
    </DashboardLayout>
  );
}