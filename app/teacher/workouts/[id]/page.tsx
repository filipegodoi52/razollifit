"use client";
import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Workout } from '@/types/index';
import DashboardLayout from '@/components/DashboardLayout';
import toast from 'react-hot-toast';
import { FaEdit, FaTrash, FaPlay } from 'react-icons/fa';
import { FiBookOpen, FiMove, FiPlus, FiSearch, FiTrash2, FiX } from 'react-icons/fi';
import { fetchWorkoutById, updateWorkoutExercises, deleteWorkout as deleteWorkoutById } from '@/lib/workouts';
import { safeStorage } from '@/lib/storage';
import { exercises as exerciseLibrary, Exercise as LibraryExercise } from '@/lib/exercises';
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

type SortableExerciseCardProps = {
  id: string;
  children: (props: { dragHandleProps: React.HTMLAttributes<HTMLButtonElement> }) => React.ReactNode;
};

function SortableExerciseCard({ id, children }: SortableExerciseCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children({ dragHandleProps: { ...attributes, ...listeners } })}
    </div>
  );
}

export default function WorkoutDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [draftExercises, setDraftExercises] = useState<Workout['exercises']>([]);
  const [showExerciseLibrary, setShowExerciseLibrary] = useState(false);
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryFilter, setLibraryFilter] = useState<string>('all');
  const [customExercises, setCustomExercises] = useState<Workout['exercises']>([]);

  const normalizeText = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  const mapLibraryDifficulty = (difficulty: LibraryExercise['difficulty']): Workout['exercises'][number]['difficulty'] => {
    switch (difficulty) {
      case 'iniciante':
        return 'beginner';
      case 'avancado':
        return 'advanced';
      case 'intermediario':
      default:
        return 'intermediate';
    }
  };

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const sortableIds = useMemo(
    () => draftExercises.map((exercise, index) => exercise.id || `exercise-${index}`),
    [draftExercises]
  );

  const normalizeCachedExercises = (rawExercises: any[]): Workout['exercises'] => {
    if (!Array.isArray(rawExercises)) return [];
    if (rawExercises.some(item => item?.exercise)) {
      return rawExercises.map((item: any) => {
        const restSeconds = typeof item.rest === 'string' ? parseInt(item.rest) : item.rest;
        return {
          id: item.exercise?.id || item.id || String(Date.now()),
          name: item.exercise?.name || item.name || 'Exercício',
          sets: item.sets ?? 3,
          reps: item.reps ?? '8-12',
          restSeconds: Number.isFinite(restSeconds) ? restSeconds : 60,
          notes: item.notes,
          mediaUrl: item.exercise?.videoUrl || item.mediaUrl || item.exercise?.mediaUrl,
          videoUrl: item.exercise?.videoUrl || item.videoUrl,
          completed: item.completed ?? false,
          muscleGroup: item.exercise?.muscleGroup,
          equipment: item.exercise?.equipment,
          difficulty: item.exercise?.difficulty
        };
      });
    }

    return rawExercises as Workout['exercises'];
  };

  useEffect(() => {
    async function load() {
      if (!params.id || typeof params.id !== 'string') return;
      setLoading(true);
      try {
        const data = await fetchWorkoutById(params.id);
        if (data) {
          setWorkout(data);
          setDraftExercises(data.exercises ?? []);
          return;
        }

        const cached = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
        const cachedWorkout = cached.find((entry: Workout) => entry.id === params.id) || null;
        if (cachedWorkout) {
          const normalized = {
            ...cachedWorkout,
            exercises: normalizeCachedExercises(cachedWorkout.exercises as any[])
          };
          setWorkout(normalized);
          setDraftExercises(normalized.exercises ?? []);
        } else {
          toast.error('Treino não encontrado.');
        }
      } catch (e) {
        console.error('Erro ao carregar treino:', e);
        const cached = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
        const cachedWorkout = cached.find((entry: Workout) => entry.id === params.id) || null;
        if (cachedWorkout) {
          const normalized = {
            ...cachedWorkout,
            exercises: normalizeCachedExercises(cachedWorkout.exercises as any[])
          };
          setWorkout(normalized);
          setDraftExercises(normalized.exercises ?? []);
        } else {
          toast.error('Não foi possível carregar este treino.');
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id]);

  useEffect(() => {
    const saved = safeStorage.getItem('custom-exercises');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const mapped = Array.isArray(parsed) ? parsed.map((exercise: any) => ({
          id: exercise.id || `custom-${Date.now()}`,
          name: exercise.name || 'Exercício',
          sets: exercise.sets ?? 3,
          reps: exercise.reps ?? '8-12',
          restSeconds: exercise.restSeconds ?? 60,
          notes: exercise.notes,
          mediaUrl: exercise.videoUrl || exercise.mediaUrl,
          videoUrl: exercise.videoUrl,
          muscleGroup: exercise.muscleGroup,
          equipment: exercise.equipment,
          difficulty: exercise.difficulty,
          isCustom: true
        })) : [];
        setCustomExercises(mapped);
      } catch (error) {
        console.warn('Não foi possível carregar exercícios personalizados:', error);
        setCustomExercises([]);
      }
    }
  }, []);

  const handleStartEdit = () => {
    if (!workout) return;
    setDraftExercises(workout.exercises ?? []);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (!workout) return;
    setDraftExercises(workout.exercises ?? []);
    setIsEditing(false);
  };

  const handleExerciseChange = (index: number, updates: Partial<Workout['exercises'][number]>) => {
    setDraftExercises(prev => prev.map((ex, i) => (i === index ? { ...ex, ...updates } : ex)));
  };

  const handleRemoveExercise = (index: number) => {
    setDraftExercises(prev => prev.filter((_, i) => i !== index));
  };

  const addExerciseToDraft = (exercise: Workout['exercises'][number]) => {
    setDraftExercises(prev => [...prev, exercise]);
    toast.success(`${exercise.name} adicionado ao treino!`);
  };

  const addExerciseFromLibrary = (exercise: LibraryExercise) => {
    addExerciseToDraft({
      id: `lib-${exercise.id}-${Date.now()}`,
      name: exercise.name,
      sets: 3,
      reps: '8-12',
      restSeconds: 60,
      notes: exercise.description,
      mediaUrl: exercise.videoUrl,
      videoUrl: exercise.videoUrl,
      muscleGroup: exercise.muscleGroup,
      equipment: exercise.equipment,
      difficulty: mapLibraryDifficulty(exercise.difficulty)
    });
  };

  const addCustomExercise = (exercise: Workout['exercises'][number]) => {
    addExerciseToDraft({
      ...exercise,
      id: `custom-${exercise.id}-${Date.now()}`
    });
  };

  const filteredLibraryExercises = exerciseLibrary.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
      exercise.muscleGroup.toLowerCase().includes(librarySearch.toLowerCase());
    const matchesFilter = libraryFilter === 'all' || exercise.muscleGroup === libraryFilter;
    return matchesSearch && matchesFilter;
  });

  const filteredCustomExercises = customExercises.filter(exercise => {
    const matchesSearch = exercise.name.toLowerCase().includes(librarySearch.toLowerCase()) ||
      (exercise.muscleGroup && normalizeText(exercise.muscleGroup).includes(normalizeText(librarySearch)));
    const matchesFilter = libraryFilter === 'all' ||
      normalizeText(exercise.muscleGroup || '').includes(normalizeText(libraryFilter));
    return matchesSearch && matchesFilter;
  });

  const handleSaveExercises = async () => {
    if (!workout) return;
    try {
      await updateWorkoutExercises(workout.id, draftExercises);
      const updatedWorkout = { ...workout, exercises: draftExercises };
      setWorkout(updatedWorkout);
      setIsEditing(false);

      try {
        const cached = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
        const updatedCache = cached.map((entry: Workout) =>
          entry.id === workout.id ? updatedWorkout : entry
        );
        safeStorage.setItem('teacher-workouts', JSON.stringify(updatedCache));
      } catch (cacheError) {
        console.warn('Não foi possível atualizar cache de treinos:', cacheError);
      }

      toast.success('Treino atualizado com sucesso!');
    } catch (e) {
      console.error('Erro ao atualizar treino:', e);
      toast.error('Erro ao atualizar treino');
    }
  };

  const handleDelete = async () => {
    if (!workout?.id || !confirm('Deletar este treino?')) return;
    try {
      await deleteWorkoutById(workout.id);
      try {
        const cached = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
        const updated = cached.filter((entry: Workout) => entry.id !== workout.id);
        safeStorage.setItem('teacher-workouts', JSON.stringify(updated));
      } catch (cacheError) {
        console.warn('Não foi possível atualizar cache de treinos após exclusão:', cacheError);
      }
      toast.success('Treino deletado');
      router.push('/teacher/workouts');
    } catch (e) {
      console.error('Erro ao deletar treino:', e);
      toast.error('Erro ao deletar treino');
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

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setDraftExercises(prev => {
      const oldIndex = prev.findIndex((exercise, index) => (exercise.id || `exercise-${index}`) === active.id);
      const newIndex = prev.findIndex((exercise, index) => (exercise.id || `exercise-${index}`) === over.id);
      if (oldIndex === -1 || newIndex === -1) return prev;
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{workout.title}</h2>
            <p className="text-gray-400">{workout.description}</p>
          </div>
          <div className="flex gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSaveExercises}
                  className="flex items-center gap-2 px-3 py-1 bg-lime-500 text-black rounded"
                >
                  <FaEdit /> Salvar
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="flex items-center gap-2 px-3 py-1 bg-gray-700 rounded"
                >
                  <FaEdit /> Cancelar
                </button>
              </>
            ) : (
              <button
                onClick={handleStartEdit}
                className="flex items-center gap-2 px-3 py-1 bg-blue-600 rounded"
              >
                <FaEdit /> Editar
              </button>
            )}
            <button 
              onClick={handleDelete}
              className="flex items-center gap-2 px-3 py-1 bg-red-600 rounded"
            >
              <FaTrash /> Deletar
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {isEditing && (
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Exercícios</h3>
              <button
                onClick={() => setShowExerciseLibrary(true)}
                className="btn-secondary flex items-center gap-2"
              >
                <FiBookOpen className="w-4 h-4" />
                Biblioteca
              </button>
            </div>
          )}
          {isEditing ? (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
                {draftExercises.map((exercise, idx) => (
                  <SortableExerciseCard key={exercise.id || idx} id={exercise.id || `exercise-${idx}`}>
                    {({ dragHandleProps }) => (
                      <div className="card">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 space-y-3">
                            <div className="flex items-center justify-between gap-4">
                              <div className="flex-1">
                                <label className="block text-xs text-gray-400 mb-1">Nome</label>
                                <input
                                  type="text"
                                  value={exercise.name}
                                  onChange={(e) => handleExerciseChange(idx, { name: e.target.value })}
                                  className="input"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  className="btn-secondary p-2 cursor-grab"
                                  title="Reordenar"
                                  {...dragHandleProps}
                                >
                                  <FiMove className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveExercise(idx)}
                                  className="btn-secondary p-2 hover:bg-red-500/20 hover:text-red-400"
                                  title="Excluir exercício"
                                >
                                  <FiTrash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-xs text-gray-400 mb-1">Séries</label>
                                <input
                                  type="number"
                                  value={exercise.sets}
                                  onChange={(e) => handleExerciseChange(idx, { sets: Number(e.target.value) })}
                                  className="input"
                                  min="1"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-400 mb-1">Repetições</label>
                                <input
                                  type="text"
                                  value={exercise.reps}
                                  onChange={(e) => handleExerciseChange(idx, { reps: e.target.value })}
                                  className="input"
                                />
                              </div>
                              <div>
                                <label className="block text-xs text-gray-400 mb-1">Descanso (s)</label>
                                <input
                                  type="number"
                                  value={exercise.restSeconds || 0}
                                  onChange={(e) => handleExerciseChange(idx, { restSeconds: Number(e.target.value) })}
                                  className="input"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs text-gray-400 mb-1">Observações</label>
                              <textarea
                                value={exercise.notes || ''}
                                onChange={(e) => handleExerciseChange(idx, { notes: e.target.value })}
                                className="input min-h-[80px]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-400 mb-1">URL do vídeo</label>
                              <input
                                type="url"
                                value={exercise.mediaUrl || ''}
                                onChange={(e) => handleExerciseChange(idx, { mediaUrl: e.target.value })}
                                className="input"
                                placeholder="https://..."
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </SortableExerciseCard>
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            workout.exercises.map((exercise, idx) => (
              <div key={exercise.id || idx} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-lg">{exercise.name}</h3>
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
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showExerciseLibrary && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-6 max-w-4xl w-full max-h-[85vh] overflow-hidden border border-purple-500/20 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-white">Biblioteca de Exercícios</h2>
              <button
                onClick={() => setShowExerciseLibrary(false)}
                className="p-2 hover:bg-gray-800 rounded-xl transition-all"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar exercícios..."
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  className="input pl-10"
                />
              </div>
              <select
                value={libraryFilter}
                onChange={(e) => setLibraryFilter(e.target.value)}
                className="input"
              >
                <option value="all">Todos os Grupos Musculares</option>
                <option value="peito">Peito</option>
                <option value="costas">Costas</option>
                <option value="pernas">Pernas</option>
                <option value="ombros">Ombros</option>
                <option value="biceps">Bíceps</option>
                <option value="triceps">Tríceps</option>
                <option value="abdomen">Abdômen</option>
                <option value="quadriceps">Quadríceps</option>
                <option value="posterior">Posterior</option>
                <option value="panturrilha">Panturrilha</option>
              </select>
            </div>

            <div className="overflow-y-auto flex-1 space-y-2">
              {filteredCustomExercises.length > 0 && (
                <>
                  <h3 className="text-sm font-semibold text-purple-400 mb-2 sticky top-0 bg-gray-900 py-2">
                    Exercícios Personalizados ({filteredCustomExercises.length})
                  </h3>
                  {filteredCustomExercises.map((exercise) => (
                    <div
                      key={`custom-${exercise.id}`}
                      className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4 hover:bg-purple-500/20 transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-white">{exercise.name}</h3>
                            <span className="px-2 py-0.5 bg-purple-500 text-white rounded text-xs">
                              Personalizado
                            </span>
                          </div>
                          {exercise.notes && (
                            <p className="text-sm text-gray-400 mb-2">{exercise.notes}</p>
                          )}
                          <div className="flex flex-wrap gap-2">
                            {exercise.muscleGroup && (
                              <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-xs">
                                {exercise.muscleGroup}
                              </span>
                            )}
                            {exercise.equipment && (
                              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs">
                                {exercise.equipment}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addCustomExercise(exercise)}
                          className="btn-primary shrink-0"
                        >
                          <FiPlus className="w-4 h-4" />
                          Adicionar
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {filteredLibraryExercises.length > 0 && (
                <>
                  <h3 className="text-sm font-semibold text-blue-400 mb-2 sticky top-0 bg-gray-900 py-2">
                    Biblioteca de Exercícios ({filteredLibraryExercises.length})
                  </h3>
                  {filteredLibraryExercises.map((exercise) => (
                    <div
                      key={exercise.id}
                      className="bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800 transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">{exercise.name}</h3>
                          <p className="text-sm text-gray-400 mb-2">{exercise.description}</p>
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-xs">
                              {exercise.muscleGroup}
                            </span>
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs">
                              {exercise.equipment}
                            </span>
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs">
                              {exercise.difficulty}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addExerciseFromLibrary(exercise)}
                          className="btn-primary shrink-0"
                        >
                          <FiPlus className="w-4 h-4" />
                          Adicionar
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {filteredLibraryExercises.length === 0 && filteredCustomExercises.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-400">Nenhum exercício encontrado</p>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-700">
              <p className="text-sm text-gray-400 text-center">
                {filteredCustomExercises.length + filteredLibraryExercises.length} exercício(s) disponível(is)
              </p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}