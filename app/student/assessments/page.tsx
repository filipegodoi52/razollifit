"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  FiTrendingUp, 
  FiCalendar, 
  FiTarget, 
  FiActivity, 
  FiUser,
  FiBarChart,
  FiInfo,
  FiEye
} from 'react-icons/fi';

interface StudentAssessment {
  id: string;
  date: string;
  teacherName: string;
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
}

export default function StudentAssessmentsPage() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<StudentAssessment[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<StudentAssessment | null>(null);

  useEffect(() => {
    // Mock data - em produção viria do backend
    const mockAssessments: StudentAssessment[] = [
      {
        id: '1',
        date: '2025-11-28',
        teacherName: 'Prof. Carlos Silva',
        measurements: {
          weight: 75.5,
          height: 175,
          bodyFatPercentage: 12.5,
          muscleMassPercentage: 42.8,
          bmi: 24.6,
          waist: 85,
          chest: 98,
          arm: 35,
          thigh: 58,
          hip: 95,
          neck: 38
        },
        objectives: [
          'Ganho de massa muscular',
          'Redução do percentual de gordura',
          'Melhoria do condicionamento físico'
        ],
        observations: 'Ótima evolução nas medidas de braço e peito. Continue com o foco nos exercícios compostos.',
        nextAssessmentDate: '2025-12-28'
      },
      {
        id: '2',
        date: '2025-10-28',
        teacherName: 'Prof. Carlos Silva',
        measurements: {
          weight: 73.2,
          height: 175,
          bodyFatPercentage: 14.8,
          muscleMassPercentage: 40.5,
          bmi: 23.9,
          waist: 87,
          chest: 96,
          arm: 33,
          thigh: 56,
          hip: 97,
          neck: 37
        },
        objectives: [
          'Ganho de massa muscular',
          'Redução do percentual de gordura'
        ],
        observations: 'Primeira avaliação. Foco inicial em adaptação aos exercícios.',
      },
      {
        id: '3',
        date: '2025-09-28',
        teacherName: 'Prof. Carlos Silva',
        measurements: {
          weight: 71.8,
          height: 175,
          bodyFatPercentage: 16.2,
          muscleMassPercentage: 38.8,
          bmi: 23.5,
          waist: 89,
          chest: 94,
          arm: 31,
          thigh: 54,
          hip: 99,
          neck: 36
        },
        objectives: [
          'Ganho de massa muscular',
          'Redução do percentual de gordura'
        ],
        observations: 'Avaliação inicial. Aluno iniciante com bom potencial.',
      }
    ];

    setAssessments(mockAssessments);
    setSelectedAssessment(mockAssessments[0]);
  }, []);

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Abaixo do peso', color: 'text-blue-400' };
    if (bmi < 25) return { label: 'Peso normal', color: 'text-green-400' };
    if (bmi < 30) return { label: 'Sobrepeso', color: 'text-yellow-400' };
    return { label: 'Obesidade', color: 'text-red-400' };
  };

  const calculateProgression = () => {
    if (assessments.length < 2) return null;
    
    const latest = assessments[0];
    const oldest = assessments[assessments.length - 1];
    
    return {
      weight: latest.measurements.weight - oldest.measurements.weight,
      bodyFat: latest.measurements.bodyFatPercentage && oldest.measurements.bodyFatPercentage 
        ? latest.measurements.bodyFatPercentage - oldest.measurements.bodyFatPercentage 
        : null,
      muscle: latest.measurements.muscleMassPercentage && oldest.measurements.muscleMassPercentage
        ? latest.measurements.muscleMassPercentage - oldest.measurements.muscleMassPercentage
        : null,
      chest: latest.measurements.chest - oldest.measurements.chest,
      arm: latest.measurements.arm - oldest.measurements.arm,
      waist: latest.measurements.waist - oldest.measurements.waist,
      period: `${assessments.length} avaliações`
    };
  };

  const progression = calculateProgression();

  const formatChange = (value: number | null, isGoodWhenPositive: boolean = true) => {
    if (value === null || value === undefined) return null;
    const sign = value > 0 ? '+' : '';
    const color = isGoodWhenPositive 
      ? (value > 0 ? 'text-green-400' : 'text-red-400')
      : (value > 0 ? 'text-red-400' : 'text-green-400');
    return { text: `${sign}${value.toFixed(1)}`, color };
  };

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Minhas Avaliações Físicas</h2>
            <p className="text-gray-400 mt-1">Acompanhe sua evolução e resultados</p>
          </div>
          
          {selectedAssessment?.nextAssessmentDate && (
            <div className="text-right">
              <div className="text-sm text-gray-400">Próxima avaliação</div>
              <div className="text-lime-400 font-semibold">
                {new Date(selectedAssessment.nextAssessmentDate).toLocaleDateString('pt-BR')}
              </div>
            </div>
          )}
        </div>

        {/* Progress Summary */}
        {progression && (
          <div className="card bg-gradient-to-br from-lime-500/10 to-lime-600/10 border-lime-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-lime-500/20 rounded-xl">
                <FiTrendingUp className="w-6 h-6 text-lime-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Progresso Geral</h3>
                <p className="text-gray-400">Evolução desde a primeira avaliação ({progression.period})</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatChange(progression.weight)?.text}</div>
                <div className="text-xs text-gray-400 mb-1">Peso (kg)</div>
                <div className={`text-xs font-medium ${formatChange(progression.weight)?.color}`}>
                  {progression.weight > 0 ? '↗' : '↘'}
                </div>
              </div>

              {progression.bodyFat && (
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{formatChange(progression.bodyFat, false)?.text}%</div>
                  <div className="text-xs text-gray-400 mb-1">Gordura</div>
                  <div className={`text-xs font-medium ${formatChange(progression.bodyFat, false)?.color}`}>
                    {progression.bodyFat < 0 ? '↘' : '↗'}
                  </div>
                </div>
              )}

              {progression.muscle && (
                <div className="text-center">
                  <div className="text-lg font-bold text-white">{formatChange(progression.muscle)?.text}%</div>
                  <div className="text-xs text-gray-400 mb-1">Músculo</div>
                  <div className={`text-xs font-medium ${formatChange(progression.muscle)?.color}`}>
                    {progression.muscle > 0 ? '↗' : '↘'}
                  </div>
                </div>
              )}

              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatChange(progression.chest)?.text}cm</div>
                <div className="text-xs text-gray-400 mb-1">Peito</div>
                <div className={`text-xs font-medium ${formatChange(progression.chest)?.color}`}>
                  {progression.chest > 0 ? '↗' : '↘'}
                </div>
              </div>

              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatChange(progression.arm)?.text}cm</div>
                <div className="text-xs text-gray-400 mb-1">Braço</div>
                <div className={`text-xs font-medium ${formatChange(progression.arm)?.color}`}>
                  {progression.arm > 0 ? '↗' : '↘'}
                </div>
              </div>

              <div className="text-center">
                <div className="text-lg font-bold text-white">{formatChange(progression.waist, false)?.text}cm</div>
                <div className="text-xs text-gray-400 mb-1">Cintura</div>
                <div className={`text-xs font-medium ${formatChange(progression.waist, false)?.color}`}>
                  {progression.waist < 0 ? '↘' : '↗'}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Assessment History */}
          <div className="card">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <FiCalendar className="w-5 h-5 text-lime-400" />
              Histórico de Avaliações
            </h3>
            
            <div className="space-y-3">
              {assessments.map((assessment, index) => (
                <button
                  key={assessment.id}
                  onClick={() => setSelectedAssessment(assessment)}
                  className={`w-full p-4 rounded-xl text-left transition-all duration-200 ${
                    selectedAssessment?.id === assessment.id
                      ? 'bg-lime-500/20 border border-lime-500/50'
                      : 'bg-gymGray-800/50 border border-gymGray-600 hover:bg-gymGray-700/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-white">
                      Avaliação #{assessments.length - index}
                    </span>
                    {index === 0 && (
                      <span className="px-2 py-1 bg-lime-500/20 text-lime-400 text-xs font-medium rounded">
                        Atual
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-400 mb-1">
                    {new Date(assessment.date).toLocaleDateString('pt-BR')}
                  </div>
                  <div className="text-sm text-gray-400">
                    {assessment.teacherName}
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    {assessment.measurements.weight}kg • IMC {assessment.measurements.bmi}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Assessment Details */}
          {selectedAssessment && (
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Info */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <FiActivity className="w-5 h-5 text-lime-400" />
                    Avaliação de {new Date(selectedAssessment.date).toLocaleDateString('pt-BR')}
                  </h3>
                  <span className="text-gray-400">{selectedAssessment.teacherName}</span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                    <div className="text-2xl font-bold text-white">{selectedAssessment.measurements.weight}kg</div>
                    <div className="text-gray-400 text-sm">Peso</div>
                  </div>

                  <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                    <div className="text-2xl font-bold text-white">{selectedAssessment.measurements.height}cm</div>
                    <div className="text-gray-400 text-sm">Altura</div>
                  </div>

                  <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                    <div className="text-2xl font-bold text-white">{selectedAssessment.measurements.bmi}</div>
                    <div className="text-gray-400 text-sm mb-1">IMC</div>
                    <div className={`text-xs font-medium ${getBMICategory(selectedAssessment.measurements.bmi).color}`}>
                      {getBMICategory(selectedAssessment.measurements.bmi).label}
                    </div>
                  </div>

                  {selectedAssessment.measurements.bodyFatPercentage && (
                    <div className="text-center p-4 bg-gymGray-800/50 rounded-xl">
                      <div className="text-2xl font-bold text-white">{selectedAssessment.measurements.bodyFatPercentage}%</div>
                      <div className="text-gray-400 text-sm">Gordura</div>
                    </div>
                  )}
                </div>

                {/* Body Measurements */}
                <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <FiBarChart className="w-4 h-4 text-lime-400" />
                  Circunferências
                </h4>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { label: 'Cintura', value: selectedAssessment.measurements.waist, unit: 'cm' },
                    { label: 'Peito', value: selectedAssessment.measurements.chest, unit: 'cm' },
                    { label: 'Braço', value: selectedAssessment.measurements.arm, unit: 'cm' },
                    { label: 'Coxa', value: selectedAssessment.measurements.thigh, unit: 'cm' },
                    { label: 'Quadril', value: selectedAssessment.measurements.hip, unit: 'cm' },
                    { label: 'Pescoço', value: selectedAssessment.measurements.neck, unit: 'cm' }
                  ].filter(item => item.value).map(item => (
                    <div key={item.label} className="p-3 bg-gymGray-800/30 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400 text-sm">{item.label}</span>
                        <span className="text-white font-semibold">{item.value}{item.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Objectives */}
              <div className="card">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <FiTarget className="w-5 h-5 text-lime-400" />
                  Objetivos Definidos
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedAssessment.objectives.map((objective, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-lime-500/10 border border-lime-500/20 rounded-xl">
                      <div className="w-2 h-2 bg-lime-400 rounded-full" />
                      <span className="text-white">{objective}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Observations */}
              <div className="card">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <FiInfo className="w-5 h-5 text-lime-400" />
                  Observações do Professor
                </h3>
                
                <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <p className="text-gray-300 leading-relaxed">
                    {selectedAssessment.observations}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Next Assessment Reminder */}
        {selectedAssessment?.nextAssessmentDate && (
          <div className="card bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-500/20 rounded-xl">
                <FiCalendar className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <h3 className="text-white font-bold">Próxima Avaliação Agendada</h3>
                <p className="text-gray-300">
                  Sua próxima avaliação física está marcada para{' '}
                  <span className="font-semibold text-yellow-400">
                    {new Date(selectedAssessment.nextAssessmentDate).toLocaleDateString('pt-BR')}
                  </span>
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  Continue seguindo seu plano de treinos para alcançar os melhores resultados!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}