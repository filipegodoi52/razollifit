"use client";
import { safeStorage } from '@/lib/storage';
import { useCallback, useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { fetchWorkoutsForStudent, updateWorkoutExercises } from '@/lib/workouts';
import { createWorkoutHistory } from '@/lib/progress';
import { Workout, User as AppUser } from '../../types';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/context/AuthProvider';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { FiAlertCircle, FiCheckCircle, FiFileText, FiClock } from 'react-icons/fi';
import { FaWeight, FaPause, FaYoutube } from 'react-icons/fa';

export default function StudentPage() {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [timerActive, setTimerActive] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentSeries, setCurrentSeries] = useState<Record<string, number>>({});
  const [personalWeights, setPersonalWeights] = useState<Record<string, string>>({});
  const [nextSeriesReady, setNextSeriesReady] = useState<Record<string, boolean>>({});
  const [workoutStartTime, setWorkoutStartTime] = useState<number | null>(null);
  const [workoutElapsed, setWorkoutElapsed] = useState(0);
  const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false);
  const [activeWorkoutId, setActiveWorkoutId] = useState<string | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const workoutTimerRef = useRef<NodeJS.Timeout | null>(null);

  const normalizeExercise = (exercise: Workout['exercises'][number], fallbackId: string) => {
    const anyExercise = exercise as any;
    const id = anyExercise.id || anyExercise.exercise?.id || fallbackId;
    const name = anyExercise.name || anyExercise.exercise?.name || 'Exercício';
    const series = Number(anyExercise.series ?? anyExercise.sets ?? 1) || 1;
    const repetitions = anyExercise.repetitions ?? anyExercise.reps ?? '';
    const restSeconds = Number(
      anyExercise.restSeconds ??
      (typeof anyExercise.rest === 'string' ? parseInt(anyExercise.rest.replace(/\D/g, '')) : anyExercise.rest)
    );
    const restLabel = anyExercise.rest ?? (Number.isFinite(restSeconds) ? `${restSeconds}s` : '60s');
    const videoUrl = anyExercise.videoUrl || anyExercise.mediaUrl || anyExercise.exercise?.videoUrl || anyExercise.exercise?.mediaUrl;
    const weight = anyExercise.weight ?? '';
    return {
      ...exercise,
      id,
      name,
      series,
      repetitions,
      restSeconds: Number.isFinite(restSeconds) ? restSeconds : 60,
      restLabel,
      videoUrl,
      weight
    } as Workout['exercises'][number] & { series: number; repetitions: string; restSeconds: number; restLabel: string };
  };

  const normalizeWorkout = (workout: Workout) => {
    const normalizedExercises = Array.isArray(workout.exercises)
      ? workout.exercises.map((ex, idx) => normalizeExercise(ex, `exercise-${workout.id}-${idx}`))
      : [];
    return { ...workout, exercises: normalizedExercises };
  };

  const initWorkoutState = (workout: Workout) => {
    const initialSeries: Record<string, number> = {};
    const initialReady: Record<string, boolean> = {};
    workout.exercises.forEach((ex, idx) => {
      const exerciseId = ex.id || `exercise-${workout.id}-${idx}`;
      initialSeries[exerciseId] = 0;
      initialReady[exerciseId] = true;
    });
    setCurrentSeries(initialSeries);
    setNextSeriesReady(initialReady);
  };

  useEffect(() => {
    loadUserData();
    
    // Limpar timer ao desmontar
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (workoutTimerRef.current) {
        clearInterval(workoutTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const loadWorkout = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const allWorkouts = await fetchWorkoutsForStudent(user.uid);
      const normalizedWorkouts = allWorkouts.map(normalizeWorkout);
      setWorkouts(normalizedWorkouts);
      
      // Carregar pesos salvos do localStorage
      const savedWeights = localStorage.getItem(`student-${user.uid}-weights`);
      if (savedWeights) {
        setPersonalWeights(JSON.parse(savedWeights));
      }
    } catch (error) {
      console.error('Erro ao carregar treino:', error);
      toast.error('Não foi possível carregar seu treino no momento.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    void loadWorkout();
  }, [loadWorkout]);

  const loadUserData = () => {
    const authUser = safeStorage.getItem('auth-user');
    if (authUser) {
      setCurrentUser(JSON.parse(authUser));
    }
  };

  const startWorkoutTimer = (workoutId: string) => {
    if (activeWorkoutId === workoutId && workoutTimerRef.current) {
      return;
    }
    const start = Date.now();
    setWorkoutStartTime(start);
    setWorkoutElapsed(0);
    setActiveWorkoutId(workoutId);
    if (workoutTimerRef.current) {
      clearInterval(workoutTimerRef.current);
    }
    workoutTimerRef.current = setInterval(() => {
      setWorkoutElapsed(Date.now() - start);
    }, 1000);
  };

  const stopWorkoutTimer = () => {
    if (workoutTimerRef.current) {
      clearInterval(workoutTimerRef.current);
      workoutTimerRef.current = null;
    }
    setActiveWorkoutId(null);
  };

  const getWorkoutLockKey = (workoutId: string) => `workout-lock-${workoutId}`;

  const isWorkoutLocked = (workoutId: string) => {
    const raw = localStorage.getItem(getWorkoutLockKey(workoutId));
    if (!raw) return false;
    const lockedAt = Number(raw);
    if (!lockedAt) return false;
    return Date.now() - lockedAt < 24 * 60 * 60 * 1000;
  };

  const getWorkoutLockRemaining = (workoutId: string) => {
    const raw = localStorage.getItem(getWorkoutLockKey(workoutId));
    if (!raw) return null;
    const lockedAt = Number(raw);
    const remainingMs = 24 * 60 * 60 * 1000 - (Date.now() - lockedAt);
    if (remainingMs <= 0) return null;
    const hours = Math.floor(remainingMs / (60 * 60 * 1000));
    const minutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));
    return `${hours}h ${minutes}m`;
  };

  const finalizeWorkout = async () => {
    if (!selectedWorkout || !user?.uid) return;
    const completedAt = new Date().toISOString();
    const durationMs = workoutElapsed;
    const weightsSnapshot = selectedWorkout.exercises.map(ex => ({
      id: ex.id,
      name: ex.name,
      weight: personalWeights[ex.id] || ex.weight || ''
    }));

    const newRecord = {
      workoutId: selectedWorkout.id,
      workoutTitle: selectedWorkout.title,
      date: completedAt,
      durationMs,
      weightsSnapshot
    };

    if (user.uid.startsWith('local-')) {
      const progressKey = `student-progress-${user.uid}`;
      const existingRaw = localStorage.getItem(progressKey);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(progressKey, JSON.stringify([
        { id: `progress-${selectedWorkout.id}-${Date.now()}`, ...newRecord },
        ...existing
      ]));
    } else {
      try {
        await createWorkoutHistory({
          student_id: user.uid,
          workout_id: selectedWorkout.id,
          workout_title: selectedWorkout.title,
          completed_at: completedAt,
          duration_ms: durationMs,
          weights_snapshot: weightsSnapshot
        });
      } catch (error) {
        console.error('Erro ao salvar progresso no Supabase:', error);
        toast.error('Não foi possível salvar o progresso agora.');
      }
    }

    localStorage.setItem(getWorkoutLockKey(selectedWorkout.id), String(Date.now()));
    stopWorkoutTimer();
    setShowWorkoutModal(false);
    setShowFinalizeConfirm(false);
    toast.success('Treino finalizado e registrado. Disponível novamente em 24h.');
  };

  const formatElapsed = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const startTimer = (exerciseId: string, restTime: number = 60) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setTimerActive(exerciseId);
    setTimeLeft(restTime);
    setNextSeriesReady(prev => ({ ...prev, [exerciseId]: false }));

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setTimerActive(null);
          setNextSeriesReady(prevReady => ({ ...prevReady, [exerciseId]: true }));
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

  const completeSeries = (exerciseId: string, restTime: string | undefined) => {
    if (!selectedWorkout) return;
    
    const newCount = (currentSeries[exerciseId] || 0) + 1;
    setCurrentSeries(prev => ({ ...prev, [exerciseId]: newCount }));
    
    const exercise = selectedWorkout.exercises.find(ex => ex.id === exerciseId);
    const anyExercise = exercise as any;
    const totalSeries = Math.max(1, Number(anyExercise?.series ?? anyExercise?.sets ?? 1) || 1);
    
    if (newCount >= totalSeries) {
      toast.success('Exercício concluído! 🎉');
      markComplete(exerciseId);
    } else {
      toast.success(`Série ${newCount}/${totalSeries} concluída!`);
      // Timer fixo de 60s conforme solicitado
      const restSeconds = Number(anyExercise?.restSeconds) || 60;
      startTimer(exerciseId, restSeconds);
    }
  };

  const revertSeries = async (exerciseId: string) => {
    if (!selectedWorkout) return;
    const current = currentSeries[exerciseId] || 0;
    const newCount = Math.max(current - 1, 0);
    setCurrentSeries(prev => ({ ...prev, [exerciseId]: newCount }));

    const updatedExercises = selectedWorkout.exercises.map(ex =>
      ex.id === exerciseId ? { ...ex, completed: false } : ex
    );
    const updatedWorkout = { ...selectedWorkout, exercises: updatedExercises };
    setSelectedWorkout(updatedWorkout);
    setWorkouts(prev => prev.map(w => (w.id === updatedWorkout.id ? updatedWorkout : w)));

    try {
      await updateWorkoutExercises(updatedWorkout.id, updatedExercises);
    } catch (e) {
      console.error('Erro ao reverter série:', e);
    }
  };

  const updatePersonalWeight = (exerciseId: string, weight: string) => {
    const updated = { ...personalWeights, [exerciseId]: weight };
    setPersonalWeights(updated);
    
    if (user?.uid) {
      localStorage.setItem(`student-${user.uid}-weights`, JSON.stringify(updated));
    }
    
    toast.success('Carga atualizada! 💪');
  };

  const markComplete = async (exerciseId: string) => {
    if (!selectedWorkout) return;
    const updatedExercises = selectedWorkout.exercises.map(ex =>
      ex.id === exerciseId ? { ...ex, completed: true } : ex
    );
    const updatedWorkout = { ...selectedWorkout, exercises: updatedExercises };
    setSelectedWorkout(updatedWorkout);
    setWorkouts(prev => prev.map(w => (w.id === updatedWorkout.id ? updatedWorkout : w)));

    try {
      await updateWorkoutExercises(updatedWorkout.id, updatedExercises);
      toast.success('Exercício marcado como concluído');
    } catch (e) {
      console.error('Erro ao atualizar treino:', e);
      toast.error('Erro ao marcar como concluído');
    }
  };

  const getVideoEmbedUrl = (url: string) => {
    if (!url) return null;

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

    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/i);
    if (vimeoMatch?.[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    return url;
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
        ) : workouts.length > 0 ? (
          <div className="card">
            <div className="space-y-3">
              {workouts.map(workoutItem => (
                <div key={workoutItem.id} className="flex items-center justify-between p-3 bg-gray-800 rounded">
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        if (isWorkoutLocked(workoutItem.id)) {
                          toast.error('Treino bloqueado. Aguarde 24h para liberar.');
                          return;
                        }
                        setSelectedWorkout(workoutItem);
                        initWorkoutState(workoutItem);
                        setShowWorkoutModal(true);
                        startWorkoutTimer(workoutItem.id);
                      }}
                      className="font-semibold text-lg text-left hover:text-lime-400"
                    >
                      {workoutItem.title}
                    </button>
                    <div className="text-sm text-gray-400">Professor: {workoutItem.teacherId}</div>
                  </div>
                  {!isWorkoutLocked(workoutItem.id) && (
                    <button
                      onClick={() => {
                        setSelectedWorkout(workoutItem);
                        initWorkoutState(workoutItem);
                        setShowWorkoutModal(true);
                        startWorkoutTimer(workoutItem.id);
                      }}
                      className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
                    >
                      Iniciar treino
                    </button>
                  )}
                  {isWorkoutLocked(workoutItem.id) && (
                    <div className="text-xs text-orange-400 mt-1">
                      Disponível em {getWorkoutLockRemaining(workoutItem.id)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card">Nenhum treino disponível. Aguarde seu professor.</div>
        )}

        {/* Modal de Detalhes do Treino */}
        {showWorkoutModal && selectedWorkout && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowWorkoutModal(false)}>
            <div className="bg-gray-900 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <div className="sticky top-0 bg-gray-900 border-b border-gray-700 p-6 flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">{selectedWorkout.title}</h2>
                  <p className="text-gray-400">{selectedWorkout.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400">Tempo total</div>
                  <div className="text-lime-400 font-bold text-lg">
                    {formatElapsed(workoutElapsed)}
                  </div>
                </div>
                <button onClick={() => setShowWorkoutModal(false)} className="text-gray-400 hover:text-white text-2xl">×</button>
              </div>
              
              <div className="p-6 space-y-4">
                {selectedWorkout.exercises.map((ex: any, idx: number) => {
                  const normalized = normalizeExercise(ex, `exercise-${selectedWorkout.id}-${idx}`);
                  const currentSeriesCount = currentSeries[normalized.id] || 0;
                  const totalSeries = normalized.series || 1;
                  const isTimerRunning = timerActive === normalized.id;
                  const personalWeight = personalWeights[normalized.id];
                  const displayWeight = personalWeight || normalized.weight || '';

                  return (
                    <div key={normalized.id || idx} className={`p-4 rounded-lg ${ex.completed ? 'bg-green-900/20 border border-green-500/30' : 'bg-gray-800'}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{normalized.name}</h3>
                          <div className="text-gray-400 mt-1">
                            {totalSeries} séries × {normalized.repetitions} repetições
                          </div>

                          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="bg-gray-900/50 rounded-lg p-3">
                              <div className="text-xs text-gray-400 mb-1">Séries</div>
                              <div className="text-white font-bold">
                                {currentSeriesCount}/{totalSeries}
                              </div>
                            </div>

                            <div className="bg-gray-900/50 rounded-lg p-4 border border-lime-500/30">
                              <div className="text-xs text-gray-400 mb-1 flex items-center gap-2">
                                <FaWeight className="text-lime-400 w-3 h-3" />
                                Carga (digite aqui)
                              </div>
                              <input
                                type="text"
                                value={displayWeight}
                                onChange={(e) => updatePersonalWeight(normalized.id, e.target.value)}
                                placeholder="Ex: 20kg"
                                className="w-full bg-gray-800 text-white font-bold px-3 py-2 rounded outline-none border border-transparent focus:border-lime-500"
                                disabled={ex.completed}
                              />
                            </div>
                          </div>

                          <div className="text-gray-400 mt-2 flex items-center gap-2">
                            <FiClock className="w-4 h-4" /> Descanso: {normalized.restLabel}
                          </div>
                          {ex.notes && <div className="text-gray-300 mt-2 text-sm">{ex.notes}</div>}

                          {normalized.videoUrl && (
                            <button
                              onClick={() => setVideoUrl(getVideoEmbedUrl(normalized.videoUrl))}
                              className="text-lime-500 hover:text-lime-400 text-sm mt-2 inline-block"
                            >
                              📹 Ver demonstração
                            </button>
                          )}

                          {isTimerRunning && (
                            <div className="mt-3 bg-lime-500/10 border border-lime-500 rounded-lg p-3 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <FiClock className="w-5 h-5 text-lime-400" />
                                <span className="text-lime-400 font-bold">{timeLeft}s</span>
                              </div>
                              <button
                                onClick={() => {
                                  pauseTimer();
                                  setNextSeriesReady(prev => ({ ...prev, [normalized.id]: true }));
                                }}
                                className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded flex items-center gap-2"
                              >
                                <FaPause /> Pausar
                              </button>
                            </div>
                          )}
                        </div>

                        {!ex.completed ? (
                          <div className="ml-4 flex flex-col gap-2">
                            {isTimerRunning ? (
                              <div className="bg-black/70 border border-lime-500 rounded-2xl p-4 flex flex-col items-center gap-3 hidden lg:flex">
                                <div className="w-24 h-24 rounded-full border-4 border-lime-500 flex items-center justify-center text-lime-400 text-3xl font-bold">
                                  {timeLeft}
                                </div>
                                <div className="text-lime-400 font-semibold">Descanso</div>
                                <button
                                  onClick={() => {
                                    pauseTimer();
                                    setNextSeriesReady(prev => ({ ...prev, [normalized.id]: true }));
                                  }}
                                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg flex items-center gap-2"
                                >
                                  <FaPause /> Fechar
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  onClick={() => completeSeries(normalized.id, (ex as any).rest)}
                                  disabled={nextSeriesReady[normalized.id] === false}
                                  className={`px-4 py-2 rounded font-semibold ${
                                    nextSeriesReady[normalized.id] === false
                                      ? 'bg-gray-600 cursor-not-allowed'
                                      : 'bg-lime-500 hover:bg-lime-600 text-black'
                                  }`}
                                >
                                  {currentSeriesCount === 0
                                    ? 'Iniciar Série'
                                    : nextSeriesReady[normalized.id] === false
                                      ? 'Aguardando descanso'
                                      : `Iniciar próxima série (${currentSeriesCount + 1}/${totalSeries})`}
                                </button>
                                <button
                                  onClick={() => revertSeries(normalized.id)}
                                  disabled={currentSeriesCount === 0}
                                  className={`px-4 py-2 rounded font-semibold ${
                                    currentSeriesCount === 0
                                      ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                      : 'bg-gray-600 hover:bg-gray-500 text-white'
                                  }`}
                                >
                                  Voltar série
                                </button>
                                <button
                                  onClick={() => markComplete(normalized.id)}
                                  disabled={ex.completed}
                                  className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white"
                                >
                                  Finalizar
                                </button>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="ml-4 px-4 py-2 rounded bg-green-600 text-center">
                            ✓ Concluído
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="sticky bottom-0 bg-gray-900 border-t border-gray-700 p-4">
                <button
                  onClick={() => setShowFinalizeConfirm(true)}
                  className="btn-secondary w-full"
                >
                  Finalizar treino
                </button>
              </div>
            </div>
          </div>
        )}

        {showFinalizeConfirm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 rounded-xl max-w-md w-full p-6 border border-gray-700">
              <h3 className="text-xl font-bold text-white mb-2">Finalizar treino?</h3>
              <p className="text-gray-400 mb-4">
                Ao finalizar, o treino será registrado e ficará disponível novamente em 24 horas.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowFinalizeConfirm(false)}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded"
                >
                  Cancelar
                </button>
                <button
                  onClick={finalizeWorkout}
                  className="flex-1 px-4 py-2 bg-lime-500 hover:bg-lime-600 text-black rounded font-semibold"
                >
                  Confirmar
                </button>
              </div>
            </div>
          </div>
        )}

        {portalReady && timerActive && createPortal(
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center px-6 lg:hidden">
            <div className="w-full max-w-sm bg-gray-900 border border-lime-500 rounded-2xl p-8 flex flex-col items-center gap-6 text-center">
              <div className="text-gray-300 text-sm">Tempo de descanso</div>
              <div className="w-44 h-44 rounded-full border-4 border-lime-500 flex items-center justify-center text-lime-400 text-5xl font-bold">
                {timeLeft}s
              </div>
              <button
                onClick={() => {
                  pauseTimer();
                  setNextSeriesReady(prev => ({ ...prev, [timerActive]: true }));
                }}
                className="w-full px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl flex items-center justify-center gap-2 text-lg"
              >
                <FaPause /> Fechar
              </button>
            </div>
          </div>,
          document.body
        )}

        {/* Modal de Vídeo */}
        {videoUrl && (
          <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4" onClick={() => setVideoUrl(null)}>
            <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <button 
                onClick={() => setVideoUrl(null)} 
                className="absolute -top-10 right-0 text-white text-3xl hover:text-gray-300"
              >
                ×
              </button>
              <div className="relative pt-[56.25%]">
                <iframe
                  src={videoUrl}
                  className="absolute top-0 left-0 w-full h-full rounded-lg"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
