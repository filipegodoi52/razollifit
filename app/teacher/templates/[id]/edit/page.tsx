"use client";
import { safeStorage } from '@/lib/storage';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import WorkoutBuilder from '@/components/WorkoutBuilder';
import { toast } from 'react-hot-toast';
import { FiSave, FiX } from 'react-icons/fi';
import type { WorkoutTemplate, Exercise } from '@/types/index';

function EditTemplateContent() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const templateId = params.id as string;
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'hipertrofia' as WorkoutTemplate['category'],
    difficulty: 'intermediate' as WorkoutTemplate['difficulty'],
    duration: '',
    isPublic: true,
  });
  
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const loadTemplate = () => {
    const templates = JSON.parse(safeStorage.getItem('workout-templates') || '[]');
    const template: WorkoutTemplate | undefined = templates.find((t: WorkoutTemplate) => t.id === templateId);
    
    if (template) {
      setFormData({
        name: template.name,
        description: template.description,
        category: template.category,
        difficulty: template.difficulty,
        duration: template.duration,
        isPublic: template.isPublic || true,
      });
      setExercises(template.exercises);
    } else {
      toast.error('Template não encontrado');
      router.push('/teacher/templates');
    }
    setLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Digite um nome para o template');
      return;
    }
    
    if (exercises.length === 0) {
      toast.error('Adicione pelo menos um exercício');
      return;
    }

    const templates = JSON.parse(safeStorage.getItem('workout-templates') || '[]');
    const index = templates.findIndex((t: WorkoutTemplate) => t.id === templateId);
    
    if (index !== -1) {
      const updatedTemplate: WorkoutTemplate = {
        ...templates[index],
        name: formData.name,
        description: formData.description,
        category: formData.category,
        difficulty: formData.difficulty,
        duration: formData.duration,
        isPublic: formData.isPublic,
        exercises: exercises,
      };
      
      templates[index] = updatedTemplate;
      safeStorage.setItem('workout-templates', JSON.stringify(templates));
      
      toast.success('Template atualizado com sucesso!');
      router.push('/teacher/templates');
    } else {
      toast.error('Erro ao atualizar template');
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

  return (
    <DashboardLayout userRole="teacher">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Editar Template</h1>
            <p className="text-gray-400">Atualize as informações do template</p>
          </div>
          <button
            onClick={() => router.back()}
            className="btn-secondary flex items-center gap-2"
          >
            <FiX /> Cancelar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Informações Básicas */}
          <div className="card">
            <h2 className="text-xl font-bold text-white mb-4">Informações do Template</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Template *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input"
                  placeholder="Ex: Treino ABC Hipertrofia"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Descrição</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input min-h-[100px]"
                  placeholder="Descreva o objetivo deste template..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Categoria *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value as WorkoutTemplate['category']})}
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
                  <label className="block text-sm font-medium text-gray-300 mb-2">Dificuldade *</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({...formData, difficulty: e.target.value as WorkoutTemplate['difficulty']})}
                    className="input"
                    required
                  >
                    <option value="beginner">Iniciante</option>
                    <option value="intermediate">Intermediário</option>
                    <option value="advanced">Avançado</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Duração</label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    className="input"
                    placeholder="Ex: 45 min"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) => setFormData({...formData, isPublic: e.target.checked})}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-lime-500 focus:ring-lime-500"
                />
                <label htmlFor="isPublic" className="text-sm text-gray-300">
                  Disponibilizar para outros professores
                </label>
              </div>
            </div>
          </div>

          {/* WorkoutBuilder para editar exercícios */}
          <div className="card">
            <h2 className="text-xl font-bold text-white mb-4">Exercícios</h2>
            <p className="text-sm text-gray-400 mb-4">
              Configure os exercícios deste template. Você poderá ajustar para cada aluno depois.
            </p>
            {/* Aqui você pode adicionar uma interface simplificada para gerenciar exercícios */}
            <div className="text-gray-400 text-sm">
              <p>Total de exercícios: {exercises.length}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="btn-primary flex items-center gap-2"
            >
              <FiSave /> Salvar Alterações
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
