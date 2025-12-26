"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/context/AuthProvider';
import { safeStorage } from '@/lib/storage';
import { fetchStudents } from '@/lib/members';
import { fetchTemplatesByTeacher } from '@/lib/templates';
import { fetchWorkoutsByTeacher } from '@/lib/workouts';
import type { User as AppUser, WorkoutTemplate, Workout } from '@/types/index';
import { 
  FiUsers, 
  FiActivity, 
  FiDollarSign, 
  FiTrendingUp,
  FiCalendar,
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiTarget,
  FiClipboard
} from 'react-icons/fi';

export default function TeacherDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [students, setStudents] = useState<AppUser[]>([]);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loadingDashboard, setLoadingDashboard] = useState(false);

  useEffect(() => {
    const savedStudents = safeStorage.getItem('all-students');
    if (savedStudents) {
      try {
        setStudents(JSON.parse(savedStudents));
      } catch (error) {
        console.error('Erro ao carregar alunos do cache local:', error);
      }
    }

    const savedTemplates = safeStorage.getItem('workout-templates');
    if (savedTemplates) {
      try {
        setTemplates(JSON.parse(savedTemplates));
      } catch (error) {
        console.error('Erro ao carregar templates do cache local:', error);
      }
    }

    const savedWorkouts = safeStorage.getItem('teacher-workouts');
    if (savedWorkouts) {
      try {
        setWorkouts(JSON.parse(savedWorkouts));
      } catch (error) {
        console.error('Erro ao carregar treinos do cache local:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'teacher') {
      setLoadingDashboard(false);
      return;
    }

    const loadData = async () => {
      try {
        setLoadingDashboard(true);

        const [studentsData, templatesData, workoutsData] = await Promise.all([
          fetchStudents(),
          fetchTemplatesByTeacher(user.uid),
          fetchWorkoutsByTeacher(user.uid)
        ]);

        setStudents(studentsData);
        safeStorage.setItem('all-students', JSON.stringify(studentsData));

        setTemplates(templatesData);
        safeStorage.setItem('workout-templates', JSON.stringify(templatesData));

        setWorkouts(workoutsData);
        safeStorage.setItem('teacher-workouts', JSON.stringify(workoutsData));
      } catch (error) {
        console.error('Erro ao atualizar dados do dashboard:', error);
        toast.error('Não foi possível atualizar os dados do dashboard.');
      } finally {
        setLoadingDashboard(false);
      }
    };

    void loadData();
  }, [authLoading, user]);

  // Estatísticas
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.paymentStatus === 'active').length;
  const blockedStudents = students.filter(s => s.isBlocked).length;
  
  // Alunos com vencimento nos próximos 7 dias
  const expiringSoon = students.filter(s => {
    if (!s.paymentDueDate) return false;
    const dueDate = new Date(s.paymentDueDate);
    const today = new Date();
    const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 7 && diffDays >= 0 && !s.isBlocked;
  });

  const totalRevenue = students.reduce((sum, s) => sum + (s.paymentAmount || 0), 0);
  const totalTemplates = templates.length;
  const totalWorkouts = workouts.length;

  // Alunos recentes
  const recentStudents = [...students]
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    .slice(0, 5);

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Dashboard do Professor</h1>
          <p className="text-gray-400">Visão geral da sua academia</p>
          {loadingDashboard && (
            <p className="text-xs text-gray-500 mt-2">Atualizando dados...</p>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total de Alunos */}
          <div className="card bg-gradient-to-br from-lime-500/10 to-lime-600/10 border-lime-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total de Alunos</p>
                <h3 className="text-3xl font-bold text-white mt-1">{totalStudents}</h3>
                <p className="text-lime-400 text-sm mt-2 flex items-center gap-1">
                  <FiCheckCircle className="w-4 h-4" />
                  {activeStudents} ativos
                </p>
              </div>
              <div className="w-12 h-12 bg-lime-500/20 rounded-xl flex items-center justify-center">
                <FiUsers className="w-6 h-6 text-lime-400" />
              </div>
            </div>
          </div>

          {/* Receita */}
          <div className="card bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Receita Mensal</p>
                <h3 className="text-3xl font-bold text-white mt-1">
                  R$ {totalRevenue.toFixed(0)}
                </h3>
                <p className="text-green-400 text-sm mt-2">Estimada</p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                <FiDollarSign className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </div>

          {/* Templates */}
          <div className="card bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Templates Criados</p>
                <h3 className="text-3xl font-bold text-white mt-1">{totalTemplates}</h3>
                <p className="text-purple-400 text-sm mt-2">{totalWorkouts} treinos ativos</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <FiClipboard className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>

          {/* Alertas */}
          <div className="card bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Vencendo em 7 dias</p>
                <h3 className="text-3xl font-bold text-white mt-1">{expiringSoon.length}</h3>
                <p className="text-orange-400 text-sm mt-2 flex items-center gap-1">
                  <FiAlertCircle className="w-4 h-4" />
                  Requer atenção
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
                <FiCalendar className="w-6 h-6 text-orange-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-bold text-white mb-4">Ações Rápidas</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link 
              href="/teacher/students/new"
              className="p-4 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all text-center group"
            >
              <FiUsers className="w-8 h-8 text-lime-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-white font-medium">Novo Aluno</p>
            </Link>
            
            <Link 
              href="/teacher/templates/new"
              className="p-4 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all text-center group"
            >
              <FiActivity className="w-8 h-8 text-purple-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-white font-medium">Novo Template</p>
            </Link>
            
            <Link 
              href="/teacher/workouts/new"
              className="p-4 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all text-center group"
            >
              <FiTarget className="w-8 h-8 text-blue-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-white font-medium">Criar Treino</p>
            </Link>
            
            <Link 
              href="/teacher/students"
              className="p-4 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all text-center group"
            >
              <FiTrendingUp className="w-8 h-8 text-green-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <p className="text-white font-medium">Ver Alunos</p>
            </Link>
          </div>
        </div>

        {/* Alertas de Vencimento */}
        {expiringSoon.length > 0 && (
          <div className="card bg-orange-500/10 border-orange-500/30">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-orange-400 mb-2">
                  ⚠️ Atenção! {expiringSoon.length} aluno(s) com vencimento próximo
                </h3>
                <p className="text-gray-300 mb-3">
                  Os seguintes alunos têm pagamento vencendo nos próximos 7 dias:
                </p>
                <div className="space-y-2">
                  {expiringSoon.slice(0, 5).map(student => {
                    const dueDate = new Date(student.paymentDueDate!);
                    const today = new Date();
                    const daysLeft = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div key={student.uid} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold">
                            {student.name?.[0]?.toUpperCase() || 'A'}
                          </div>
                          <div>
                            <p className="text-white font-medium">{student.name}</p>
                            <p className="text-sm text-gray-400">
                              Vence em {daysLeft} dia{daysLeft !== 1 ? 's' : ''} - {new Date(student.paymentDueDate!).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                        <Link 
                          href={`/teacher/students/${student.uid}/edit`}
                          className="btn-secondary text-sm"
                        >
                          Ver
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Students & Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Alunos Recentes */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Alunos Recentes</h3>
              <Link href="/teacher/students" className="text-lime-400 hover:text-lime-300 text-sm">
                Ver todos →
              </Link>
            </div>
            
            {recentStudents.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FiUsers className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="mb-2">Nenhum aluno cadastrado ainda</p>
                <Link href="/teacher/students/new" className="btn-primary inline-block">
                  Cadastrar Primeiro Aluno
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentStudents.map(student => (
                  <div key={student.uid} className="flex items-center justify-between p-3 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-lime-400 to-lime-600 rounded-full flex items-center justify-center text-black font-bold">
                        {student.name?.[0]?.toUpperCase() || 'A'}
                      </div>
                      <div>
                        <p className="text-white font-medium">{student.name}</p>
                        <p className="text-gray-400 text-sm">{student.email}</p>
                      </div>
                    </div>
                    <Link 
                      href={`/teacher/students/${student.uid}/edit`}
                      className="text-lime-400 hover:text-lime-300 text-sm"
                    >
                      Ver →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Status Overview */}
          <div className="card">
            <h3 className="text-lg font-bold text-white mb-4">Status dos Alunos</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                    <FiCheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Ativos</p>
                    <p className="text-gray-400 text-sm">Pagamento em dia</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-green-400">{activeStudents}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-orange-500/10 rounded-lg border border-orange-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center">
                    <FiClock className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Vencendo</p>
                    <p className="text-gray-400 text-sm">Próximos 7 dias</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-orange-400">{expiringSoon.length}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                    <FiAlertCircle className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Bloqueados</p>
                    <p className="text-gray-400 text-sm">Pagamento vencido</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-red-400">{blockedStudents}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center">
                    <FiActivity className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">Treinos Ativos</p>
                    <p className="text-gray-400 text-sm">Templates aplicados</p>
                  </div>
                </div>
                <span className="text-2xl font-bold text-purple-400">{totalWorkouts}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}
