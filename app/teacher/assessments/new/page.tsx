"use client";
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { getMockStudents } from '@/lib/members';
import { toast } from 'react-hot-toast';
import { 
  FiUser, 
  FiSave, 
  FiX, 
  FiCamera, 
  FiCalendar, 
  FiActivity,
  FiTarget,
  FiInfo,
  FiTrendingUp
} from 'react-icons/fi';

interface AssessmentForm {
  studentId: string;
  date: string;
  weight: string;
  height: string;
  bodyFatPercentage: string;
  muscleMassPercentage: string;
  waist: string;
  chest: string;
  arm: string;
  thigh: string;
  hip: string;
  neck: string;
  objectives: string[];
  observations: string;
  nextAssessmentDate: string;
}

function NewAssessmentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [students] = useState(() => getMockStudents());
  
  const [formData, setFormData] = useState<AssessmentForm>({
    studentId: searchParams.get('studentId') || '',
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: '',
    bodyFatPercentage: '',
    muscleMassPercentage: '',
    waist: '',
    chest: '',
    arm: '',
    thigh: '',
    hip: '',
    neck: '',
    objectives: [],
    observations: '',
    nextAssessmentDate: ''
  });

  const [currentStep, setCurrentStep] = useState<'basic' | 'measurements' | 'goals' | 'photos'>('basic');
  const [calculatedBMI, setCalculatedBMI] = useState<number | null>(null);

  useEffect(() => {
    // Set next assessment date to 30 days from now
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 30);
    setFormData(prev => ({
      ...prev,
      nextAssessmentDate: nextDate.toISOString().split('T')[0]
    }));
  }, []);

  useEffect(() => {
    // Calculate BMI when weight and height change
    const weight = parseFloat(formData.weight);
    const height = parseFloat(formData.height);
    
    if (weight && height) {
      const heightInMeters = height / 100;
      const bmi = weight / (heightInMeters * heightInMeters);
      setCalculatedBMI(Math.round(bmi * 10) / 10);
    } else {
      setCalculatedBMI(null);
    }
  }, [formData.weight, formData.height]);

  const handleInputChange = (field: keyof AssessmentForm, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleObjectiveToggle = (objective: string) => {
    setFormData(prev => ({
      ...prev,
      objectives: prev.objectives.includes(objective)
        ? prev.objectives.filter(obj => obj !== objective)
        : [...prev.objectives, objective]
    }));
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Abaixo do peso', color: 'text-blue-400' };
    if (bmi < 25) return { label: 'Peso normal', color: 'text-green-400' };
    if (bmi < 30) return { label: 'Sobrepeso', color: 'text-yellow-400' };
    return { label: 'Obesidade', color: 'text-red-400' };
  };

  const validateStep = () => {
    switch (currentStep) {
      case 'basic':
        return formData.studentId && formData.weight && formData.height;
      case 'measurements':
        return formData.waist && formData.chest;
      case 'goals':
        return formData.objectives.length > 0;
      default:
        return true;
    }
  };

  const handleSave = () => {
    if (!formData.studentId || !formData.weight || !formData.height) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    const assessment = {
      id: Date.now().toString(),
      studentId: formData.studentId,
      teacherId: user?.uid || 'demo-teacher',
      date: formData.date,
      measurements: {
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        bodyFatPercentage: formData.bodyFatPercentage ? parseFloat(formData.bodyFatPercentage) : undefined,
        muscleMassPercentage: formData.muscleMassPercentage ? parseFloat(formData.muscleMassPercentage) : undefined,
        bmi: calculatedBMI || 0,
        waist: parseFloat(formData.waist),
        chest: parseFloat(formData.chest),
        arm: parseFloat(formData.arm),
        thigh: parseFloat(formData.thigh),
        hip: formData.hip ? parseFloat(formData.hip) : undefined,
        neck: formData.neck ? parseFloat(formData.neck) : undefined,
      },
      objectives: formData.objectives,
      observations: formData.observations,
      nextAssessmentDate: formData.nextAssessmentDate
    };

    // Save to localStorage temporarily
    const savedAssessments = JSON.parse(localStorage.getItem('teacher-assessments') || '[]');
    savedAssessments.push(assessment);
    localStorage.setItem('teacher-assessments', JSON.stringify(savedAssessments));

    toast.success('Avaliação física salva com sucesso! 🎉');
    router.push('/teacher/assessments');
  };

  const selectedStudent = students.find(s => s.uid === formData.studentId);

  const commonObjectives = [
    'Perda de peso',
    'Ganho de massa muscular',
    'Melhoria do condicionamento físico',
    'Redução do percentual de gordura',
    'Aumento da força',
    'Melhoria da flexibilidade',
    'Correção postural',
    'Preparação para competição',
    'Reabilitação',
    'Qualidade de vida'
  ];

  const getStepContent = () => {
    switch (currentStep) {
      case 'basic':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">1. Dados Básicos</h3>
              <p className="text-gray-400">Informações fundamentais da avaliação</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Aluno *</label>
                <select
                  value={formData.studentId}
                  onChange={(e) => handleInputChange('studentId', e.target.value)}
                  className="input"
                  required
                >
                  <option value="">Selecione um aluno</option>
                  {students.map(student => (
                    <option key={student.uid} value={student.uid}>
                      {student.name} - {student.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Data da Avaliação *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Peso (kg) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.weight}
                  onChange={(e) => handleInputChange('weight', e.target.value)}
                  className="input"
                  placeholder="Ex: 70.5"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Altura (cm) *</label>
                <input
                  type="number"
                  value={formData.height}
                  onChange={(e) => handleInputChange('height', e.target.value)}
                  className="input"
                  placeholder="Ex: 175"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">% Gordura Corporal</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.bodyFatPercentage}
                  onChange={(e) => handleInputChange('bodyFatPercentage', e.target.value)}
                  className="input"
                  placeholder="Ex: 15.2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">% Massa Muscular</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.muscleMassPercentage}
                  onChange={(e) => handleInputChange('muscleMassPercentage', e.target.value)}
                  className="input"
                  placeholder="Ex: 42.8"
                />
              </div>
            </div>

            {/* BMI Display */}
            {calculatedBMI && (
              <div className="card bg-gradient-to-br from-lime-500/10 to-lime-600/10 border-lime-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-bold">IMC Calculado</h4>
                    <p className="text-gray-300 text-sm">Índice de Massa Corporal</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-lime-400">{calculatedBMI}</div>
                    <div className={`text-sm font-medium ${getBMICategory(calculatedBMI).color}`}>
                      {getBMICategory(calculatedBMI).label}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'measurements':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">2. Medidas Corporais</h3>
              <p className="text-gray-400">Circunferências em centímetros</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Cintura (cm) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.waist}
                  onChange={(e) => handleInputChange('waist', e.target.value)}
                  className="input"
                  placeholder="Ex: 85"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Peito (cm) *</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.chest}
                  onChange={(e) => handleInputChange('chest', e.target.value)}
                  className="input"
                  placeholder="Ex: 98"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Braço (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.arm}
                  onChange={(e) => handleInputChange('arm', e.target.value)}
                  className="input"
                  placeholder="Ex: 35"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Coxa (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.thigh}
                  onChange={(e) => handleInputChange('thigh', e.target.value)}
                  className="input"
                  placeholder="Ex: 58"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Quadril (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.hip}
                  onChange={(e) => handleInputChange('hip', e.target.value)}
                  className="input"
                  placeholder="Ex: 95"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Pescoço (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.neck}
                  onChange={(e) => handleInputChange('neck', e.target.value)}
                  className="input"
                  placeholder="Ex: 38"
                />
              </div>
            </div>
          </div>
        );

      case 'goals':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">3. Objetivos e Observações</h3>
              <p className="text-gray-400">Defina os objetivos do aluno e adicione observações</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">Objetivos *</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {commonObjectives.map(objective => (
                  <button
                    key={objective}
                    type="button"
                    onClick={() => handleObjectiveToggle(objective)}
                    className={`p-3 rounded-xl border text-left transition-all duration-200 ${
                      formData.objectives.includes(objective)
                        ? 'bg-lime-500/20 border-lime-500/50 text-lime-400'
                        : 'bg-gymGray-800/50 border-gymGray-600 text-gray-300 hover:border-gymGray-500'
                    }`}
                  >
                    {objective}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Observações</label>
              <textarea
                value={formData.observations}
                onChange={(e) => handleInputChange('observations', e.target.value)}
                className="input min-h-[120px] resize-vertical"
                placeholder="Adicione observações sobre a condição física atual, limitações, recomendações..."
                rows={5}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Próxima Avaliação</label>
              <input
                type="date"
                value={formData.nextAssessmentDate}
                onChange={(e) => handleInputChange('nextAssessmentDate', e.target.value)}
                className="input"
              />
            </div>
          </div>
        );

      case 'photos':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">4. Fotos (Opcional)</h3>
              <p className="text-gray-400">Adicione fotos para acompanhar a evolução visual</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {['Frontal', 'Lateral', 'Posterior'].map(type => (
                <div key={type} className="card text-center">
                  <div className="w-full h-48 bg-gymGray-700 rounded-xl mb-4 flex items-center justify-center border-2 border-dashed border-gymGray-500">
                    <div className="text-center">
                      <FiCamera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm">Foto {type}</p>
                    </div>
                  </div>
                  <button className="btn-secondary w-full">
                    Escolher Foto
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <FiInfo className="w-5 h-5 text-blue-400 mt-0.5" />
                <div className="text-sm">
                  <p className="text-blue-400 font-medium mb-1">Dica para fotos:</p>
                  <ul className="text-gray-300 space-y-1">
                    <li>• Use roupas justas ou trajes de banho</li>
                    <li>• Mantenha postura natural e relaxada</li>
                    <li>• Use boa iluminação e fundo neutro</li>
                    <li>• Mantenha a mesma posição em avaliações futuras</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const steps = [
    { id: 'basic', label: 'Dados Básicos', icon: FiUser },
    { id: 'measurements', label: 'Medidas', icon: FiActivity },
    { id: 'goals', label: 'Objetivos', icon: FiTarget },
    { id: 'photos', label: 'Fotos', icon: FiCamera }
  ];

  const currentStepIndex = steps.findIndex(step => step.id === currentStep);

  return (
    <DashboardLayout userRole="teacher">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Nova Avaliação Física</h2>
            {selectedStudent && (
              <p className="text-gray-400 mt-1">Aluno: {selectedStudent.name}</p>
            )}
          </div>
          
          <button
            onClick={() => router.back()}
            className="btn-secondary flex items-center gap-2"
          >
            <FiX className="w-4 h-4" />
            Cancelar
          </button>
        </div>

        {/* Progress Steps */}
        <div className="card">
          <div className="flex items-center justify-between mb-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = index < currentStepIndex;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className="flex items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                      isActive 
                        ? 'bg-lime-500 text-black scale-110' 
                        : isCompleted 
                          ? 'bg-lime-600 text-white' 
                          : 'bg-gymGray-700 text-gray-400'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="ml-3">
                      <span className={`block text-sm font-medium ${isActive ? 'text-lime-400' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="w-24 h-0.5 bg-gymGray-600 mx-4" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step Content */}
          {getStepContent()}

          {/* Navigation */}
          <div className="flex justify-between mt-8">
            <button
              onClick={() => {
                const prevStepIndex = currentStepIndex - 1;
                if (prevStepIndex >= 0) {
                  setCurrentStep(steps[prevStepIndex].id as any);
                }
              }}
              disabled={currentStepIndex === 0}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>

            <div className="flex gap-3">
              {currentStep === 'photos' ? (
                <button
                  onClick={handleSave}
                  className="btn-primary flex items-center gap-2"
                >
                  <FiSave className="w-4 h-4" />
                  Salvar Avaliação
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (!validateStep()) {
                      toast.error('Preencha os campos obrigatórios antes de continuar');
                      return;
                    }
                    const nextStepIndex = currentStepIndex + 1;
                    if (nextStepIndex < steps.length) {
                      setCurrentStep(steps[nextStepIndex].id as any);
                    }
                  }}
                  className="btn-primary"
                >
                  Próximo
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function NewAssessmentPage() {
  return (
    <Suspense fallback={
      <DashboardLayout userRole="teacher">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-white text-lg">Carregando...</div>
        </div>
      </DashboardLayout>
    }>
      <NewAssessmentContent />
    </Suspense>
  );
}