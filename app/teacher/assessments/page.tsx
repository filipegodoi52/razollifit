"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { supabase } from '@/lib/supabase';
import { fetchStudents } from '@/lib/members';
import type { User } from '@/types/index';
import { 
  FiUser, 
  FiPlus, 
  FiEdit3, 
  FiEye,
  FiCalendar,
  FiTrendingUp,
  FiActivity,
  FiTarget,
  FiCamera,
  FiSearch,
  FiFilter
} from 'react-icons/fi';

interface PhysicalAssessment {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  weight: number;
  height: number;
  bmi: number;
  bodyFatPercentage?: number;
  lastAssessmentDate?: string;
}

export default function TeacherAssessmentsPage() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<PhysicalAssessment[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'recent' | 'pending'>('all');
  const [loadingAssessments, setLoadingAssessments] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    const loadAssessments = async () => {
      try {
        setLoadingAssessments(true);

        const [studentsData, assessmentResponse] = await Promise.all([
          fetchStudents(),
          supabase
            .from('assessments')
            .select('*')
            .eq('teacher_id', user.uid)
            .order('date', { ascending: false })
        ]);

        const { data: rows, error } = assessmentResponse;
        if (error) {
          throw error;
        }

        setStudents(studentsData);

        const mapped: PhysicalAssessment[] = (rows ?? []).map((row) => {
          const measurements = row.measurements ?? {};
          const weight = measurements.weight ?? 0;
          const height = measurements.height ?? 0;
          const bmi = measurements.bmi ?? (height ? Number((weight / ((height / 100) ** 2)).toFixed(1)) : 0);
          const student = studentsData.find(s => s.uid === row.student_id);

          return {
            id: row.id,
            studentId: row.student_id,
            studentName: student?.name || 'Aluno',
            date: row.date,
            weight,
            height,
            bmi,
            bodyFatPercentage: measurements.bodyFatPercentage,
            lastAssessmentDate: row.date
          };
        });

        setAssessments(mapped);
      } catch (error) {
        console.error('Erro ao carregar avaliações:', error);
        setAssessments([]);
      } finally {
        setLoadingAssessments(false);
      }
    };

    void loadAssessments();
  }, [user?.uid]);

  const calculateDaysSinceLastAssessment = (date: string) => {
    const assessmentDate = new Date(date);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - assessmentDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getAssessmentStatus = (lastDate: string) => {
    const days = calculateDaysSinceLastAssessment(lastDate);
    if (days <= 30) return { status: 'recent', color: 'text-green-400', label: 'Recente' };
    if (days <= 60) return { status: 'due', color: 'text-yellow-400', label: 'Em breve' };
    return { status: 'overdue', color: 'text-red-400', label: 'Atrasada' };
  };

  const filteredAssessments = assessments.filter(assessment => {
    const matchesSearch = assessment.studentName.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    
    const status = getAssessmentStatus(assessment.date).status;
    if (filterStatus === 'recent') return matchesSearch && status === 'recent';
    if (filterStatus === 'pending') return matchesSearch && (status === 'due' || status === 'overdue');
    
    return matchesSearch;
  });

  const studentsWithoutAssessment = students.filter(student => 
    !assessments.some(assessment => assessment.studentId === student.uid)
  );

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Avaliações Físicas</h2>
            <p className="text-gray-400 mt-1">Gerencie e acompanhe as avaliações dos seus alunos</p>
            {loadingAssessments && (
              <p className="text-xs text-gray-500 mt-2">Atualizando avaliações...</p>
            )}
          </div>
          
          <Link
            href="/teacher/assessments/new"
            className="btn-primary flex items-center gap-2"
          >
            <FiPlus className="w-4 h-4" />
            Nova Avaliação
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="card bg-gradient-to-br from-lime-500/10 to-lime-600/10 border-lime-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{assessments.length}</h3>
                <p className="text-gray-300">Avaliações Realizadas</p>
              </div>
              <div className="p-3 bg-lime-500/20 rounded-xl">
                <FiActivity className="w-6 h-6 text-lime-400" />
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">{studentsWithoutAssessment.length}</h3>
                <p className="text-gray-300">Pendentes</p>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-xl">
                <FiTarget className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">
                  {assessments.filter(a => getAssessmentStatus(a.date).status === 'due').length}
                </h3>
                <p className="text-gray-300">Para Renovar</p>
              </div>
              <div className="p-3 bg-yellow-500/20 rounded-xl">
                <FiCalendar className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white">
                  {(assessments.reduce((sum, a) => sum + a.bmi, 0) / assessments.length || 0).toFixed(1)}
                </h3>
                <p className="text-gray-300">IMC Médio</p>
              </div>
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <FiTrendingUp className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar aluno..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="input min-w-[140px]"
            >
              <option value="all">Todos</option>
              <option value="recent">Recentes</option>
              <option value="pending">Pendentes</option>
            </select>
          </div>
        </div>

        {/* Students without assessment */}
        {studentsWithoutAssessment.length > 0 && (
          <div className="card bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FiTarget className="w-5 h-5 text-red-400" />
              Alunos Sem Avaliação Física ({studentsWithoutAssessment.length})
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {studentsWithoutAssessment.map(student => (
                <div key={student.uid} className="flex items-center justify-between p-3 bg-gymGray-800/50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                      <span className="text-red-400 font-semibold">
                        {student.name ? student.name[0] : 'A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-white font-medium">{student.name}</span>
                      <p className="text-xs text-gray-400">{student.email}</p>
                    </div>
                  </div>
                  <Link
                    href={`/teacher/assessments/new?studentId=${student.uid}`}
                    className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
                  >
                    Avaliar
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Assessments List */}
        <div className="card">
          <h3 className="text-xl font-bold text-white mb-6">Histórico de Avaliações</h3>
          
          {filteredAssessments.length > 0 ? (
            <div className="space-y-4">
              {filteredAssessments.map(assessment => {
                const status = getAssessmentStatus(assessment.date);
                const daysSince = calculateDaysSinceLastAssessment(assessment.date);
                
                return (
                  <div key={assessment.id} className="p-4 bg-gymGray-800/50 rounded-xl border border-gymGray-600">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-lime-500/20 rounded-full flex items-center justify-center">
                          <span className="text-lime-400 font-semibold">
                            {assessment.studentName[0]}
                          </span>
                        </div>
                        
                        <div>
                          <h4 className="text-white font-semibold">{assessment.studentName}</h4>
                          <div className="flex items-center gap-4 text-sm text-gray-400">
                            <span>Última avaliação: {new Date(assessment.date).toLocaleDateString('pt-BR')}</span>
                            <span className={status.color}>• {status.label}</span>
                            <span>({daysSince} dias)</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        {/* Quick stats */}
                        <div className="hidden md:flex items-center gap-6 text-sm">
                          <div className="text-center">
                            <div className="text-white font-semibold">{assessment.weight}kg</div>
                            <div className="text-gray-400">Peso</div>
                          </div>
                          <div className="text-center">
                            <div className="text-white font-semibold">{assessment.height}cm</div>
                            <div className="text-gray-400">Altura</div>
                          </div>
                          <div className="text-center">
                            <div className="text-white font-semibold">{assessment.bmi}</div>
                            <div className="text-gray-400">IMC</div>
                          </div>
                          {assessment.bodyFatPercentage && (
                            <div className="text-center">
                              <div className="text-white font-semibold">{assessment.bodyFatPercentage}%</div>
                              <div className="text-gray-400">Gordura</div>
                            </div>
                          )}
                        </div>
                        
                        {/* Actions */}
                        <div className="flex gap-2">
                          <Link
                            href={`/teacher/assessments/${assessment.id}`}
                            className="p-2 bg-gymGray-700 hover:bg-gymGray-600 rounded-lg transition-colors"
                            title="Ver Detalhes"
                          >
                            <FiEye className="w-4 h-4 text-gray-300" />
                          </Link>
                          <Link
                            href={`/teacher/assessments/${assessment.id}/edit`}
                            className="p-2 bg-gymGray-700 hover:bg-gymGray-600 rounded-lg transition-colors"
                            title="Editar"
                          >
                            <FiEdit3 className="w-4 h-4 text-gray-300" />
                          </Link>
                          <Link
                            href={`/teacher/assessments/new?studentId=${assessment.studentId}`}
                            className="p-2 bg-lime-500 hover:bg-lime-600 text-black rounded-lg transition-colors"
                            title="Nova Avaliação"
                          >
                            <FiPlus className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gymGray-700 rounded-full mx-auto mb-4 flex items-center justify-center">
                <FiActivity className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-400 mb-4">Nenhuma avaliação encontrada</p>
              <Link href="/teacher/assessments/new" className="btn-primary">
                Criar Primeira Avaliação
              </Link>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}