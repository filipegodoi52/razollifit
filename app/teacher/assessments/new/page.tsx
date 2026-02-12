"use client";
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import type { User } from '@/types/index';
import { fetchStudents } from '@/lib/members';
import { supabase } from '@/lib/supabase';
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
  FiTrendingUp,
  FiLayers
} from 'react-icons/fi';
import { 
  calculateBodyDensityJP7Men, 
  calculateBodyDensityJP7Women,
  calculateBodyDensityJP3Men,
  calculateBodyDensityJP3Women,
  classifyBodyFat,
  calculateBodyComposition
} from '@/lib/skinfolds';
import type { SkinfoldProtocol } from '@/types/index';

interface AssessmentForm {
  studentId: string;
  studentAge: string;
  studentGender: 'male' | 'female';
  date: string;
  weight: string;
  height: string;
  bodyFatPercentage: string;
  muscleMassPercentage: string;
  // Circunferências
  waist: string;
  abdomen: string;
  chest: string;
  chestInspiration: string;
  hip: string;
  neck: string;
  shoulder: string;
  // Membros superiores
  rightForearm: string;
  leftForearm: string;
  rightBicepsRelaxed: string;
  leftBicepsRelaxed: string;
  rightBicepsContracted: string;
  leftBicepsContracted: string;
  // Membros inferiores
  rightThigh: string;
  leftThigh: string;
  rightCalf: string;
  leftCalf: string;
  // Dobras cutâneas
  skinfoldProtocol: SkinfoldProtocol;
  triceps: string;
  subscapular: string;
  midaxillary: string;
  suprailiac: string;
  abdominal: string;
  skinfoldThigh: string;
  skinfoldChest: string;
  objectives: string[];
  observations: string;
  nextAssessmentDate: string;
}

function NewAssessmentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [students, setStudents] = useState<User[]>([]);
  
  useEffect(() => {
    const loadStudents = async () => {
      try {
        const data = await fetchStudents();
        setStudents(data);
      } catch (error) {
        console.error('Erro ao carregar alunos:', error);
        setStudents([]);
      }
    };

    void loadStudents();
  }, []);
  
  const [formData, setFormData] = useState<AssessmentForm>({
    studentId: searchParams.get('studentId') || '',
    studentAge: '',
    studentGender: 'male',
    date: new Date().toISOString().split('T')[0],
    weight: '',
    height: '',
    bodyFatPercentage: '',
    muscleMassPercentage: '',
    // Circunferências
    waist: '',
    abdomen: '',
    chest: '',
    chestInspiration: '',
    hip: '',
    neck: '',
    shoulder: '',
    // Membros superiores
    rightForearm: '',
    leftForearm: '',
    rightBicepsRelaxed: '',
    leftBicepsRelaxed: '',
    rightBicepsContracted: '',
    leftBicepsContracted: '',
    // Membros inferiores
    rightThigh: '',
    leftThigh: '',
    rightCalf: '',
    leftCalf: '',
    // Dobras cutâneas
    skinfoldProtocol: 'none',
    triceps: '',
    subscapular: '',
    midaxillary: '',
    suprailiac: '',
    abdominal: '',
    skinfoldThigh: '',
    skinfoldChest: '',
    objectives: [],
    observations: '',
    nextAssessmentDate: ''
  });

  const [currentStep, setCurrentStep] = useState<'basic' | 'measurements' | 'skinfolds' | 'goals' | 'photos'>('basic');
  const [calculatedBMI, setCalculatedBMI] = useState<number | null>(null);
  const [skinfoldResults, setSkinfoldResults] = useState<{
    sumOf7?: number;
    sumOf3?: number;
    bodyDensity?: number;
    bodyFat?: number;
    fatMass?: number;
    leanMass?: number;
    classification?: string;
  } | null>(null);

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

  useEffect(() => {
    // Calculate skinfolds when protocol and measurements change
    if (formData.skinfoldProtocol === 'none') {
      setSkinfoldResults(null);
      return;
    }

    const age = parseInt(formData.studentAge);
    const weight = parseFloat(formData.weight);
    
    if (!age || !weight) {
      return;
    }

    const skinfolds = {
      triceps: parseFloat(formData.triceps) || 0,
      subscapular: parseFloat(formData.subscapular) || 0,
      midaxillary: parseFloat(formData.midaxillary) || 0,
      suprailiac: parseFloat(formData.suprailiac) || 0,
      abdominal: parseFloat(formData.abdominal) || 0,
      thigh: parseFloat(formData.skinfoldThigh) || 0,
      chest: parseFloat(formData.skinfoldChest) || 0,
    };

    let result;
    
    if (formData.skinfoldProtocol === 'jackson-pollock-7') {
      if (formData.studentGender === 'male') {
        result = calculateBodyDensityJP7Men(age, skinfolds);
        const composition = calculateBodyComposition(weight, result.bodyFat);
        setSkinfoldResults({
          sumOf7: result.sumOf7,
          bodyDensity: result.bodyDensity,
          bodyFat: result.bodyFat,
          fatMass: composition.fatMass,
          leanMass: composition.leanMass,
          classification: classifyBodyFat(result.bodyFat, 'male', age)
        });
      } else {
        result = calculateBodyDensityJP7Women(age, skinfolds);
        const composition = calculateBodyComposition(weight, result.bodyFat);
        setSkinfoldResults({
          sumOf7: result.sumOf7,
          bodyDensity: result.bodyDensity,
          bodyFat: result.bodyFat,
          fatMass: composition.fatMass,
          leanMass: composition.leanMass,
          classification: classifyBodyFat(result.bodyFat, 'female', age)
        });
      }
    } else if (formData.skinfoldProtocol === 'jackson-pollock-3') {
      if (formData.studentGender === 'male') {
        result = calculateBodyDensityJP3Men(age, skinfolds);
        const composition = calculateBodyComposition(weight, result.bodyFat);
        setSkinfoldResults({
          sumOf3: result.sumOf3,
          bodyDensity: result.bodyDensity,
          bodyFat: result.bodyFat,
          fatMass: composition.fatMass,
          leanMass: composition.leanMass,
          classification: classifyBodyFat(result.bodyFat, 'male', age)
        });
      } else {
        result = calculateBodyDensityJP3Women(age, skinfolds);
        const composition = calculateBodyComposition(weight, result.bodyFat);
        setSkinfoldResults({
          sumOf3: result.sumOf3,
          bodyDensity: result.bodyDensity,
          bodyFat: result.bodyFat,
          fatMass: composition.fatMass,
          leanMass: composition.leanMass,
          classification: classifyBodyFat(result.bodyFat, 'female', age)
        });
      }
    }
  }, [
    formData.skinfoldProtocol,
    formData.studentAge,
    formData.studentGender,
    formData.weight,
    formData.triceps,
    formData.subscapular,
    formData.midaxillary,
    formData.suprailiac,
    formData.abdominal,
    formData.skinfoldThigh,
    formData.skinfoldChest
  ]);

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
        return formData.studentId && formData.weight && formData.height && formData.studentAge && formData.studentGender;
      case 'measurements':
        return formData.waist && formData.chest;
      case 'skinfolds':
        return true; // Opcional
      case 'goals':
        return formData.objectives.length > 0;
      default:
        return true;
    }
  };

  const handleSave = async () => {
    if (!formData.studentId || !formData.weight || !formData.height) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    const skinfoldsPayload = formData.skinfoldProtocol !== 'none' ? {
      protocol: formData.skinfoldProtocol,
      measurements: {
        triceps: formData.triceps ? parseFloat(formData.triceps) : undefined,
        subscapular: formData.subscapular ? parseFloat(formData.subscapular) : undefined,
        midaxillary: formData.midaxillary ? parseFloat(formData.midaxillary) : undefined,
        suprailiac: formData.suprailiac ? parseFloat(formData.suprailiac) : undefined,
        abdominal: formData.abdominal ? parseFloat(formData.abdominal) : undefined,
        thigh: formData.skinfoldThigh ? parseFloat(formData.skinfoldThigh) : undefined,
        chest: formData.skinfoldChest ? parseFloat(formData.skinfoldChest) : undefined,
      },
      bodyDensity: skinfoldResults?.bodyDensity,
      bodyFatPercentage: skinfoldResults?.bodyFat,
      sumOf7: skinfoldResults?.sumOf7,
      sumOf3: skinfoldResults?.sumOf3,
      classification: skinfoldResults?.classification,
      fatMass: skinfoldResults?.fatMass,
      leanMass: skinfoldResults?.leanMass
    } : undefined;

    const assessmentPayload = {
      student_id: formData.studentId,
      teacher_id: user?.uid || '',
      date: formData.date,
      measurements: {
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height),
        bodyFatPercentage: skinfoldResults?.bodyFat || (formData.bodyFatPercentage ? parseFloat(formData.bodyFatPercentage) : undefined),
        muscleMassPercentage: formData.muscleMassPercentage ? parseFloat(formData.muscleMassPercentage) : undefined,
        bmi: calculatedBMI || 0,
        // Circunferências
        waist: parseFloat(formData.waist),
        abdomen: parseFloat(formData.abdomen),
        chest: parseFloat(formData.chest),
        chestInspiration: formData.chestInspiration ? parseFloat(formData.chestInspiration) : undefined,
        hip: formData.hip ? parseFloat(formData.hip) : undefined,
        neck: formData.neck ? parseFloat(formData.neck) : undefined,
        shoulder: formData.shoulder ? parseFloat(formData.shoulder) : undefined,
        // Membros superiores
        rightForearm: formData.rightForearm ? parseFloat(formData.rightForearm) : undefined,
        leftForearm: formData.leftForearm ? parseFloat(formData.leftForearm) : undefined,
        rightBicepsRelaxed: formData.rightBicepsRelaxed ? parseFloat(formData.rightBicepsRelaxed) : undefined,
        leftBicepsRelaxed: formData.leftBicepsRelaxed ? parseFloat(formData.leftBicepsRelaxed) : undefined,
        rightBicepsContracted: formData.rightBicepsContracted ? parseFloat(formData.rightBicepsContracted) : undefined,
        leftBicepsContracted: formData.leftBicepsContracted ? parseFloat(formData.leftBicepsContracted) : undefined,
        // Membros inferiores
        rightThigh: parseFloat(formData.rightThigh),
        leftThigh: parseFloat(formData.leftThigh),
        rightCalf: formData.rightCalf ? parseFloat(formData.rightCalf) : undefined,
        leftCalf: formData.leftCalf ? parseFloat(formData.leftCalf) : undefined,
        skinfolds: skinfoldsPayload
      },
      objectives: formData.objectives,
      observations: formData.observations,
      next_assessment_date: formData.nextAssessmentDate || null
    };

    if (!assessmentPayload.teacher_id) {
      toast.error('Professor não identificado. Faça login novamente.');
      return;
    }

    const { error } = await supabase
      .from('assessments')
      .insert(assessmentPayload);

    if (error) {
      console.error('Erro ao salvar avaliação:', error);
      toast.error('Não foi possível salvar a avaliação.');
      return;
    }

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
                <label className="block text-sm font-medium text-gray-300 mb-2">Idade do Aluno *</label>
                <input
                  type="number"
                  value={formData.studentAge}
                  onChange={(e) => handleInputChange('studentAge', e.target.value)}
                  className="input"
                  placeholder="Ex: 25"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Gênero *</label>
                <select
                  value={formData.studentGender}
                  onChange={(e) => handleInputChange('studentGender', e.target.value)}
                  className="input"
                  required
                >
                  <option value="male">Masculino</option>
                  <option value="female">Feminino</option>
                </select>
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
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">2. Medidas Corporais</h3>
              <p className="text-gray-400">Circunferências em centímetros</p>
            </div>

            {/* Avatar Visual */}
            <div className="card bg-gradient-to-br from-purple-500/10 to-indigo-500/10 border-purple-500/20">
              <div className="flex flex-col items-center">
                <h4 className="text-lg font-semibold text-purple-400 mb-4">Preview do Corpo</h4>
                <svg width="220" height="450" viewBox="0 0 220 450" className="mx-auto">
                  <defs>
                    <linearGradient id="skinGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8"/>
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.8"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Cabeça com rosto */}
                  <ellipse 
                    cx="110" 
                    cy="35" 
                    rx={formData.neck ? Math.max(18, parseFloat(formData.neck) * 0.45) : 18}
                    ry={formData.neck ? Math.max(20, parseFloat(formData.neck) * 0.5) : 20}
                    fill="url(#skinGradient)"
                  />
                  
                  {/* Olhos */}
                  <circle cx="100" cy="32" r="2" fill="#1f2937"/>
                  <circle cx="120" cy="32" r="2" fill="#1f2937"/>
                  
                  {/* Boca */}
                  <path d="M 100 42 Q 110 45 120 42" stroke="#1f2937" strokeWidth="1.5" fill="none"/>
                  
                  {/* Pescoço */}
                  <rect 
                    x={110 - (formData.neck ? parseFloat(formData.neck) * 0.18 : 6)}
                    y="55" 
                    width={formData.neck ? parseFloat(formData.neck) * 0.36 : 12}
                    height="15" 
                    fill="url(#skinGradient)"
                    rx="3"
                  />
                  
                  {/* Ombros */}
                  <ellipse 
                    cx="110" 
                    cy="80" 
                    rx={formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35}
                    ry="12" 
                    fill="#3b82f6"
                    opacity="0.85"
                  />
                  
                  {/* Tronco/Peito */}
                  <path 
                    d={`M ${110 - (formData.chest ? parseFloat(formData.chest) * 0.28 : 32)} 90 
                        L ${110 + (formData.chest ? parseFloat(formData.chest) * 0.28 : 32)} 90
                        L ${110 + (formData.waist ? parseFloat(formData.waist) * 0.32 : 30)} 150
                        L ${110 - (formData.waist ? parseFloat(formData.waist) * 0.32 : 30)} 150 Z`}
                    fill="#3b82f6"
                    opacity="0.8"
                  />
                  
                  {/* Cintura/Abdômen */}
                  <ellipse 
                    cx="110" 
                    cy="165" 
                    rx={formData.abdomen ? parseFloat(formData.abdomen) * 0.32 : 32}
                    ry="20" 
                    fill="#60a5fa"
                    opacity="0.8"
                  />
                  
                  {/* Braço Direito Superior */}
                  <ellipse 
                    cx={110 + (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) + 8}
                    cy="110" 
                    rx={formData.rightBicepsContracted ? parseFloat(formData.rightBicepsContracted) * 0.35 : 6}
                    ry="30" 
                    fill="url(#skinGradient)"
                    transform={`rotate(-10 ${110 + (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) + 8} 110)`}
                  />
                  
                  {/* Braço Esquerdo Superior */}
                  <ellipse 
                    cx={110 - (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) - 8}
                    cy="110" 
                    rx={formData.leftBicepsContracted ? parseFloat(formData.leftBicepsContracted) * 0.35 : 6}
                    ry="30" 
                    fill="url(#skinGradient)"
                    transform={`rotate(10 ${110 - (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) - 8} 110)`}
                  />
                  
                  {/* Antebraço Direito */}
                  <ellipse 
                    cx={110 + (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) + 12}
                    cy="160" 
                    rx={formData.rightForearm ? parseFloat(formData.rightForearm) * 0.3 : 5}
                    ry="25" 
                    fill="url(#skinGradient)"
                    transform={`rotate(-5 ${110 + (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) + 12} 160)`}
                  />
                  
                  {/* Antebraço Esquerdo */}
                  <ellipse 
                    cx={110 - (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) - 12}
                    cy="160" 
                    rx={formData.leftForearm ? parseFloat(formData.leftForearm) * 0.3 : 5}
                    ry="25" 
                    fill="url(#skinGradient)"
                    transform={`rotate(5 ${110 - (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) - 12} 160)`}
                  />
                  
                  {/* Mãos */}
                  <circle 
                    cx={110 + (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) + 12}
                    cy="188" 
                    r="4" 
                    fill="url(#skinGradient)"
                  />
                  <circle 
                    cx={110 - (formData.shoulder ? parseFloat(formData.shoulder) * 0.35 : 35) - 12}
                    cy="188" 
                    r="4" 
                    fill="url(#skinGradient)"
                  />
                  
                  {/* Quadril/Calça */}
                  <ellipse 
                    cx="110" 
                    cy="195" 
                    rx={formData.hip ? parseFloat(formData.hip) * 0.32 : 34}
                    ry="18" 
                    fill="#1f2937"
                    opacity="0.85"
                  />
                  
                  {/* Coxa Direita */}
                  <ellipse 
                    cx="125" 
                    cy="270" 
                    rx={formData.rightThigh ? parseFloat(formData.rightThigh) * 0.38 : 14}
                    ry="60" 
                    fill="#1f2937"
                    opacity="0.8"
                  />
                  
                  {/* Coxa Esquerda */}
                  <ellipse 
                    cx="95" 
                    cy="270" 
                    rx={formData.leftThigh ? parseFloat(formData.leftThigh) * 0.38 : 14}
                    ry="60" 
                    fill="#1f2937"
                    opacity="0.8"
                  />
                  
                  {/* Panturrilha Direita */}
                  <ellipse 
                    cx="127" 
                    cy="370" 
                    rx={formData.rightCalf ? parseFloat(formData.rightCalf) * 0.32 : 10}
                    ry="45" 
                    fill="#1f2937"
                    opacity="0.75"
                  />
                  
                  {/* Panturrilha Esquerda */}
                  <ellipse 
                    cx="93" 
                    cy="370" 
                    rx={formData.leftCalf ? parseFloat(formData.leftCalf) * 0.32 : 10}
                    ry="45" 
                    fill="#1f2937"
                    opacity="0.75"
                  />
                  
                  {/* Pés */}
                  <ellipse cx="130" cy="420" rx="8" ry="6" fill="#4b5563"/>
                  <ellipse cx="90" cy="420" rx="8" ry="6" fill="#4b5563"/>
                </svg>
                <p className="text-sm text-gray-400 mt-2">O boneco engorda conforme você insere as medidas</p>
              </div>
            </div>

            {/* Membros Superiores - Sequência do Corpo */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-lime-400 border-b border-lime-400/20 pb-2">Membros Superiores</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Pescoço */}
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

                {/* Ombro */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Ombro (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.shoulder}
                    onChange={(e) => handleInputChange('shoulder', e.target.value)}
                    className="input"
                    placeholder="Ex: 120"
                  />
                </div>

                {/* Peito */}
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

                {/* Peito Inspiração */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Peito Inspiração (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.chestInspiration}
                    onChange={(e) => handleInputChange('chestInspiration', e.target.value)}
                    className="input"
                    placeholder="Ex: 100"
                  />
                </div>

                {/* Cintura */}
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

                {/* Abdômen */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Abdômen (cm) *</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.abdomen}
                    onChange={(e) => handleInputChange('abdomen', e.target.value)}
                    className="input"
                    placeholder="Ex: 90"
                    required
                  />
                </div>

                {/* Bíceps Direito Relaxado */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bíceps Direito Relaxado (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rightBicepsRelaxed}
                    onChange={(e) => handleInputChange('rightBicepsRelaxed', e.target.value)}
                    className="input"
                    placeholder="Ex: 33"
                  />
                </div>

                {/* Bíceps Esquerdo Relaxado */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bíceps Esquerdo Relaxado (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.leftBicepsRelaxed}
                    onChange={(e) => handleInputChange('leftBicepsRelaxed', e.target.value)}
                    className="input"
                    placeholder="Ex: 32"
                  />
                </div>

                {/* Bíceps Direito Contraído */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bíceps Direito Contraído (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rightBicepsContracted}
                    onChange={(e) => handleInputChange('rightBicepsContracted', e.target.value)}
                    className="input"
                    placeholder="Ex: 37"
                  />
                </div>

                {/* Bíceps Esquerdo Contraído */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bíceps Esquerdo Contraído (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.leftBicepsContracted}
                    onChange={(e) => handleInputChange('leftBicepsContracted', e.target.value)}
                    className="input"
                    placeholder="Ex: 36"
                  />
                </div>

                {/* Antebraço Direito */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Antebraço Direito (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rightForearm}
                    onChange={(e) => handleInputChange('rightForearm', e.target.value)}
                    className="input"
                    placeholder="Ex: 28"
                  />
                </div>

                {/* Antebraço Esquerdo */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Antebraço Esquerdo (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.leftForearm}
                    onChange={(e) => handleInputChange('leftForearm', e.target.value)}
                    className="input"
                    placeholder="Ex: 27"
                  />
                </div>
              </div>
            </div>

            {/* Membros Inferiores */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-lime-400 border-b border-lime-400/20 pb-2">Membros Inferiores</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Quadril */}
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

                <div className="md:col-span-2"></div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Coxa Direita (cm) *</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rightThigh}
                    onChange={(e) => handleInputChange('rightThigh', e.target.value)}
                    className="input"
                    placeholder="Ex: 58"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Coxa Esquerda (cm) *</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.leftThigh}
                    onChange={(e) => handleInputChange('leftThigh', e.target.value)}
                    className="input"
                    placeholder="Ex: 57"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Panturrilha Direita (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.rightCalf}
                    onChange={(e) => handleInputChange('rightCalf', e.target.value)}
                    className="input"
                    placeholder="Ex: 38"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Panturrilha Esquerda (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.leftCalf}
                    onChange={(e) => handleInputChange('leftCalf', e.target.value)}
                    className="input"
                    placeholder="Ex: 37"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'skinfolds':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">3. Dobras Cutâneas (Opcional)</h3>
              <p className="text-gray-400">Protocolo Jackson & Pollock - Ward (1978/1980)</p>
            </div>

            <div className="card bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
              <label className="block text-sm font-medium text-gray-300 mb-3">Selecione o Protocolo</label>
              <select
                value={formData.skinfoldProtocol}
                onChange={(e) => handleInputChange('skinfoldProtocol', e.target.value)}
                className="input"
              >
                <option value="none">Nenhum (pular esta etapa)</option>
                <option value="jackson-pollock-7">Jackson & Pollock - 7 Dobras (1978)</option>
                <option value="jackson-pollock-3">Jackson & Pollock - 3 Dobras (1980)</option>
              </select>
            </div>

            {formData.skinfoldProtocol === 'jackson-pollock-7' && (
              <div className="space-y-4">
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <FiInfo className="w-5 h-5 text-blue-400 mt-0.5" />
                    <div className="text-sm">
                      <p className="text-blue-400 font-medium mb-1">Protocolo de 7 Dobras</p>
                      <p className="text-gray-300">
                        Protocolo mais preciso. Medidas em milímetros (mm) com adipômetro.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Tríceps (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.triceps}
                      onChange={(e) => handleInputChange('triceps', e.target.value)}
                      className="input"
                      placeholder="Ex: 12.5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Subescapular (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.subscapular}
                      onChange={(e) => handleInputChange('subscapular', e.target.value)}
                      className="input"
                      placeholder="Ex: 15.2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Axilar Média (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.midaxillary}
                      onChange={(e) => handleInputChange('midaxillary', e.target.value)}
                      className="input"
                      placeholder="Ex: 10.8"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Supra-ilíaca (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.suprailiac}
                      onChange={(e) => handleInputChange('suprailiac', e.target.value)}
                      className="input"
                      placeholder="Ex: 18.4"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Abdominal (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.abdominal}
                      onChange={(e) => handleInputChange('abdominal', e.target.value)}
                      className="input"
                      placeholder="Ex: 22.1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Coxa (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.skinfoldThigh}
                      onChange={(e) => handleInputChange('skinfoldThigh', e.target.value)}
                      className="input"
                      placeholder="Ex: 16.7"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Peitoral (mm)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.skinfoldChest}
                      onChange={(e) => handleInputChange('skinfoldChest', e.target.value)}
                      className="input"
                      placeholder="Ex: 8.9"
                    />
                  </div>
                </div>
              </div>
            )}

            {formData.skinfoldProtocol === 'jackson-pollock-3' && (
              <div className="space-y-4">
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <FiInfo className="w-5 h-5 text-blue-400 mt-0.5" />
                    <div className="text-sm">
                      <p className="text-blue-400 font-medium mb-1">Protocolo de 3 Dobras</p>
                      <p className="text-gray-300">
                        <strong>Homens:</strong> Peitoral, Abdominal, Coxa<br />
                        <strong>Mulheres:</strong> Tríceps, Supra-ilíaca, Coxa
                      </p>
                    </div>
                  </div>
                </div>

                {formData.studentGender === 'male' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Peitoral (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.skinfoldChest}
                        onChange={(e) => handleInputChange('skinfoldChest', e.target.value)}
                        className="input"
                        placeholder="Ex: 8.9"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Abdominal (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.abdominal}
                        onChange={(e) => handleInputChange('abdominal', e.target.value)}
                        className="input"
                        placeholder="Ex: 22.1"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Coxa (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.skinfoldThigh}
                        onChange={(e) => handleInputChange('skinfoldThigh', e.target.value)}
                        className="input"
                        placeholder="Ex: 16.7"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Tríceps (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.triceps}
                        onChange={(e) => handleInputChange('triceps', e.target.value)}
                        className="input"
                        placeholder="Ex: 12.5"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Supra-ilíaca (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.suprailiac}
                        onChange={(e) => handleInputChange('suprailiac', e.target.value)}
                        className="input"
                        placeholder="Ex: 18.4"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Coxa (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={formData.skinfoldThigh}
                        onChange={(e) => handleInputChange('skinfoldThigh', e.target.value)}
                        className="input"
                        placeholder="Ex: 16.7"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Resultados Calculados */}
            {skinfoldResults && (
              <div className="card bg-gradient-to-br from-lime-500/10 to-lime-600/10 border-lime-500/20">
                <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <FiTrendingUp className="w-5 h-5 text-lime-400" />
                  Resultados da Avaliação
                </h4>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {skinfoldResults.sumOf7 && (
                    <div className="bg-gymGray-800/50 rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">Σ 7 Dobras</p>
                      <p className="text-xl font-bold text-white">{skinfoldResults.sumOf7.toFixed(1)} mm</p>
                    </div>
                  )}
                  
                  {skinfoldResults.sumOf3 && (
                    <div className="bg-gymGray-800/50 rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">Σ 3 Dobras</p>
                      <p className="text-xl font-bold text-white">{skinfoldResults.sumOf3.toFixed(1)} mm</p>
                    </div>
                  )}

                  <div className="bg-gymGray-800/50 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">Densidade Corporal</p>
                    <p className="text-xl font-bold text-white">{skinfoldResults.bodyDensity?.toFixed(4)} g/ml</p>
                  </div>

                  <div className="bg-gradient-to-br from-lime-500/20 to-lime-600/20 rounded-lg p-3">
                    <p className="text-gray-300 text-xs mb-1">% Gordura</p>
                    <p className="text-2xl font-bold text-lime-400">{skinfoldResults.bodyFat?.toFixed(1)}%</p>
                  </div>

                  <div className="bg-gymGray-800/50 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">Massa Gorda</p>
                    <p className="text-xl font-bold text-white">{skinfoldResults.fatMass?.toFixed(1)} kg</p>
                  </div>

                  <div className="bg-gymGray-800/50 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">Massa Magra</p>
                    <p className="text-xl font-bold text-white">{skinfoldResults.leanMass?.toFixed(1)} kg</p>
                  </div>

                  <div className="bg-gymGray-800/50 rounded-lg p-3 col-span-2">
                    <p className="text-gray-400 text-xs mb-1">Classificação</p>
                    <p className="text-xl font-bold text-lime-400">{skinfoldResults.classification}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 'goals':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-white mb-2">4. Objetivos e Observações</h3>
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
              <h3 className="text-2xl font-bold text-white mb-2">5. Fotos (Opcional)</h3>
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
    { id: 'skinfolds', label: 'Dobras', icon: FiLayers },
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