"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import type { User } from '@/types/index';
import { supabase } from '@/lib/supabase';
import { fetchStudentById } from '@/lib/members';
import Link from 'next/link';
import { 
  FiUser, 
  FiEdit3, 
  FiCalendar, 
  FiActivity, 
  FiTarget,
  FiTrendingUp,
  FiArrowLeft,
  FiCamera,
  FiFileText,
  FiBarChart
} from 'react-icons/fi';

interface AssessmentData {
  id: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  date: string;
  measurements: {
    weight: number;
    height: number;
    bodyFatPercentage?: number;
    muscleMassPercentage?: number;
    bmi: number;
    waist: number;
    chest: number;
    arm: number;
    thigh: number;
    hip?: number;
    neck?: number;
  };
  objectives: string[];
  observations: string;
  nextAssessmentDate?: string;
  photos?: {
    front?: string;
    side?: string;
    back?: string;
  };
}

export default function AssessmentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [previousAssessment, setPreviousAssessment] = useState<AssessmentData | null>(null);
  const [student, setStudent] = useState<User | null>(null);

  useEffect(() => {
    const loadAssessment = async () => {
      try {
        const { data: row, error } = await supabase
          .from('assessments')
          .select('*')
          .eq('id', params.id)
          .single();

        if (error) {
          throw error;
        }

        const measurements = row.measurements ?? {};
        const mapped: AssessmentData = {
          id: row.id,
          studentId: row.student_id,
          studentName: '',
          teacherId: row.teacher_id,
          date: row.date,
          measurements: {
            weight: measurements.weight ?? 0,
            height: measurements.height ?? 0,
            bodyFatPercentage: measurements.bodyFatPercentage,
            muscleMassPercentage: measurements.muscleMassPercentage,
            bmi: measurements.bmi ?? 0,
            waist: measurements.waist ?? 0,
            chest: measurements.chest ?? 0,
            arm: measurements.arm ?? 0,
            thigh: measurements.thigh ?? 0,
            hip: measurements.hip,
            neck: measurements.neck
          },
          objectives: row.objectives ?? [],
          observations: row.observations ?? '',
          nextAssessmentDate: row.next_assessment_date ?? undefined
        };

        const studentInfo = await fetchStudentById(row.student_id);
        setStudent(studentInfo);
        mapped.studentName = studentInfo?.name || 'Aluno';

        const { data: previousRows, error: previousError } = await supabase
          .from('assessments')
          .select('*')
          .eq('student_id', row.student_id)
          .lt('date', row.date)
          .order('date', { ascending: false })
          .limit(1);

        if (previousError) {
          throw previousError;
        }

        const previousRow = previousRows?.[0];
        const previousMapped: AssessmentData | null = previousRow ? {
          id: previousRow.id,
          studentId: previousRow.student_id,
          studentName: studentInfo?.name || 'Aluno',
          teacherId: previousRow.teacher_id,
          date: previousRow.date,
          measurements: {
            weight: previousRow.measurements?.weight ?? 0,
            height: previousRow.measurements?.height ?? 0,
            bodyFatPercentage: previousRow.measurements?.bodyFatPercentage,
            muscleMassPercentage: previousRow.measurements?.muscleMassPercentage,
            bmi: previousRow.measurements?.bmi ?? 0,
            waist: previousRow.measurements?.waist ?? 0,
            chest: previousRow.measurements?.chest ?? 0,
            arm: previousRow.measurements?.arm ?? 0,
            thigh: previousRow.measurements?.thigh ?? 0,
            hip: previousRow.measurements?.hip,
            neck: previousRow.measurements?.neck
          },
          objectives: previousRow.objectives ?? [],
          observations: previousRow.observations ?? '',
          nextAssessmentDate: previousRow.next_assessment_date ?? undefined
        } : null;

        setAssessment(mapped);
        setPreviousAssessment(previousMapped);
      } catch (error) {
        console.error('Erro ao carregar avaliação:', error);
        setAssessment(null);
        setPreviousAssessment(null);
      }
    };

    void loadAssessment();
  }, [params.id]);

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Abaixo do peso', color: 'text-blue-400' };
    if (bmi < 25) return { label: 'Peso normal', color: 'text-green-400' };
    if (bmi < 30) return { label: 'Sobrepeso', color: 'text-yellow-400' };
    return { label: 'Obesidade', color: 'text-red-400' };
  };

  const calculateChange = (current: number, previous: number | undefined) => {
    if (!previous) return null;
    const change = current - previous;
    const percentage = (change / previous) * 100;
    return {
      absolute: change,
      percentage: percentage,
      isPositive: change > 0
    };
  };

  const formatChange = (change: { absolute: number; percentage: number; isPositive: boolean } | null) => {
    if (!change) return null;
    const sign = change.isPositive ? '+' : '';
    return `${sign}${change.absolute.toFixed(1)} (${sign}${change.percentage.toFixed(1)}%)`;
  };

  const getChangeColor = (change: { absolute: number; percentage: number; isPositive: boolean } | null, isGoodWhenPositive: boolean = true) => {
    if (!change) return 'text-gray-400';
    const isGood = isGoodWhenPositive ? change.isPositive : !change.isPositive;
    return isGood ? 'text-green-400' : 'text-red-400';
  };

  if (!assessment) {
    return (
      <DashboardLayout userRole="teacher">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Carregando avaliação...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <FiArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h2 className="text-3xl font-bold text-white">Avaliação Física</h2>
              <p className="text-gray-400 mt-1">
                {assessment.studentName} • {new Date(assessment.date).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <Link
              href={`/teacher/assessments/new?studentId=${assessment.studentId}`}
              className="btn-secondary flex items-center gap-2"
            >
              <FiActivity className="w-4 h-4" />
              Nova Avaliação
            </Link>
            <Link
              href={`/teacher/assessments/${assessment.id}/edit`}
              className="btn-primary flex items-center gap-2"
            >
              <FiEdit3 className="w-4 h-4" />
              Editar
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Measurements */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiActivity className="w-5 h-5 text-lime-400" />
                Medidas Básicas
              </h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-2xl font-bold text-white">{assessment.measurements.weight}kg</div>
                  <div className="text-gray-400 text-sm mb-2">Peso</div>
                  {previousAssessment && (
                    <div className={`text-xs font-medium ${getChangeColor(calculateChange(assessment.measurements.weight, previousAssessment.measurements.weight))}`}>
                      {formatChange(calculateChange(assessment.measurements.weight, previousAssessment.measurements.weight))}
                    </div>
                  )}
                </div>

                <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-2xl font-bold text-white">{assessment.measurements.height}cm</div>
                  <div className="text-gray-400 text-sm">Altura</div>
                </div>

                <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-2xl font-bold text-white">{assessment.measurements.bmi}</div>
                  <div className="text-gray-400 text-sm mb-2">IMC</div>
                  <div className={`text-xs font-medium ${getBMICategory(assessment.measurements.bmi).color}`}>
                    {getBMICategory(assessment.measurements.bmi).label}
                  </div>
                </div>

                <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-2xl font-bold text-white">{assessment.measurements.bodyFatPercentage}%</div>
                  <div className="text-gray-400 text-sm mb-2">Gordura</div>
                  {previousAssessment && previousAssessment.measurements.bodyFatPercentage && (
                    <div className={`text-xs font-medium ${getChangeColor(calculateChange(assessment.measurements.bodyFatPercentage!, previousAssessment.measurements.bodyFatPercentage), false)}`}>
                      {formatChange(calculateChange(assessment.measurements.bodyFatPercentage!, previousAssessment.measurements.bodyFatPercentage))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Body Measurements */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiBarChart className="w-5 h-5 text-lime-400" />
                Circunferências
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'Cintura', value: assessment.measurements.waist, previous: previousAssessment?.measurements.waist, unit: 'cm', goodWhenPositive: false },
                  { label: 'Peito', value: assessment.measurements.chest, previous: previousAssessment?.measurements.chest, unit: 'cm', goodWhenPositive: true },
                  { label: 'Braço', value: assessment.measurements.arm, previous: previousAssessment?.measurements.arm, unit: 'cm', goodWhenPositive: true },
                  { label: 'Coxa', value: assessment.measurements.thigh, previous: previousAssessment?.measurements.thigh, unit: 'cm', goodWhenPositive: true },
                  { label: 'Quadril', value: assessment.measurements.hip, previous: previousAssessment?.measurements.hip, unit: 'cm', goodWhenPositive: false },
                  { label: 'Pescoço', value: assessment.measurements.neck, previous: previousAssessment?.measurements.neck, unit: 'cm', goodWhenPositive: true }
                ].filter(item => item.value).map(item => (
                  <div key={item.label} className="p-4 bg-gymGray-800/50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm">{item.label}</span>
                      <span className="text-white font-bold">{item.value}{item.unit}</span>
                    </div>
                    {item.previous && (
                      <div className={`text-xs font-medium ${getChangeColor(calculateChange(item.value!, item.previous), item.goodWhenPositive)}`}>
                        {formatChange(calculateChange(item.value!, item.previous))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Objectives */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiTarget className="w-5 h-5 text-lime-400" />
                Objetivos
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {assessment.objectives.map((objective, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-lime-500/10 border border-lime-500/20 rounded-xl">
                    <div className="w-2 h-2 bg-lime-400 rounded-full" />
                    <span className="text-white">{objective}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Observations */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiFileText className="w-5 h-5 text-lime-400" />
                Observações
              </h3>
              
              <div className="p-4 bg-gymGray-800/50 rounded-xl">
                <p className="text-gray-300 leading-relaxed">
                  {assessment.observations || 'Nenhuma observação registrada.'}
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Student Info */}
            <div className="card">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FiUser className="w-5 h-5 text-lime-400" />
                Informações do Aluno
              </h3>
              
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-lime-500/20 border-2 border-lime-500/30 rounded-full mx-auto mb-3 flex items-center justify-center">
                  <span className="text-xl font-bold text-lime-400">
                    {assessment.studentName[0]}
                  </span>
                </div>
                <h4 className="text-white font-semibold">{assessment.studentName}</h4>
                <p className="text-gray-400 text-sm">
                  {student?.email}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Data da Avaliação</span>
                  <span className="text-white font-medium">
                    {new Date(assessment.date).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                {assessment.nextAssessmentDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Próxima Avaliação</span>
                    <span className="text-lime-400 font-medium">
                      {new Date(assessment.nextAssessmentDate).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Progress Comparison */}
            {previousAssessment && (
              <div className="card">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <FiTrendingUp className="w-5 h-5 text-lime-400" />
                  Evolução
                </h3>
                
                <div className="space-y-3">
                  <div className="p-3 bg-gymGray-800/50 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-400 text-sm">Peso</span>
                      <span className={`text-sm font-medium ${getChangeColor(calculateChange(assessment.measurements.weight, previousAssessment.measurements.weight))}`}>
                        {formatChange(calculateChange(assessment.measurements.weight, previousAssessment.measurements.weight))}
                      </span>
                    </div>
                  </div>

                  {assessment.measurements.bodyFatPercentage && previousAssessment.measurements.bodyFatPercentage && (
                    <div className="p-3 bg-gymGray-800/50 rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-gray-400 text-sm">% Gordura</span>
                        <span className={`text-sm font-medium ${getChangeColor(calculateChange(assessment.measurements.bodyFatPercentage, previousAssessment.measurements.bodyFatPercentage), false)}`}>
                          {formatChange(calculateChange(assessment.measurements.bodyFatPercentage, previousAssessment.measurements.bodyFatPercentage))}
                        </span>
                      </div>
                    </div>
                  )}

                  {assessment.measurements.muscleMassPercentage && previousAssessment.measurements.muscleMassPercentage && (
                    <div className="p-3 bg-gymGray-800/50 rounded-xl">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-gray-400 text-sm">% Massa Muscular</span>
                        <span className={`text-sm font-medium ${getChangeColor(calculateChange(assessment.measurements.muscleMassPercentage, previousAssessment.measurements.muscleMassPercentage))}`}>
                          {formatChange(calculateChange(assessment.measurements.muscleMassPercentage, previousAssessment.measurements.muscleMassPercentage))}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-gray-500 text-center pt-2">
                    Comparação com {new Date(previousAssessment.date).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              </div>
            )}

            {/* Photos */}
            <div className="card">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FiCamera className="w-5 h-5 text-lime-400" />
                Fotos
              </h3>
              
              <div className="grid grid-cols-3 gap-2">
                {['Frontal', 'Lateral', 'Posterior'].map(type => (
                  <div key={type} className="aspect-[3/4] bg-gymGray-700 rounded-lg border-2 border-dashed border-gymGray-500 flex items-center justify-center">
                    <div className="text-center">
                      <FiCamera className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                      <span className="text-xs text-gray-400">{type}</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <button className="w-full mt-3 p-2 bg-gymGray-800 hover:bg-gymGray-700 rounded-lg text-white text-sm transition-colors">
                Adicionar Fotos
              </button>
            </div>

            {/* Actions */}
            <div className="card">
              <h3 className="text-lg font-bold text-white mb-4">Ações</h3>
              
              <div className="space-y-2">
                <Link
                  href={`/teacher/assessments/new?studentId=${assessment.studentId}`}
                  className="w-full btn-primary text-center"
                >
                  Nova Avaliação
                </Link>
                <Link
                  href={`/teacher/assessments/${assessment.id}/edit`}
                  className="w-full btn-secondary text-center"
                >
                  Editar Avaliação
                </Link>
                <button className="w-full btn-secondary">
                  Gerar Relatório PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}