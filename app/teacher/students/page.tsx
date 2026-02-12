"use client";
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  FiUserPlus,
  FiEdit,
  FiTrash2,
  FiLock,
  FiUnlock,
  FiDollarSign,
  FiSearch,
  FiCalendar,
  FiPhone,
  FiMail,
  FiAlertCircle,
  FiClipboard,
  FiX,
  FiCheckCircle,
  FiActivity
} from 'react-icons/fi';
import DashboardLayout from '@/components/DashboardLayout';
import { safeStorage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import { fetchStudents, mapPaymentStatusToSupabase } from '@/lib/members';
import { useAuth } from '@/context/AuthProvider';
import type { User, PaymentStatus, WorkoutTemplate, Workout } from '@/types/index';
import { createWorkout, fetchWorkoutsByTeacher } from '@/lib/workouts';

export default function StudentsPage() {
  const router = useRouter();
  const { loading: authLoading, user } = useAuth();
  const [students, setStudents] = useState<User[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | PaymentStatus>('all');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [workoutsByStudent, setWorkoutsByStudent] = useState<Record<string, Workout>>({});
  const loadTemplates = useCallback(() => {
    const savedTemplates = safeStorage.getItem('workout-templates');
    if (savedTemplates) {
      setTemplates(JSON.parse(savedTemplates));
    }
  }, []);

  const loadStudents = useCallback(async () => {
    try {
      setLoadingStudents(true);
      const fetchedStudents = await fetchStudents();
      const today = new Date().toISOString().split('T')[0];
      const studentsNeedingBlock = fetchedStudents.filter(student =>
        student.paymentDueDate &&
        student.paymentDueDate < today &&
        !student.isBlocked
      );

      if (studentsNeedingBlock.length > 0) {
        const studentIds = studentsNeedingBlock.map(student => student.uid);
        const { error } = await supabase
          .from('users')
          .update({
            is_blocked: true,
            payment_status: 'overdue'
          })
          .in('id', studentIds);

        if (error) {
          throw error;
        }
      }

      const updatedStudents = fetchedStudents.map(student => {
        if (
          student.paymentDueDate &&
          student.paymentDueDate < today &&
          !(student.isBlocked && student.paymentStatus === 'blocked')
        ) {
          return {
            ...student,
            paymentStatus: 'expired' as PaymentStatus,
            isBlocked: true,
            blockedReason: 'Pagamento vencido'
          };
        }
        return student;
      });

      let cachedStudents: User[] = [];
      try {
        const cached = safeStorage.getItem('all-students');
        cachedStudents = cached ? JSON.parse(cached) : [];
      } catch (cacheError) {
        console.warn('Não foi possível ler cache local de alunos:', cacheError);
      }

      if (updatedStudents.length === 0 && cachedStudents.length > 0) {
        setStudents(cachedStudents);
        return;
      }

      const mergedStudents = [...updatedStudents];
      cachedStudents.forEach((cachedStudent) => {
        if (!mergedStudents.some(student => student.uid === cachedStudent.uid)) {
          mergedStudents.push(cachedStudent);
        }
      });

      setStudents(mergedStudents);
      safeStorage.setItem('all-students', JSON.stringify(mergedStudents));
    } catch (error) {
      console.error('Erro ao carregar alunos:', error);
      toast.error('Não foi possível carregar os alunos');
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  const loadWorkouts = useCallback(async () => {
    if (!user?.uid) return;

    try {
      const remoteWorkouts = await fetchWorkoutsByTeacher(user.uid);
      safeStorage.setItem('teacher-workouts', JSON.stringify(remoteWorkouts));

      const byStudent: Record<string, Workout> = {};
      remoteWorkouts.forEach((workout) => {
        if (!workout.studentId) return;
        const existing = byStudent[workout.studentId];
        if (!existing || new Date(existing.createdAt).getTime() < new Date(workout.createdAt).getTime()) {
          byStudent[workout.studentId] = workout;
        }
      });

      setWorkoutsByStudent(byStudent);
    } catch (error) {
      console.error('Erro ao carregar treinos:', error);
      try {
        const cached = JSON.parse(safeStorage.getItem('teacher-workouts') || '[]');
        const byStudent: Record<string, Workout> = {};
        cached.forEach((workout: Workout) => {
          if (!workout.studentId) return;
          const existing = byStudent[workout.studentId];
          if (!existing || new Date(existing.createdAt).getTime() < new Date(workout.createdAt).getTime()) {
            byStudent[workout.studentId] = workout;
          }
        });
        setWorkoutsByStudent(byStudent);
      } catch (cacheError) {
        console.error('Erro ao carregar treinos do cache:', cacheError);
      }
    }
  }, [user?.uid]);

  useEffect(() => {
    if (authLoading) return;
    void loadStudents();
    loadTemplates();
    void loadWorkouts();
  }, [authLoading, loadStudents, loadTemplates, loadWorkouts]);

  const handleDeleteStudent = async (studentId: string) => {
    if (!confirm('Tem certeza que deseja excluir este aluno? Esta ação não pode ser desfeita.')) return;

    try {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error('Sessão expirada. Faça login novamente.');
      }

      const response = await fetch(`/api/students/${studentId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      const result = await response.json().catch(() => ({ error: 'Erro inesperado.' }));

      if (!response.ok) {
        throw new Error(result?.error || 'Erro ao excluir aluno');
      }

      const updatedStudents = students.filter(student => student.uid !== studentId);
      setStudents(updatedStudents);
      safeStorage.setItem('all-students', JSON.stringify(updatedStudents));
      toast.success('Aluno excluído com sucesso');
    } catch (error: any) {
      console.error('Erro ao excluir aluno:', error);
      toast.error(error?.message || 'Não foi possível excluir o aluno');
    }
  };

  const handleToggleBlock = async (studentId: string) => {
    const targetStudent = students.find(student => student.uid === studentId);
    if (!targetStudent) return;

    const newBlockedStatus = !targetStudent.isBlocked;
    const newPaymentStatus: PaymentStatus = newBlockedStatus ? 'blocked' : 'active';

    try {
      const { error } = await supabase
        .from('users')
        .update({
          is_blocked: newBlockedStatus,
          payment_status: mapPaymentStatusToSupabase(newPaymentStatus)
        })
        .eq('id', studentId);

      if (error) {
        throw error;
      }

      const updatedStudents = students.map(student => {
        if (student.uid !== studentId) return student;
        return {
          ...student,
          isBlocked: newBlockedStatus,
          paymentStatus: newPaymentStatus,
          blockedReason: newBlockedStatus ? 'Bloqueado manualmente pelo professor' : undefined
        };
      });

      setStudents(updatedStudents);
      safeStorage.setItem('all-students', JSON.stringify(updatedStudents));
      toast.success('Status do aluno atualizado');
    } catch (error) {
      console.error('Erro ao atualizar status do aluno:', error);
      toast.error('Não foi possível atualizar o status do aluno');
    }
  };

  const handleOpenTemplateModal = (student: User) => {
    setSelectedStudent(student);
    setSelectedTemplate('');
    setShowTemplateModal(true);
  };

  const handleApplyTemplate = async () => {
    if (!selectedTemplate || !selectedStudent) {
      toast.error('Selecione um template');
      return;
    }

    if (!user?.uid) {
      toast.error('Você precisa estar autenticado para aplicar um template');
      return;
    }

    const template = templates.find(t => t.id === selectedTemplate);
    if (!template) {
      toast.error('Template não encontrado');
      return;
    }

    let newWorkout: Workout | null = null;
    try {
      newWorkout = await createWorkout({
        title: template.name,
        description: template.description,
        teacherId: user.uid,
        studentId: selectedStudent.uid,
        exercises: template.exercises || []
      });
    } catch (error) {
      console.error('Erro ao criar treino via Supabase:', error);
      toast.error('Não foi possível criar o treino.');
      return;
    }

    const decoratedWorkout: Workout = {
      ...newWorkout,
      isTemplate: false,
      templateCategory: template.category as any
    };

    const savedWorkouts = safeStorage.getItem('teacher-workouts');
    const workouts = savedWorkouts ? JSON.parse(savedWorkouts) : [];
    safeStorage.setItem('teacher-workouts', JSON.stringify([decoratedWorkout, ...workouts]));

    setWorkoutsByStudent(prev => ({
      ...prev,
      [selectedStudent.uid]: decoratedWorkout
    }));

    // Update template usage count
    const updatedTemplates = templates.map(t => 
      t.id === selectedTemplate 
        ? { ...t, timesUsed: (t.timesUsed || 0) + 1 }
        : t
    );
    setTemplates(updatedTemplates);
    safeStorage.setItem('workout-templates', JSON.stringify(updatedTemplates));

    toast.success(`Template "${template.name}" aplicado ao aluno ${selectedStudent.name}`);
    setShowTemplateModal(false);
    setSelectedStudent(null);
    setSelectedTemplate('');
  };

  const getStatusBadge = (student: User) => {
    if (student.isBlocked) {
      return <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">Bloqueado</span>;
    }
    
    switch (student.paymentStatus) {
      case 'active':
        return <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium">Ativo</span>;
      case 'pending':
        return <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium">Pendente</span>;
      case 'expired':
        return <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium">Expirado</span>;
      default:
        return <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-xs font-medium">Indefinido</span>;
    }
  };

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterStatus === 'all' ||
      (filterStatus === 'blocked' ? student.isBlocked : student.paymentStatus === filterStatus);
    return matchesSearch && matchesFilter;
  });

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Gerenciar Alunos</h2>
            <p className="text-gray-400 mt-1">Total: {students.length} alunos</p>
          </div>
          
          <Link
            href="/teacher/students/new"
            className="btn-primary flex items-center gap-2"
          >
            <FiUserPlus className="w-5 h-5" />
            Novo Aluno
          </Link>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="input"
            >
              <option value="all">Todos os Status</option>
              <option value="active">Ativos</option>
              <option value="pending">Pendentes</option>
              <option value="expired">Expirados</option>
              <option value="blocked">Bloqueados</option>
            </select>
          </div>
        </div>

        {/* Students List */}
        <div className="grid gap-4">
          {loadingStudents ? (
            <div className="card text-center py-12">
              <div className="text-gray-300">Carregando alunos...</div>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="card text-center py-12">
              <FiAlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Nenhum aluno encontrado</h3>
              <p className="text-gray-400">
                {searchTerm ? 'Tente uma busca diferente' : 'Adicione seu primeiro aluno'}
              </p>
            </div>
          ) : (
            filteredStudents.map(student => (
              <div key={student.uid} className="card hover:border-lime-500/30 transition-all duration-200">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    {/* Avatar */}
                    <div className="w-16 h-16 bg-gradient-to-br from-lime-400 to-lime-600 rounded-xl flex items-center justify-center text-black font-bold text-xl flex-shrink-0">
                      {student.name?.[0]?.toUpperCase() || 'A'}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-white">{student.name}</h3>
                        {/* Badge de Anamnese */}
                        {student.anamnese ? (
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full flex items-center gap-1">
                            <FiCheckCircle className="w-3 h-3" />
                            Anamnese OK
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-xs rounded-full flex items-center gap-1">
                            <FiAlertCircle className="w-3 h-3" />
                            Sem Anamnese
                          </span>
                        )}
                        {getStatusBadge(student)}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center gap-2 text-gray-400">
                          <FiMail className="w-4 h-4" />
                          {student.email}
                        </div>
                        
                        {student.phone && (
                          <div className="flex items-center gap-2 text-gray-400">
                            <FiPhone className="w-4 h-4" />
                            {student.phone}
                          </div>
                        )}

                        {student.paymentDueDate && (
                          <div className="flex items-center gap-2 text-gray-400">
                            <FiCalendar className="w-4 h-4" />
                            Vencimento: {new Date(student.paymentDueDate).toLocaleDateString('pt-BR')}
                          </div>
                        )}

                        {student.paymentAmount && (
                          <div className="flex items-center gap-2 text-gray-400">
                            <FiDollarSign className="w-4 h-4" />
                            R$ {student.paymentAmount.toFixed(2)}
                          </div>
                        )}
                      </div>

                      {student.isBlocked && student.blockedReason && (
                        <div className="mt-2 bg-red-500/10 border border-red-500/20 rounded-lg p-2">
                          <p className="text-red-400 text-sm flex items-center gap-2">
                            <FiAlertCircle className="w-4 h-4" />
                            {student.blockedReason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenTemplateModal(student)}
                      className="btn-secondary p-2"
                      title="Aplicar Template"
                    >
                      <FiClipboard className="w-5 h-5" />
                    </button>

                    {workoutsByStudent[student.uid] ? (
                      <Link
                        href={`/teacher/workouts/${workoutsByStudent[student.uid].id}`}
                        className="btn-secondary p-2 inline-flex items-center justify-center"
                        title="Editar treino do aluno"
                      >
                        <FiActivity className="w-5 h-5" />
                      </Link>
                    ) : (
                      <button
                        className="btn-secondary p-2 opacity-50 cursor-not-allowed"
                        title="Aluno sem treino aplicado"
                        disabled
                      >
                        <FiActivity className="w-5 h-5" />
                      </button>
                    )}

                    <Link
                      href={`/teacher/students/${student.uid}/edit`}
                      className="btn-secondary p-2 inline-flex items-center justify-center"
                      title="Editar"
                    >
                      <FiEdit className="w-5 h-5" />
                    </Link>

                    <button
                      onClick={() => handleToggleBlock(student.uid)}
                      className={`p-2 rounded-xl transition-all duration-200 ${
                        student.isBlocked
                          ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                          : 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                      }`}
                      title={student.isBlocked ? 'Desbloquear' : 'Bloquear'}
                    >
                      {student.isBlocked ? <FiUnlock className="w-5 h-5" /> : <FiLock className="w-5 h-5" />}
                    </button>

                    <button
                      onClick={() => handleDeleteStudent(student.uid)}
                      className="btn-secondary p-2 hover:bg-red-500/20 hover:text-red-400"
                      title="Excluir"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-purple-500/20">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">
                Aplicar Template para {selectedStudent?.name}
              </h2>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="p-2 hover:bg-gray-800 rounded-xl transition-all"
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>

            {templates.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-4">Nenhum template disponível</p>
                <button
                  onClick={() => router.push('/teacher/templates/new')}
                  className="btn-primary"
                >
                  Criar Primeiro Template
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3 mb-6">
                  {templates.map((template) => (
                    <label
                      key={template.id}
                      className={`block p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedTemplate === template.id
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-gray-700 hover:border-gray-600'
                      }`}
                    >
                      <input
                        type="radio"
                        name="template"
                        value={template.id}
                        checked={selectedTemplate === template.id}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="sr-only"
                      />
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white mb-1">{template.name}</h3>
                          {template.description && (
                            <p className="text-sm text-gray-400 mb-2">{template.description}</p>
                          )}
                          <div className="flex flex-wrap gap-2">
                            <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-xs">
                              {template.category}
                            </span>
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs">
                              {template.difficulty}
                            </span>
                            {template.duration && (
                              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs">
                                {template.duration} min
                              </span>
                            )}
                            {template.workoutDays && template.workoutDays.length > 0 && (
                              <span className="px-2 py-1 bg-orange-500/20 text-orange-400 rounded-lg text-xs">
                                {template.workoutDays.length} dia(s)
                              </span>
                            )}
                          </div>
                        </div>
                        {selectedTemplate === template.id && (
                          <div className="ml-4 w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowTemplateModal(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleApplyTemplate}
                    disabled={!selectedTemplate}
                    className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Aplicar Template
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
