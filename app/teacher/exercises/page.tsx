"use client";
import { safeStorage } from '@/lib/storage';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { toast } from 'react-hot-toast';
import { 
  FiPlus, 
  FiEdit, 
  FiTrash2, 
  FiSearch,
  FiActivity,
  FiSave,
  FiX,
  FiYoutube,
  FiInfo
} from 'react-icons/fi';
import type { Exercise } from '@/types/index';

export default function ExercisesLibraryPage() {
  const router = useRouter();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    muscleGroup: '',
    equipment: '',
    difficulty: 'intermediate' as 'beginner' | 'intermediate' | 'advanced',
    videoUrl: '',
    notes: ''
  });

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = () => {
    const saved = safeStorage.getItem('custom-exercises');
    if (saved) {
      setExercises(JSON.parse(saved));
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!formData.name) {
      toast.error('Nome do exercício é obrigatório');
      return;
    }

    if (editingExercise) {
      // Update existing
      const updated = exercises.map(ex => 
        ex.id === editingExercise.id 
          ? { ...ex, ...formData, isCustom: true }
          : ex
      );
      setExercises(updated);
      safeStorage.setItem('custom-exercises', JSON.stringify(updated));
      toast.success('Exercício atualizado!');
    } else {
      // Create new
      const newExercise: Exercise = {
        id: `custom-${Date.now()}`,
        name: formData.name,
        muscleGroup: formData.muscleGroup,
        equipment: formData.equipment,
        difficulty: formData.difficulty,
        videoUrl: formData.videoUrl,
        notes: formData.notes,
        sets: 3,
        reps: '10-12',
        restSeconds: 60,
        isCustom: true
      };
      const updated = [...exercises, newExercise];
      setExercises(updated);
      safeStorage.setItem('custom-exercises', JSON.stringify(updated));
      toast.success('Exercício criado!');
    }

    handleCloseModal();
  };

  const handleEdit = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setFormData({
      name: exercise.name,
      muscleGroup: exercise.muscleGroup || '',
      equipment: exercise.equipment || '',
      difficulty: exercise.difficulty || 'intermediate',
      videoUrl: exercise.videoUrl || '',
      notes: exercise.notes || ''
    });
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja excluir este exercício?')) {
      const updated = exercises.filter(ex => ex.id !== id);
      setExercises(updated);
      safeStorage.setItem('custom-exercises', JSON.stringify(updated));
      toast.success('Exercício excluído!');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingExercise(null);
    setFormData({
      name: '',
      muscleGroup: '',
      equipment: '',
      difficulty: 'intermediate',
      videoUrl: '',
      notes: ''
    });
  };

  const filteredExercises = exercises.filter(ex =>
    ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ex.muscleGroup?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getDifficultyBadge = (difficulty: string) => {
    const colors = {
      beginner: 'bg-green-500/20 text-green-400',
      intermediate: 'bg-yellow-500/20 text-yellow-400',
      advanced: 'bg-red-500/20 text-red-400'
    };
    const labels = {
      beginner: 'Iniciante',
      intermediate: 'Intermediário',
      advanced: 'Avançado'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[difficulty as keyof typeof colors] || colors.intermediate}`}>
        {labels[difficulty as keyof typeof labels] || 'Intermediário'}
      </span>
    );
  };

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Biblioteca de Exercícios</h2>
            <p className="text-gray-400 mt-1">{exercises.length} exercícios cadastrados</p>
          </div>
          
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <FiPlus className="w-5 h-5" />
            Novo Exercício
          </button>
        </div>

        {/* Search */}
        <div className="card">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar exercício..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Exercises Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredExercises.map(exercise => (
            <div key={exercise.id} className="card hover:border-lime-500/30 transition-all duration-200">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FiActivity className="w-5 h-5 text-lime-400" />
                  <h3 className="font-bold text-white">{exercise.name}</h3>
                </div>
                {getDifficultyBadge(exercise.difficulty || 'intermediate')}
              </div>

              <div className="space-y-2 text-sm text-gray-400 mb-4">
                {exercise.muscleGroup && (
                  <p>Grupo: {exercise.muscleGroup}</p>
                )}
                {exercise.equipment && (
                  <p>Equipamento: {exercise.equipment}</p>
                )}
                {exercise.videoUrl && (
                  <a 
                    href={exercise.videoUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-lime-400 hover:text-lime-300"
                  >
                    <FiYoutube className="w-4 h-4" />
                    Ver vídeo
                  </a>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(exercise)}
                  className="btn-secondary flex-1 flex items-center justify-center gap-2"
                >
                  <FiEdit className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(exercise.id)}
                  className="btn-secondary p-2 hover:bg-red-500/20 hover:text-red-400"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredExercises.length === 0 && (
          <div className="card text-center py-12">
            <FiActivity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Nenhum exercício encontrado</h3>
            <p className="text-gray-400 mb-4">
              {searchTerm ? 'Tente uma busca diferente' : 'Crie seu primeiro exercício personalizado'}
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary mx-auto"
            >
              Criar Exercício
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gymGray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-white">
                {editingExercise ? 'Editar Exercício' : 'Novo Exercício'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-white"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome do Exercício *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="input"
                  placeholder="Ex: Supino Reto"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Grupo Muscular
                  </label>
                  <select
                    value={formData.muscleGroup}
                    onChange={(e) => handleInputChange('muscleGroup', e.target.value)}
                    className="input"
                  >
                    <option value="">Selecione...</option>
                    <option value="Peito">Peito</option>
                    <option value="Costas">Costas</option>
                    <option value="Ombros">Ombros</option>
                    <option value="Bíceps">Bíceps</option>
                    <option value="Tríceps">Tríceps</option>
                    <option value="Pernas">Pernas</option>
                    <option value="Quadríceps">Quadríceps</option>
                    <option value="Posterior">Posterior (Coxa)</option>
                    <option value="Glúteos">Glúteos</option>
                    <option value="Panturrilha">Panturrilha</option>
                    <option value="Abdômen">Abdômen</option>
                    <option value="Antebraço">Antebraço</option>
                    <option value="Trapézio">Trapézio</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Equipamento
                  </label>
                  <select
                    value={formData.equipment}
                    onChange={(e) => handleInputChange('equipment', e.target.value)}
                    className="input"
                  >
                    <option value="">Selecione...</option>
                    <option value="Livre">Peso Livre</option>
                    <option value="Barra">Barra</option>
                    <option value="Halteres">Halteres</option>
                    <option value="Máquina">Máquina</option>
                    <option value="Cabo">Cabo/Polia</option>
                    <option value="Peso Corporal">Peso Corporal</option>
                    <option value="Elástico">Elástico/Banda</option>
                    <option value="Kettlebell">Kettlebell</option>
                    <option value="TRX">TRX</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Dificuldade
                </label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => handleInputChange('difficulty', e.target.value)}
                  className="input"
                >
                  <option value="beginner">Iniciante</option>
                  <option value="intermediate">Intermediário</option>
                  <option value="advanced">Avançado</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                  <FiYoutube className="w-4 h-4 text-red-500" />
                  URL do Vídeo (YouTube)
                </label>
                <input
                  type="url"
                  value={formData.videoUrl}
                  onChange={(e) => handleInputChange('videoUrl', e.target.value)}
                  className="input"
                  placeholder="https://youtube.com/watch?v=..."
                />
                <p className="text-xs text-gray-400 mt-1">
                  Cole o link do YouTube com a demonstração do exercício
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Observações
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  className="input min-h-[80px] resize-vertical"
                  placeholder="Dicas de execução, variações, cuidados..."
                  rows={3}
                />
              </div>

              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <FiInfo className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-gray-300">
                    <p className="font-medium text-blue-400 mb-1">Dica:</p>
                    <p>Você pode editar esses exercícios a qualquer momento e usá-los na criação de treinos!</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCloseModal}
                  className="btn-secondary flex-1"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <FiSave className="w-4 h-4" />
                  {editingExercise ? 'Salvar Alterações' : 'Criar Exercício'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
