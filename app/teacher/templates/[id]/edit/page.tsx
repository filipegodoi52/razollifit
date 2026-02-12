"use client";
import { safeStorage } from '@/lib/storage';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { toast } from 'react-hot-toast';
import { FiSave, FiX, FiPlus, FiTrash2, FiCopy, FiBookOpen, FiSearch } from 'react-icons/fi';
import type { WorkoutTemplate, Exercise } from '@/types/index';
import { exercises as exerciseLibrary, Exercise as LibraryExercise } from '@/lib/exercises';
import { fetchTemplateById, updateTemplate } from '@/lib/templates';

function EditTemplateContent() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.id as string;

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'hipertrofia' as WorkoutTemplate['category'],
    difficulty: 'intermediate' as WorkoutTemplate['difficulty'],
    duration: '',
    isPublic: true,
  });

  const [workoutDays, setWorkoutDays] = useState<Array<{
    day: string;
    exercises: Exercise[];
    focusArea?: string;
  }>>([{ day: 'A', exercises: [], focusArea: '' }]);
  const [template, setTemplate] = useState<WorkoutTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [showExerciseLibrary, setShowExerciseLibrary] = useState(false);
  const [librarySearch, setLibrarySearch] = useState('');
  const [libraryFilter, setLibraryFilter] = useState<string>('all');
  const [customExercises, setCustomExercises] = useState<Exercise[]>([]);

  const normalizeText = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  useEffect(() => {
    const saved = safeStorage.getItem('custom-exercises');
    if (saved) {
      setCustomExercises(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    void loadTemplate();
  }, [templateId]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      let loadedTemplate = await fetchTemplateById(templateId);

      if (!loadedTemplate) {
        const templates = JSON.parse(safeStorage.getItem('workout-templates') || '[]');
        loadedTemplate = templates.find((t: WorkoutTemplate) => t.id === templateId) || null;
      }

      if (!loadedTemplate) {
        toast.error('Template não encontrado');
        router.push('/teacher/templates');
        return;
      }

      setTemplate(loadedTemplate);
      setFormData({
        name: loadedTemplate.name,
        description: loadedTemplate.description,
        category: loadedTemplate.category,
        difficulty: loadedTemplate.difficulty,
        duration: loadedTemplate.duration,
        isPublic: loadedTemplate.isPublic ?? true,
      });

      if (loadedTemplate.workoutDays && loadedTemplate.workoutDays.length > 0) {
        setWorkoutDays(loadedTemplate.workoutDays);
      } else {
        setWorkoutDays([{ day: 'A', exercises: loadedTemplate.exercises ?? [], focusArea: '' }]);
      }
    } catch (error) {
      console.error('Erro ao carregar template:', error);
      toast.error('Não foi possível carregar o template');
      router.push('/teacher/templates');
    } finally {
      setLoading(false);
    }
  };

  const addWorkoutDay = () => {
    const dayLabels = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLabel = dayLabels[workoutDays.length] || `Dia ${workoutDays.length + 1}`;
    setWorkoutDays([...workoutDays, { day: nextLabel, exercises: [], focusArea: '' }]);
  };

  const removeWorkoutDay = (index: number) => {
    if (workoutDays.length === 1) {
      toast.error('Deve haver pelo menos um dia de treino');
      return;
    }
    const newDays = workoutDays.filter((_, i) => i !== index);
    setWorkoutDays(newDays);
    if (currentDayIndex >= newDays.length) {
      setCurrentDayIndex(newDays.length - 1);
    }
  };

  const duplicateWorkoutDay = (index: number) => {
    const dayToDuplicate = workoutDays[index];
    const dayLabels = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLabel = dayLabels[workoutDays.length] || `Dia ${workoutDays.length + 1}`;
    setWorkoutDays([
      ...workoutDays,
      { ...dayToDuplicate, day: nextLabel, exercises: [...dayToDuplicate.exercises] }
    ]);
  };

  const updateWorkoutDay = (index: number, updates: Partial<typeof workoutDays[0]>) => {
    const newDays = [...workoutDays];
    newDays[index] = { ...newDays[index], ...updates };
    setWorkoutDays(newDays);
  };

  const addExercise = (dayIndex: number) => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: '',
      muscleGroup: 'peito',
      equipment: 'barra',
      difficulty: 'intermediate',
      sets: 3,
      reps: '8-12',
      restSeconds: 60,
      notes: ''
    };

    const newDays = [...workoutDays];
    newDays[dayIndex].exercises.push(newExercise);
    setWorkoutDays(newDays);
  };

  const updateExercise = (dayIndex: number, exerciseIndex: number, updates: Partial<Exercise>) => {
    const newDays = [...workoutDays];
    newDays[dayIndex].exercises[exerciseIndex] = {
      ...newDays[dayIndex].exercises[exerciseIndex],
      ...updates
    };
    setWorkoutDays(newDays);
  };

  const removeExercise = (dayIndex: number, exerciseIndex: number) => {
    const newDays = [...workoutDays];
    newDays[dayIndex].exercises = newDays[dayIndex].exercises.filter((_, i) => i !== exerciseIndex);
    setWorkoutDays(newDays);
  };

  const addExerciseFromLibrary = (libraryEx: LibraryExercise) => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: libraryEx.name,
      muscleGroup: libraryEx.muscleGroup,
      equipment: libraryEx.equipment === 'peso_livre' ? 'barra' :
                 libraryEx.equipment === 'peso_corporal' ? 'peso-corporal' :
                 libraryEx.equipment === 'maquina' ? 'maquina' :
                 libraryEx.equipment === 'cabo' ? 'cabo' : 'barra',
      difficulty: libraryEx.difficulty === 'iniciante' ? 'beginner' :
                  libraryEx.difficulty === 'avancado' ? 'advanced' : 'intermediate',
      sets: 3,
      reps: '8-12',
      restSeconds: 60,
      notes: libraryEx.description,
      videoUrl: libraryEx.videoUrl,
      isCustom: false
    };

    const newDays = [...workoutDays];
    newDays[currentDayIndex].exercises.push(newExercise);
    setWorkoutDays(newDays);
    toast.success(`${libraryEx.name} adicionado!`);
  };

  const addCustomExerciseToDay = (customEx: Exercise) => {
    const newExercise: Exercise = {
      ...customEx,
      id: Date.now().toString()
    };

    const newDays = [...workoutDays];
    newDays[currentDayIndex].exercises.push(newExercise);
    setWorkoutDays(newDays);
    toast.success(`${customEx.name} adicionado!`);
  };

  const filteredLibraryExercises = exerciseLibrary.filter(ex => {
    const matchesSearch = normalizeText(ex.name).includes(normalizeText(librarySearch)) ||
                         normalizeText(ex.muscleGroup).includes(normalizeText(librarySearch));
    const matchesFilter = libraryFilter === 'all' ||
      normalizeText(ex.muscleGroup) === normalizeText(libraryFilter);
    return matchesSearch && matchesFilter;
  });

  const filteredCustomExercises = customExercises.filter(ex => {
    const muscleGroup = ex.muscleGroup || '';
    const matchesSearch = normalizeText(ex.name).includes(normalizeText(librarySearch)) ||
                         normalizeText(muscleGroup).includes(normalizeText(librarySearch));
    const matchesFilter = libraryFilter === 'all' ||
      normalizeText(muscleGroup) === normalizeText(libraryFilter);
    return matchesSearch && matchesFilter;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Digite um nome para o template');
      return;
    }

    const hasExercises = workoutDays.some(day => day.exercises.length > 0);
    if (!hasExercises) {
      toast.error('Adicione pelo menos um exercício');
      return;
    }

    if (!template) {
      toast.error('Template não carregado');
      return;
    }

    const allExercises = workoutDays.flatMap(day => day.exercises);

    const updatedTemplate: WorkoutTemplate = {
      ...template,
      name: formData.name,
      description: formData.description,
      category: formData.category,
      difficulty: formData.difficulty,
      duration: formData.duration,
      isPublic: formData.isPublic,
      exercises: allExercises,
      workoutDays
    };

    try {
      setSaving(true);
      const saved = await updateTemplate(templateId, updatedTemplate);

      try {
        const cached = safeStorage.getItem('workout-templates');
        const templates = cached ? JSON.parse(cached) : [];
        const updatedCache = templates.map((t: WorkoutTemplate) =>
          t.id === templateId ? saved : t
        );
        safeStorage.setItem('workout-templates', JSON.stringify(updatedCache));
      } catch (cacheError) {
        console.warn('Não foi possível atualizar cache local de templates:', cacheError);
      }

      toast.success('Template atualizado com sucesso!');
      router.push('/teacher/templates');
    } catch (error) {
      console.error('Erro ao atualizar template:', error);
      toast.error('Erro ao atualizar template');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout userRole="teacher">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-white text-xl">Carregando...</div>
        </div>
      </DashboardLayout>
    );
  }

  const currentDay = workoutDays[currentDayIndex];

  return (
    <DashboardLayout userRole="teacher">
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Editar Template</h1>
            <p className="text-gray-400">Atualize as informações do template</p>
          </div>
          <button
            onClick={() => router.back()}
            className="btn-secondary"
          >
            <FiX className="w-5 h-5" />
            Cancelar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informações Básicas */}
          <div className="card">
            <h2 className="text-xl font-semibold text-white mb-4">Informações Básicas</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome do Template *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  placeholder="Ex: Treino ABC Hipertrofia"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input min-h-[100px]"
                  placeholder="Descreva o objetivo e características deste template..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Categoria *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as WorkoutTemplate['category'] })}
                    className="input"
                    required
                  >
                    <option value="hipertrofia">Hipertrofia</option>
                    <option value="emagrecimento">Emagrecimento</option>
                    <option value="condicionamento">Condicionamento</option>
                    <option value="iniciante">Iniciante</option>
                    <option value="intermediario">Intermediário</option>
                    <option value="avancado">Avançado</option>
                    <option value="funcional">Funcional</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Dificuldade *
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as WorkoutTemplate['difficulty'] })}
                    className="input"
                    required
                  >
                    <option value="beginner">Iniciante</option>
                    <option value="intermediate">Intermediário</option>
                    <option value="advanced">Avançado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Duração Estimada
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    className="input"
                    placeholder="Ex: 60 min"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-lime-500 focus:ring-lime-500"
                />
                <label htmlFor="isPublic" className="text-sm text-gray-300">
                  Tornar este template público (outros professores poderão visualizar)
                </label>
              </div>
            </div>
          </div>

          {/* Dias de Treino */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Dias de Treino</h2>
              <button
                type="button"
                onClick={addWorkoutDay}
                className="btn-secondary text-sm"
              >
                <FiPlus className="w-4 h-4" />
                Adicionar Dia
              </button>
            </div>

            {/* Tabs dos Dias */}
            <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-700 pb-4">
              {workoutDays.map((day, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setCurrentDayIndex(index)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    currentDayIndex === index
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
                >
                  Treino {day.day}
                </button>
              ))}
            </div>

            {/* Conteúdo do Dia Atual */}
            {currentDay && (
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Nome do Dia
                    </label>
                    <input
                      type="text"
                      value={currentDay.day}
                      onChange={(e) => updateWorkoutDay(currentDayIndex, { day: e.target.value })}
                      className="input"
                      placeholder="Ex: A, B, C ou Peito/Tríceps"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Foco/Grupos Musculares
                    </label>
                    <input
                      type="text"
                      value={currentDay.focusArea || ''}
                      onChange={(e) => updateWorkoutDay(currentDayIndex, { focusArea: e.target.value })}
                      className="input"
                      placeholder="Ex: Peito e Tríceps"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button
                      type="button"
                      onClick={() => duplicateWorkoutDay(currentDayIndex)}
                      className="btn-secondary p-2"
                      title="Duplicar dia"
                    >
                      <FiCopy className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeWorkoutDay(currentDayIndex)}
                      className="btn-secondary p-2 hover:bg-red-500/20 hover:text-red-400"
                      title="Remover dia"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Exercícios do Dia */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-white">Exercícios</h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowExerciseLibrary(true)}
                        className="btn-secondary text-sm"
                      >
                        <FiBookOpen className="w-4 h-4" />
                        Biblioteca
                      </button>
                      <button
                        type="button"
                        onClick={() => addExercise(currentDayIndex)}
                        className="btn-primary text-sm"
                      >
                        <FiPlus className="w-4 h-4" />
                        Criar Exercício
                      </button>
                    </div>
                  </div>

                  {currentDay.exercises.length === 0 ? (
                    <div className="text-center py-8 bg-gray-800/50 rounded-xl">
                      <p className="text-gray-400 mb-3">Nenhum exercício adicionado</p>
                      <button
                        type="button"
                        onClick={() => addExercise(currentDayIndex)}
                        className="btn-primary"
                      >
                        <FiPlus className="w-4 h-4" />
                        Adicionar Primeiro Exercício
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {currentDay.exercises.map((exercise, exIndex) => (
                        <div key={exIndex} className="bg-gray-800/50 rounded-xl p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                            <div className="lg:col-span-2">
                              <label className="block text-xs font-medium text-gray-400 mb-1">
                                Nome do Exercício *
                              </label>
                              <input
                                type="text"
                                value={exercise.name}
                                onChange={(e) => updateExercise(currentDayIndex, exIndex, { name: e.target.value })}
                                className="input text-sm"
                                placeholder="Ex: Supino Reto"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-400 mb-1">
                                Grupo Muscular
                              </label>
                              <select
                                value={exercise.muscleGroup}
                                onChange={(e) => updateExercise(currentDayIndex, exIndex, { muscleGroup: e.target.value as any })}
                                className="input text-sm"
                              >
                                <option value="peito">Peito</option>
                                <option value="costas">Costas</option>
                                <option value="pernas">Pernas</option>
                                <option value="ombros">Ombros</option>
                                <option value="biceps">Bíceps</option>
                                <option value="triceps">Tríceps</option>
                                <option value="abdomen">Abdômen</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-400 mb-1">
                                Equipamento
                              </label>
                              <select
                                value={exercise.equipment}
                                onChange={(e) => updateExercise(currentDayIndex, exIndex, { equipment: e.target.value as any })}
                                className="input text-sm"
                              >
                                <option value="barra">Barra</option>
                                <option value="halteres">Halteres</option>
                                <option value="maquina">Máquina</option>
                                <option value="cabo">Cabo</option>
                                <option value="peso-corporal">Peso Corporal</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-400 mb-1">
                                Séries
                              </label>
                              <input
                                type="number"
                                value={exercise.sets}
                                onChange={(e) => updateExercise(currentDayIndex, exIndex, { sets: parseInt(e.target.value) })}
                                className="input text-sm"
                                min="1"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-400 mb-1">
                                Repetições
                              </label>
                              <input
                                type="text"
                                value={exercise.reps}
                                onChange={(e) => updateExercise(currentDayIndex, exIndex, { reps: e.target.value })}
                                className="input text-sm"
                                placeholder="8-12"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-400 mb-1">
                                Descanso (seg)
                              </label>
                              <input
                                type="number"
                                value={exercise.restSeconds || 60}
                                onChange={(e) => updateExercise(currentDayIndex, exIndex, { restSeconds: parseInt(e.target.value) })}
                                className="input text-sm"
                                placeholder="60"
                              />
                            </div>
                            <div className="flex items-end">
                              <button
                                type="button"
                                onClick={() => removeExercise(currentDayIndex, exIndex)}
                                className="btn-secondary w-full hover:bg-red-500/20 hover:text-red-400"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1">
                              Observações
                            </label>
                            <textarea
                              value={exercise.notes || ''}
                              onChange={(e) => updateExercise(currentDayIndex, exIndex, { notes: e.target.value })}
                              className="input text-sm"
                              rows={2}
                              placeholder="Dicas de execução, cuidados..."
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button
              type="submit"
              className="btn-primary flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={saving}
            >
              <FiSave className="w-5 h-5" />
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-secondary"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>

      {/* Modal de Biblioteca de Exercícios */}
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

            {/* Filtros */}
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
              </select>
            </div>

            {/* Lista de Exercícios */}
            <div className="overflow-y-auto flex-1 space-y-2">
              {/* Exercícios Personalizados */}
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
                            {exercise.difficulty && (
                              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs">
                                {exercise.difficulty}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addCustomExerciseToDay(exercise)}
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

              {/* Exercícios da Biblioteca */}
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

export default function EditTemplatePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Carregando...</div>
    </div>}>
      <EditTemplateContent />
    </Suspense>
  );
}
