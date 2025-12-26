"use client";
import { useState, useEffect, useCallback, Suspense } from 'react';
import { useAuth } from '@/context/AuthProvider';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { toast } from 'react-hot-toast';
import { 
  FiPlus, 
  FiEdit2, 
  FiTrash2, 
  FiCopy, 
  FiSearch,
  FiFilter,
  FiUsers,
  FiClock,
  FiTrendingUp,
  FiZap,
  FiActivity,
  FiUserCheck,
  FiX
} from 'react-icons/fi';
import type { WorkoutTemplate, User } from '@/types/index';
import { fetchStudents } from '@/lib/members';
import { fetchTemplatesByTeacher, createTemplate, deleteTemplate, incrementTemplateUsage } from '@/lib/templates';
import { createWorkout } from '@/lib/workouts';
import { safeStorage } from '@/lib/storage';

function TemplatesContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkoutTemplate | null>(null);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [selectedTemplateForStudent, setSelectedTemplateForStudent] = useState<WorkoutTemplate | null>(null);
  const [students, setStudents] = useState<User[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [applyingTemplate, setApplyingTemplate] = useState(false);

  useEffect(() => {
    try {
      const cachedTemplates = safeStorage.getItem('workout-templates');
      if (cachedTemplates) {
        setTemplates(JSON.parse(cachedTemplates));
      }
    } catch (error) {
      console.error('Erro ao carregar templates em cache:', error);
    }

    try {
      const cachedStudents = safeStorage.getItem('all-students');
      if (cachedStudents) {
        setStudents(JSON.parse(cachedStudents));
      }
    } catch (error) {
      console.error('Erro ao carregar alunos em cache:', error);
    }
  }, []);

  const loadTemplates = useCallback(async () => {
    if (!user?.uid) {
      setLoadingTemplates(false);
      return;
    }

    try {
      setLoadingTemplates(true);
      const remoteTemplates = await fetchTemplatesByTeacher(user.uid);
      setTemplates(remoteTemplates);
      safeStorage.setItem('workout-templates', JSON.stringify(remoteTemplates));
    } catch (error) {
      console.error('Erro ao carregar templates:', error);
      const cached = safeStorage.getItem('workout-templates');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setTemplates(parsed);
          toast.error('Não foi possível atualizar os templates. Exibindo dados em cache.');
        } catch (cacheError) {
          console.error('Erro ao interpretar templates em cache:', cacheError);
          toast.error('Não foi possível carregar os templates.');
        }
      } else {
        toast.error('Não foi possível carregar os templates.');
      }
    } finally {
      setLoadingTemplates(false);
    }
  }, [user?.uid]);

  const loadStudents = useCallback(async () => {
    try {
      setLoadingStudents(true);
      const remoteStudents = await fetchStudents();
      setStudents(remoteStudents);
      safeStorage.setItem('all-students', JSON.stringify(remoteStudents));
    } catch (error) {
      console.error('Erro ao carregar alunos:', error);
      const cached = safeStorage.getItem('all-students');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setStudents(parsed);
          toast.error('Não foi possível atualizar os alunos. Exibindo dados em cache.');
        } catch (cacheError) {
          console.error('Erro ao interpretar alunos em cache:', cacheError);
          toast.error('Não foi possível carregar os alunos.');
        }
      } else {
        toast.error('Não foi possível carregar os alunos.');
      }
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      return;
    }
    void loadTemplates();
    void loadStudents();
  }, [user?.uid, loadStudents, loadTemplates]);

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este template?')) {
      return;
    }

    try {
      await deleteTemplate(id);
      setTemplates(prev => {
        const updated = prev.filter(t => t.id !== id);
        safeStorage.setItem('workout-templates', JSON.stringify(updated));
        return updated;
      });
      toast.success('Template excluído com sucesso!');
    } catch (error) {
      console.error('Erro ao excluir template:', error);
      toast.error('Não foi possível excluir o template.');
    }
  };

  const handleDuplicate = async (template: WorkoutTemplate) => {
    if (!user?.uid) {
      toast.error('Você precisa estar autenticado para duplicar um template.');
      return;
    }

    try {
      const duplicated = await createTemplate(user.uid, {
        name: `${template.name} (Cópia)`,
        description: template.description,
        category: template.category,
        difficulty: template.difficulty,
        duration: template.duration,
        exercises: template.exercises ?? [],
        workoutDays: template.workoutDays,
        isPublic: template.isPublic ?? false,
        timesUsed: 0,
      });
      setTemplates(prev => {
        const updated = [duplicated, ...prev];
        safeStorage.setItem('workout-templates', JSON.stringify(updated));
        return updated;
      });
      toast.success('Template duplicado com sucesso!');
    } catch (error) {
      console.error('Erro ao duplicar template:', error);
      toast.error('Não foi possível duplicar o template.');
    }
  };

  const handleOpenStudentModal = (template: WorkoutTemplate) => {
    setSelectedTemplateForStudent(template);
    setSelectedStudent('');
    setStudentSearchTerm('');
    setShowStudentModal(true);
    if (!students.length && !loadingStudents) {
      void loadStudents();
    }
  };

  const handleApplyTemplateToStudent = async () => {
    if (!selectedStudent || !selectedTemplateForStudent) {
      toast.error('Selecione um aluno');
      return;
    }

    if (!user?.uid) {
      toast.error('Você precisa estar autenticado para aplicar um template.');
      return;
    }

    const student = students.find(s => s.uid === selectedStudent);
    if (!student) {
      toast.error('Aluno não encontrado');
      return;
    }

    try {
      setApplyingTemplate(true);
      const workout = await createWorkout({
        title: selectedTemplateForStudent.name,
        description: selectedTemplateForStudent.description,
        teacherId: user.uid,
        studentId: student.uid,
        exercises: selectedTemplateForStudent.exercises ?? [],
      });

      try {
        const cachedWorkouts = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
        const decoratedWorkout = {
          ...workout,
          isTemplate: false,
          templateCategory: selectedTemplateForStudent.category,
        };
        safeStorage.setItem('teacher-workouts', JSON.stringify([decoratedWorkout, ...cachedWorkouts]));
      } catch (cacheError) {
        console.error('Erro ao atualizar cache de treinos:', cacheError);
      }

      await incrementTemplateUsage(selectedTemplateForStudent.id);

      setTemplates(prev => {
        const updated = prev.map(t =>
          t.id === selectedTemplateForStudent.id
            ? { ...t, timesUsed: (t.timesUsed ?? 0) + 1 }
            : t
        );
        safeStorage.setItem('workout-templates', JSON.stringify(updated));
        return updated;
      });

      toast.success(`Template "${selectedTemplateForStudent.name}" aplicado ao aluno ${student.name}`);
      setShowStudentModal(false);
      setSelectedTemplateForStudent(null);
      setSelectedStudent('');
    } catch (error) {
      console.error('Erro ao aplicar template:', error);
      toast.error('Não foi possível aplicar o template.');
    } finally {
      setApplyingTemplate(false);
    }
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || template.category === filterCategory;
    const matchesDifficulty = filterDifficulty === 'all' || template.difficulty === filterDifficulty;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const filteredStudents = students.filter(student => 
    student.name?.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
    student.email?.toLowerCase().includes(studentSearchTerm.toLowerCase())
  );

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'hipertrofia': return <FiTrendingUp className="w-5 h-5" />;
      case 'emagrecimento': return <FiZap className="w-5 h-5" />;
      case 'condicionamento': return <FiActivity className="w-5 h-5" />;
      case 'funcional': return <FiUsers className="w-5 h-5" />;
      default: return <FiActivity className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'hipertrofia': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'emagrecimento': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'condicionamento': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'iniciante': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'intermediario': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'avancado': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'funcional': return 'bg-pink-500/20 text-pink-400 border-pink-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch(difficulty) {
      case 'beginner': return 'Iniciante';
      case 'intermediate': return 'Intermediário';
      case 'advanced': return 'Avançado';
      default: return difficulty;
    }
  };

  return (
    <DashboardLayout userRole="teacher">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Templates de Treinos</h1>
            <p className="text-gray-400">Crie templates reutilizáveis para seus alunos</p>
          </div>
          <button
            onClick={() => router.push('/teacher/templates/new')}
            className="btn-primary mt-4 md:mt-0"
          >
            <FiPlus className="w-5 h-5" />
            Criar Template
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total de Templates</p>
                <p className="text-2xl font-bold text-white">{templates.length}</p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <FiActivity className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Templates Públicos</p>
                <p className="text-2xl font-bold text-white">{templates.filter(t => t.isPublic).length}</p>
              </div>
              <div className="p-3 bg-green-500/20 rounded-lg">
                <FiUsers className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total de Usos</p>
                <p className="text-2xl font-bold text-white">
                  {templates.reduce((sum, t) => sum + (t.timesUsed || 0), 0)}
                </p>
              </div>
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <FiTrendingUp className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar templates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="input"
            >
              <option value="all">Todas as Categorias</option>
              <option value="hipertrofia">Hipertrofia</option>
              <option value="emagrecimento">Emagrecimento</option>
              <option value="condicionamento">Condicionamento</option>
              <option value="iniciante">Iniciante</option>
              <option value="intermediario">Intermediário</option>
              <option value="avancado">Avançado</option>
              <option value="funcional">Funcional</option>
              <option value="outro">Outro</option>
            </select>

            <select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="input"
            >
              <option value="all">Todas as Dificuldades</option>
              <option value="beginner">Iniciante</option>
              <option value="intermediate">Intermediário</option>
              <option value="advanced">Avançado</option>
            </select>
          </div>
        </div>

        {/* Templates Grid */}
        {loadingTemplates && templates.length === 0 ? (
          <div className="card text-center py-12">
            <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Carregando templates...</h3>
            <p className="text-gray-400">Buscando dados no Supabase</p>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="card text-center py-12">
            <FiActivity className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Nenhum template encontrado</h3>
            <p className="text-gray-400 mb-4">
              {searchTerm || filterCategory !== 'all' || filterDifficulty !== 'all'
                ? 'Tente ajustar os filtros'
                : 'Comece criando seu primeiro template'}
            </p>
            <button
              onClick={() => router.push('/teacher/templates/new')}
              className="btn-primary"
            >
              <FiPlus className="w-5 h-5" />
              Criar Template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTemplates.map(template => (
              <div key={template.id} className="card hover:border-lime-500/30 transition-all">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${getCategoryColor(template.category)}`}>
                      {getCategoryIcon(template.category)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{template.name}</h3>
                      <p className="text-xs text-gray-400">{template.duration}</p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">{template.description}</p>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`px-2 py-1 rounded text-xs font-medium border ${getCategoryColor(template.category)}`}>
                    {template.category}
                  </span>
                  <span className="px-2 py-1 rounded text-xs font-medium bg-gray-500/20 text-gray-400 border border-gray-500/30">
                    {getDifficultyLabel(template.difficulty)}
                  </span>
                  {template.isPublic && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                      Público
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="flex items-center gap-4 text-sm text-gray-400 mb-4 pb-4 border-b border-gray-700">
                  <div className="flex items-center gap-1">
                    <FiActivity className="w-4 h-4" />
                    <span>{template.exercises.length} exercícios</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FiUsers className="w-4 h-4" />
                    <span>{template.timesUsed || 0} usos</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenStudentModal(template)}
                    className="btn-primary flex-1 text-sm"
                    title="Aplicar a Aluno"
                  >
                    <FiUserCheck className="w-4 h-4" />
                    Aplicar
                  </button>
                  <button
                    onClick={() => router.push(`/teacher/templates/${template.id}/edit`)}
                    className="btn-secondary text-sm"
                    title="Editar"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDuplicate(template)}
                    className="btn-secondary text-sm"
                    title="Duplicar"
                  >
                    <FiCopy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="btn-secondary text-red-400 hover:bg-red-500/10 text-sm"
                    title="Excluir"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student Selection Modal */}
      {showStudentModal && selectedTemplateForStudent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-purple-500/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Aplicar &quot;{selectedTemplateForStudent.name}&quot; a um Aluno
              </h2>
              <button
                onClick={() => setShowStudentModal(false)}
                className="p-2 hover:bg-gray-800 rounded-xl transition-all"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            {loadingStudents ? (
              <div className="text-center py-8 text-gray-400">
                <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
                Carregando alunos...
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-4">Nenhum aluno cadastrado</p>
                <button
                  onClick={() => router.push('/teacher/students/new')}
                  className="btn-primary"
                >
                  Cadastrar Primeiro Aluno
                </button>
              </div>
            ) : (
              <>
                {/* Search */}
                <div className="mb-4">
                  <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Buscar aluno por nome ou email..."
                      value={studentSearchTerm}
                      onChange={(e) => setStudentSearchTerm(e.target.value)}
                      className="input pl-10 w-full"
                    />
                  </div>
                </div>

                {/* Students List */}
                <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
                  {filteredStudents.length === 0 ? (
                    <p className="text-gray-400 text-center py-4">Nenhum aluno encontrado</p>
                  ) : (
                    filteredStudents.map((student) => (
                      <label
                        key={student.uid}
                        className={`block p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedStudent === student.uid
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-gray-700 hover:border-gray-600'
                        }`}
                      >
                        <input
                          type="radio"
                          name="student"
                          value={student.uid}
                          checked={selectedStudent === student.uid}
                          onChange={(e) => setSelectedStudent(e.target.value)}
                          className="sr-only"
                        />
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                              {student.name?.[0]?.toUpperCase() || 'A'}
                            </div>
                            <div>
                              <h3 className="font-semibold text-white">{student.name}</h3>
                              <p className="text-sm text-gray-400">{student.email}</p>
                            </div>
                          </div>
                          {selectedStudent === student.uid && (
                            <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </label>
                    ))
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowStudentModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleApplyTemplateToStudent}
                    disabled={!selectedStudent || applyingTemplate || loadingStudents}
                    className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {applyingTemplate ? 'Aplicando...' : 'Aplicar Template'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <TemplatesContent />
    </Suspense>
  );
}
