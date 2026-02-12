'use client';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { 
  FiPlus, 
  FiX, 
  FiSave, 
  FiClock, 
  FiRepeat, 
  FiTarget,
  FiInfo,
  FiChevronDown,
  FiChevronUp,
  FiTrash2,
  FiCopy
} from 'react-icons/fi';
import MuscleGroupSelector from './MuscleGroupSelector';
import { getExercisesByMuscleGroups, Exercise } from '@/lib/exercises';
import type { User } from '@/types/index';
import { safeStorage } from '@/lib/storage';
import { fetchStudents } from '@/lib/members';

export interface WorkoutExercise {
  exercise: Exercise;
  sets: number;
  reps: string; // Ex: "8-12", "15", "até falha"
  weight?: string;
  rest: string; // Ex: "60s", "1-2min"
  notes?: string;
}

export interface Workout {
  id: string;
  name: string;
  description: string;
  muscleGroups: string[];
  exercises: WorkoutExercise[];
  duration: number; // em minutos
  difficulty: 'iniciante' | 'intermediario' | 'avancado';
  createdAt: string;
  teacherId?: string;
  // optional assigned members (uids)
  assignedMemberIds?: string[];
}

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

type CustomExercise = {
  id: string;
  name: string;
  muscleGroup?: string;
  equipment?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'iniciante' | 'intermediario' | 'avancado';
  notes?: string;
  videoUrl?: string;
  isCustom?: boolean;
};

const mapCustomDifficulty = (
  difficulty?: CustomExercise['difficulty']
): Exercise['difficulty'] => {
  switch (difficulty) {
    case 'beginner':
      return 'iniciante';
    case 'advanced':
      return 'avancado';
    case 'intermediate':
      return 'intermediario';
    case 'iniciante':
    case 'intermediario':
    case 'avancado':
      return difficulty;
    default:
      return 'intermediario';
  }
};

const mapCustomEquipment = (equipment?: string): Exercise['equipment'] => {
  const normalized = normalizeText(equipment || '');
  if (normalized.includes('maquina')) return 'maquina';
  if (normalized.includes('cabo') || normalized.includes('polia')) return 'cabo';
  if (normalized.includes('corporal') || normalized.includes('trx')) return 'peso_corporal';
  if (normalized.includes('elastico') || normalized.includes('elastico') || normalized.includes('banda')) return 'elastico';
  return 'peso_livre';
};

interface WorkoutBuilderProps {
  onSave: (workout: Omit<Workout, 'id' | 'createdAt'> & { assignedMemberIds?: string[] }) => void;
  onCancel: () => void;
  initialWorkout?: Workout;
}

const difficultyColors = {
  iniciante: 'from-green-500 to-green-600',
  intermediario: 'from-yellow-500 to-yellow-600',
  avancado: 'from-red-500 to-red-600'
};

const difficultyLabels = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado'
};

export default function WorkoutBuilder({ onSave, onCancel, initialWorkout }: WorkoutBuilderProps) {
  const [workoutName, setWorkoutName] = useState(initialWorkout?.name || '');
  const [workoutDescription, setWorkoutDescription] = useState(initialWorkout?.description || '');
  const [selectedMuscleGroups, setSelectedMuscleGroups] = useState<string[]>(initialWorkout?.muscleGroups || []);
  const [selectedExercises, setSelectedExercises] = useState<WorkoutExercise[]>(initialWorkout?.exercises || []);
  const [availableExercises, setAvailableExercises] = useState<Exercise[]>([]);
  const [customExercises, setCustomExercises] = useState<CustomExercise[]>([]);
  const [difficulty, setDifficulty] = useState<Workout['difficulty']>(initialWorkout?.difficulty || 'iniciante');
  const [estimatedDuration, setEstimatedDuration] = useState(initialWorkout?.duration || 45);
  const [showExerciseDetails, setShowExerciseDetails] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<'groups' | 'exercises' | 'members' | 'details'>('groups');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(true);

  useEffect(() => {
    const loadCustomExercises = () => {
      try {
        const saved = safeStorage.getItem('custom-exercises');
        setCustomExercises(saved ? JSON.parse(saved) : []);
      } catch (error) {
        console.warn('Não foi possível ler exercícios personalizados:', error);
        setCustomExercises([]);
      }
    };

    loadCustomExercises();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'custom-exercises') {
        loadCustomExercises();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadCustomExercises();
      }
    };

    window.addEventListener('storage', handleStorage);
    document.addEventListener('visibilitychange', handleVisibility);

    const cachedStudents = safeStorage.getItem('all-students');
    if (cachedStudents) {
      try {
        const parsed = JSON.parse(cachedStudents);
        setStudents(parsed);
      } catch (error) {
        console.warn('Não foi possível ler cache local de alunos:', error);
      }
    }

    let isMounted = true;

    const loadStudents = async () => {
      try {
        setLoadingStudents(true);
        const fetchedStudents = await fetchStudents();
        if (!isMounted) return;
        setStudents(fetchedStudents);
        safeStorage.setItem('all-students', JSON.stringify(fetchedStudents));
      } catch (error) {
        console.error('Erro ao carregar alunos:', error);
        if (!cachedStudents) {
          toast.error('Não foi possível carregar a lista de alunos');
        }
      } finally {
        if (isMounted) {
          setLoadingStudents(false);
        }
      }
    };

    void loadStudents();

    return () => {
      isMounted = false;
      window.removeEventListener('storage', handleStorage);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Atualizar exercícios disponíveis quando grupos musculares mudam
  useEffect(() => {
    if (selectedMuscleGroups.length > 0) {
      const exercises = getExercisesByMuscleGroups(selectedMuscleGroups);

      const filteredCustom = customExercises.filter((ex) =>
        selectedMuscleGroups.some(group => {
          const normalizedGroup = normalizeText(group);
          const normalizedMuscle = normalizeText(ex.muscleGroup || '');
          return normalizedMuscle.includes(normalizedGroup) || normalizedGroup.includes(normalizedMuscle);
        })
      );

      const allExercises = [...exercises, ...filteredCustom.map((ex) => ({
        id: ex.id,
        name: ex.name,
        muscleGroup: ex.muscleGroup || 'Outro',
        difficulty: mapCustomDifficulty(ex.difficulty),
        equipment: mapCustomEquipment(ex.equipment),
        description: ex.notes || 'Exercício personalizado',
        instructions: ex.notes ? [ex.notes] : ['Exercício criado pelo professor'],
        tips: ex.videoUrl ? [`Vídeo: ${ex.videoUrl}`] : [],
        commonMistakes: [],
        videoUrl: ex.videoUrl,
        variations: [],
        isCustom: true
      }))];

      setAvailableExercises(allExercises);
    } else {
      setAvailableExercises([]);
    }
  }, [selectedMuscleGroups, customExercises]);

  // Calcular duração estimada baseada nos exercícios
  useEffect(() => {
    const exerciseTime = selectedExercises.length * 5; // 5 min por exercício
    const restTime = selectedExercises.reduce((total, ex) => {
      const restInSeconds = parseInt(ex.rest) || 60;
      return total + (restInSeconds * ex.sets) / 60;
    }, 0);
    setEstimatedDuration(Math.round(exerciseTime + restTime + 10)); // +10 para aquecimento
  }, [selectedExercises]);

  const handleMuscleGroupToggle = (groupId: string) => {
    setSelectedMuscleGroups(prev => 
      prev.includes(groupId) 
        ? prev.filter(id => id !== groupId)
        : [...prev, groupId]
    );
  };

  const addExerciseToWorkout = (exercise: Exercise) => {
    const newWorkoutExercise: WorkoutExercise = {
      exercise,
      sets: 3,
      reps: '8-12',
      rest: '60s',
      notes: ''
    };
    setSelectedExercises(prev => [...prev, newWorkoutExercise]);
    toast.success(`${exercise.name} adicionado ao treino!`);
  };

  const removeExerciseFromWorkout = (index: number) => {
    const exerciseName = selectedExercises[index].exercise.name;
    setSelectedExercises(prev => prev.filter((_, i) => i !== index));
    toast.success(`${exerciseName} removido do treino!`);
  };

  const updateExerciseDetails = (index: number, field: keyof WorkoutExercise, value: any) => {
    setSelectedExercises(prev => prev.map((ex, i) => 
      i === index ? { ...ex, [field]: value } : ex
    ));
  };

  const duplicateExercise = (index: number) => {
    const exercise = selectedExercises[index];
    setSelectedExercises(prev => [...prev, { ...exercise }]);
    toast.success('Exercício duplicado!');
  };

  const handleSaveWorkout = () => {
    if (!workoutName.trim()) {
      toast.error('Digite um nome para o treino');
      return;
    }
    if (selectedMuscleGroups.length === 0) {
      toast.error('Selecione pelo menos um grupo muscular');
      return;
    }
    if (selectedExercises.length === 0) {
      toast.error('Adicione pelo menos um exercício');
      return;
    }

    const workout: Omit<Workout, 'id' | 'createdAt'> = {
      name: workoutName,
      description: workoutDescription,
      muscleGroups: selectedMuscleGroups,
      exercises: selectedExercises,
      duration: estimatedDuration,
      difficulty
    };

    // attach assigned members if any
    const payload = {
      ...workout,
      assignedMemberIds: selectedMembers.length ? selectedMembers : undefined
    };

    onSave(payload);
    toast.success('Treino criado com sucesso! 🎉');
  };

  const getStepContent = () => {
    switch (currentStep) {
      case 'groups':
        return (
          <div className="space-y-6">
            <MuscleGroupSelector
              selectedGroups={selectedMuscleGroups}
              onGroupToggle={handleMuscleGroupToggle}
              title="1. Selecione os Grupos Musculares"
              description="Escolha os músculos que serão trabalhados neste treino"
            />
            
            {selectedMuscleGroups.length > 0 && (
              <div className="flex justify-center">
                <button
                  onClick={() => setCurrentStep('exercises')}
                  className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-8 py-3 rounded-xl hover:from-lime-400 hover:to-lime-500 transition-all duration-300"
                >
                  Próximo: Escolher Exercícios
                </button>
              </div>
            )}
          </div>
        );

      case 'exercises':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">2. Escolha os Exercícios</h3>
              <p className="text-gray-400">Adicione exercícios do(s) grupo(s) selecionado(s)</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Exercícios Disponíveis */}
              <div className="space-y-4">
                <h4 className="text-lg font-bold text-white">Exercícios Disponíveis</h4>
                <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-hide">
                  {availableExercises.map((exercise) => (
                    <div
                      key={exercise.id}
                      className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg rounded-xl border border-gymGray-600/30 p-4"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="font-bold text-white">{exercise.name}</h5>
                            {(exercise as any).isCustom && (
                              <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded text-xs font-medium">
                                Personalizado
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${difficultyColors[exercise.difficulty]} text-white`}>
                              {difficultyLabels[exercise.difficulty]}
                            </span>
                            <span className="text-xs text-gray-400 bg-gymGray-700 px-2 py-1 rounded">
                              {exercise.equipment.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-sm text-gray-300">{exercise.description}</p>
                          {(exercise as any).videoUrl && (
                            <a
                              href={(exercise as any).videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 mt-2"
                            >
                              <FiInfo className="w-3 h-3" />
                              Ver vídeo no YouTube
                            </a>
                          )}
                        </div>
                        
                        <div className="flex gap-2 ml-4">
                          <button
                            onClick={() => setShowExerciseDetails(showExerciseDetails === exercise.id ? null : exercise.id)}
                            className="p-2 text-gray-400 hover:text-white transition-colors"
                          >
                            <FiInfo className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => addExerciseToWorkout(exercise)}
                            className="p-2 bg-lime-500 text-black rounded-lg hover:bg-lime-600 transition-colors"
                          >
                            <FiPlus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Detalhes do exercício */}
                      {showExerciseDetails === exercise.id && (
                        <div className="bg-gymGray-900/50 rounded-lg p-4 mt-3 space-y-3">
                          <div>
                            <h6 className="font-semibold text-lime-400 mb-2">Instruções:</h6>
                            <ul className="text-sm text-gray-300 space-y-1">
                              {exercise.instructions.map((instruction, idx) => (
                                <li key={idx}>• {instruction}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h6 className="font-semibold text-lime-400 mb-2">Dicas:</h6>
                            <ul className="text-sm text-gray-300 space-y-1">
                              {exercise.tips.map((tip, idx) => (
                                <li key={idx}>• {tip}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Exercícios Selecionados */}
              <div className="space-y-4">
                <h4 className="text-lg font-bold text-white">
                  Treino Atual ({selectedExercises.length} exercício{selectedExercises.length !== 1 ? 's' : ''})
                </h4>
                <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-hide">
                  {selectedExercises.map((workoutEx, index) => (
                    <div
                      key={index}
                      className="bg-gradient-to-br from-lime-500/10 to-lime-600/10 backdrop-blur-lg rounded-xl border border-lime-500/20 p-4"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h5 className="font-bold text-white">{workoutEx.exercise.name}</h5>
                        <div className="flex gap-1">
                          <button
                            onClick={() => duplicateExercise(index)}
                            className="p-1.5 text-gray-400 hover:text-white transition-colors"
                            title="Duplicar"
                          >
                            <FiCopy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => removeExerciseFromWorkout(index)}
                            className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"
                          >
                            <FiTrash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-3 text-sm">
                        <div>
                          <label className="block text-gray-400 mb-1">Séries</label>
                          <input
                            type="number"
                            value={workoutEx.sets}
                            onChange={(e) => updateExerciseDetails(index, 'sets', parseInt(e.target.value))}
                            className="w-full bg-gymGray-800 border border-gymGray-600 rounded px-2 py-1 text-white"
                            min="1"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-400 mb-1">Reps</label>
                          <input
                            type="text"
                            value={workoutEx.reps}
                            onChange={(e) => updateExerciseDetails(index, 'reps', e.target.value)}
                            className="w-full bg-gymGray-800 border border-gymGray-600 rounded px-2 py-1 text-white"
                            placeholder="8-12"
                          />
                        </div>
                        <div>
                          <label className="block text-gray-400 mb-1">Descanso</label>
                          <input
                            type="text"
                            value={workoutEx.rest}
                            onChange={(e) => updateExerciseDetails(index, 'rest', e.target.value)}
                            className="w-full bg-gymGray-800 border border-gymGray-600 rounded px-2 py-1 text-white"
                            placeholder="60s"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {selectedExercises.length > 0 && (
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setCurrentStep('groups')}
                  className="bg-gymGray-800 text-white font-medium px-6 py-3 rounded-xl border border-gymGray-600 hover:bg-gymGray-700 transition-all duration-300"
                >
                  Voltar
                </button>
                <button
                  onClick={() => setCurrentStep('members')}
                  className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-8 py-3 rounded-xl hover:from-lime-400 hover:to-lime-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loadingStudents}
                >
                  {loadingStudents ? 'Carregando alunos...' : 'Próximo: Selecionar Membros'}
                </button>
              </div>
            )}
          </div>
        );

      case 'members':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">3. Selecionar Membros</h3>
              <p className="text-gray-400">Escolha os alunos que receberão este treino</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {loadingStudents ? (
                <div className="md:col-span-3 p-6 bg-gymGray-800/50 border border-gymGray-700 rounded-xl text-center text-gray-300">
                  Carregando alunos...
                </div>
              ) : students.length === 0 ? (
                <div className="md:col-span-3 p-6 bg-gymGray-800/50 border border-gymGray-700 rounded-xl text-center text-gray-300 space-y-2">
                  <p>Nenhum aluno disponível. Cadastre um aluno antes de atribuir o treino.</p>
                  <a href="/teacher/students/new" className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-lime-500 text-black font-semibold hover:bg-lime-400 transition-colors">
                    Cadastrar Aluno
                  </a>
                </div>
              ) : (
                students.map((s) => {
                  const selected = selectedMembers.includes(s.uid);
                  return (
                    <div key={s.uid} className={`p-4 rounded-xl border ${selected ? 'border-lime-500 bg-gymGray-800/60' : 'border-gymGray-700 bg-gymGray-800/40'}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-white">{s.name || s.email}</div>
                          <div className="text-sm text-gray-400">{s.email}</div>
                        </div>
                        <div>
                          <button
                            onClick={() => {
                              setSelectedMembers(prev => prev.includes(s.uid) ? prev.filter(id => id !== s.uid) : [...prev, s.uid]);
                            }}
                            className={`px-3 py-1 rounded ${selected ? 'bg-lime-500 text-black' : 'bg-gymGray-700 text-gray-200'}`}
                          >
                            {selected ? 'Selecionado' : 'Selecionar'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => setCurrentStep('exercises')}
                className="bg-gymGray-800 text-white font-medium px-6 py-3 rounded-xl border border-gymGray-600 hover:bg-gymGray-700 transition-all duration-300"
              >
                Voltar
              </button>
              <button
                onClick={() => setCurrentStep('details')}
                className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-8 py-3 rounded-xl hover:from-lime-400 hover:to-lime-500 transition-all duration-300"
              >
                Próximo: Finalizar
              </button>
            </div>
          </div>
        );

      case 'details':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">3. Finalizar Treino</h3>
              <p className="text-gray-400">Adicione detalhes finais e salve seu treino</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Detalhes do Treino */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Treino *</label>
                  <input
                    type="text"
                    value={workoutName}
                    onChange={(e) => setWorkoutName(e.target.value)}
                    className="w-full bg-gymGray-800/50 border border-gymGray-600 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 focus:outline-none transition-all duration-300"
                    placeholder="Ex: Treino de Peito e Tríceps"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                  <textarea
                    value={workoutDescription}
                    onChange={(e) => setWorkoutDescription(e.target.value)}
                    className="w-full bg-gymGray-800/50 border border-gymGray-600 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 focus:outline-none transition-all duration-300"
                    placeholder="Adicione uma descrição para este treino..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Dificuldade</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as Workout['difficulty'])}
                    className="w-full bg-gymGray-800/50 border border-gymGray-600 rounded-xl px-4 py-3 text-white focus:border-lime-500 focus:ring-2 focus:ring-lime-500/20 focus:outline-none transition-all duration-300"
                  >
                    <option value="iniciante">Iniciante</option>
                    <option value="intermediario">Intermediário</option>
                    <option value="avancado">Avançado</option>
                  </select>
                </div>
              </div>

              {/* Preview do Treino */}
              <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg rounded-2xl border border-gymGray-600/30 p-6">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                  <FiTarget className="w-5 h-5 text-lime-400" />
                  Preview do Treino
                </h4>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <FiClock className="w-4 h-4 text-lime-400" />
                      <span className="text-sm text-gray-300">{estimatedDuration} min</span>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${difficultyColors[difficulty]} text-white`}>
                      {difficultyLabels[difficulty]}
                    </span>
                  </div>
                  
                  <div>
                    <h5 className="text-sm font-semibold text-white mb-2">Exercícios ({selectedExercises.length}):</h5>
                    <div className="space-y-1">
                      {selectedExercises.map((ex, idx) => (
                        <div key={idx} className="text-sm text-gray-300 flex justify-between">
                          <span>{ex.exercise.name}</span>
                          <span className="text-lime-400">{ex.sets}x{ex.reps}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => setCurrentStep('exercises')}
                className="bg-gymGray-800 text-white font-medium px-6 py-3 rounded-xl border border-gymGray-600 hover:bg-gymGray-700 transition-all duration-300"
              >
                Voltar
              </button>
              <button
                onClick={onCancel}
                className="bg-gymGray-800 text-white font-medium px-6 py-3 rounded-xl border border-gymGray-600 hover:bg-gymGray-700 transition-all duration-300"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveWorkout}
                className="bg-gradient-to-r from-lime-500 to-lime-600 text-black font-bold px-8 py-3 rounded-xl hover:from-lime-400 hover:to-lime-500 transition-all duration-300 flex items-center gap-2"
              >
                <FiSave className="w-5 h-5" />
                Salvar Treino
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gymDark via-gymGray-900 to-gymDark p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header com progresso */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-4">
            <span className="bg-gradient-to-r from-lime-400 to-lime-600 bg-clip-text text-transparent">
              Criador de Treinos
            </span>
          </h1>
          
          {/* Barra de progresso */}
          <div className="flex items-center justify-center gap-4 mb-6">
            {['groups', 'exercises', 'details'].map((step, index) => {
              const stepNames = ['Músculos', 'Exercícios', 'Detalhes'];
              const isActive = currentStep === step;
              const isCompleted = ['groups', 'exercises', 'details'].indexOf(currentStep) > index;
              
              return (
                <div key={step} className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    isActive 
                      ? 'bg-lime-500 text-black scale-110' 
                      : isCompleted 
                        ? 'bg-lime-600 text-white' 
                        : 'bg-gymGray-700 text-gray-400'
                  }`}>
                    {index + 1}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${isActive ? 'text-lime-400' : 'text-gray-400'}`}>
                    {stepNames[index]}
                  </span>
                  {index < 2 && <div className="w-8 h-0.5 bg-gymGray-600 mx-4" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Conteúdo do passo atual */}
        {getStepContent()}
      </div>
    </div>
  );
}