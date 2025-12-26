"use client";
import { safeStorage } from '@/lib/storage';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { User, Anamnese } from '../../../types';
import { 
  FiAlertCircle, 
  FiCheckCircle, 
  FiActivity,
  FiHeart,
  FiTarget,
  FiClock,
  FiFileText
} from 'react-icons/fi';

export default function AnamnesePage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  // Form state
  const [formData, setFormData] = useState({
    // Dados pessoais
    age: '',
    gender: 'M' as 'M' | 'F' | 'Outro',
    occupation: '',
    
    // Histórico de saúde
    hasHeartProblem: false,
    heartProblemDetails: '',
    hasHighBloodPressure: false,
    hasDiabetes: false,
    hasRespiratoryProblem: false,
    respiratoryProblemDetails: '',
    hasJointProblem: false,
    jointProblemDetails: '',
    hasBackPain: false,
    backPainDetails: '',
    takesMedication: false,
    medicationDetails: '',
    hadSurgery: false,
    surgeryDetails: '',
    hasAllergies: false,
    allergiesDetails: '',
    isSmoker: false,
    drinksAlcohol: false,
    alcoholFrequency: '',
    
    // Histórico de atividade física
    practicesSports: false,
    sportsDetails: '',
    previousTrainingExperience: 'Nenhuma' as 'Nenhuma' | 'Iniciante' | 'Intermediário' | 'Avançado',
    injuryHistory: false,
    injuryDetails: '',
    
    // Objetivos
    mainGoal: '',
    secondaryGoals: [] as string[],
    trainingFrequency: '',
    preferredTrainingTime: '',
    hasTimeRestrictions: false,
    timeRestrictionDetails: '',
    
    // Declaração
    acceptsRisks: false,
    acceptsTerms: false,
    signature: '',
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = () => {
    const authUser = safeStorage.getItem('auth-user');
    if (authUser) {
      const user = JSON.parse(authUser);
      setCurrentUser(user);
      
      // Se já tem anamnese, mostrar os dados
      if (user.anamnese) {
        setFormData({
          age: user.anamnese.age.toString(),
          gender: user.anamnese.gender,
          occupation: user.anamnese.occupation,
          hasHeartProblem: user.anamnese.hasHeartProblem,
          heartProblemDetails: user.anamnese.heartProblemDetails || '',
          hasHighBloodPressure: user.anamnese.hasHighBloodPressure,
          hasDiabetes: user.anamnese.hasDiabetes,
          hasRespiratoryProblem: user.anamnese.hasRespiratoryProblem,
          respiratoryProblemDetails: user.anamnese.respiratoryProblemDetails || '',
          hasJointProblem: user.anamnese.hasJointProblem,
          jointProblemDetails: user.anamnese.jointProblemDetails || '',
          hasBackPain: user.anamnese.hasBackPain,
          backPainDetails: user.anamnese.backPainDetails || '',
          takesMedication: user.anamnese.takesMedication,
          medicationDetails: user.anamnese.medicationDetails || '',
          hadSurgery: user.anamnese.hadSurgery,
          surgeryDetails: user.anamnese.surgeryDetails || '',
          hasAllergies: user.anamnese.hasAllergies,
          allergiesDetails: user.anamnese.allergiesDetails || '',
          isSmoker: user.anamnese.isSmoker,
          drinksAlcohol: user.anamnese.drinksAlcohol,
          alcoholFrequency: user.anamnese.alcoholFrequency || '',
          practicesSports: user.anamnese.practicesSports,
          sportsDetails: user.anamnese.sportsDetails || '',
          previousTrainingExperience: user.anamnese.previousTrainingExperience,
          injuryHistory: user.anamnese.injuryHistory,
          injuryDetails: user.anamnese.injuryDetails || '',
          mainGoal: user.anamnese.mainGoal,
          secondaryGoals: user.anamnese.secondaryGoals || [],
          trainingFrequency: user.anamnese.trainingFrequency,
          preferredTrainingTime: user.anamnese.preferredTrainingTime,
          hasTimeRestrictions: user.anamnese.hasTimeRestrictions,
          timeRestrictionDetails: user.anamnese.timeRestrictionDetails || '',
          acceptsRisks: user.anamnese.acceptsRisks,
          acceptsTerms: user.anamnese.acceptsTerms,
          signature: user.anamnese.signature,
        });
      }
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) return;

    // Validar campos da etapa atual antes de avançar
    if (step === 1) {
      if (!formData.age || !formData.occupation) {
        alert('Preencha todos os campos obrigatórios (Idade e Profissão)');
        return;
      }
    }

    if (step === 4) {
      if (!formData.mainGoal || !formData.trainingFrequency || !formData.preferredTrainingTime) {
        alert('Preencha todos os campos obrigatórios');
        return;
      }
    }

    // Se não é a última etapa, avançar
    if (step < totalSteps) {
      setStep(step + 1);
      return;
    }

    // Validações finais para salvar
    if (!formData.acceptsRisks || !formData.acceptsTerms) {
      alert('Você precisa aceitar os termos e a declaração de responsabilidade.');
      return;
    }

    if (!formData.signature || formData.signature.trim() === '') {
      alert('Por favor, assine digitalmente com seu nome completo.');
      return;
    }

    setSaving(true);

    const anamnese: Anamnese = {
      completedAt: new Date().toISOString(),
      age: parseInt(formData.age),
      gender: formData.gender,
      occupation: formData.occupation,
      hasHeartProblem: formData.hasHeartProblem,
      heartProblemDetails: formData.heartProblemDetails,
      hasHighBloodPressure: formData.hasHighBloodPressure,
      hasDiabetes: formData.hasDiabetes,
      hasRespiratoryProblem: formData.hasRespiratoryProblem,
      respiratoryProblemDetails: formData.respiratoryProblemDetails,
      hasJointProblem: formData.hasJointProblem,
      jointProblemDetails: formData.jointProblemDetails,
      hasBackPain: formData.hasBackPain,
      backPainDetails: formData.backPainDetails,
      takesMedication: formData.takesMedication,
      medicationDetails: formData.medicationDetails,
      hadSurgery: formData.hadSurgery,
      surgeryDetails: formData.surgeryDetails,
      hasAllergies: formData.hasAllergies,
      allergiesDetails: formData.allergiesDetails,
      isSmoker: formData.isSmoker,
      drinksAlcohol: formData.drinksAlcohol,
      alcoholFrequency: formData.alcoholFrequency,
      practicesSports: formData.practicesSports,
      sportsDetails: formData.sportsDetails,
      previousTrainingExperience: formData.previousTrainingExperience,
      injuryHistory: formData.injuryHistory,
      injuryDetails: formData.injuryDetails,
      mainGoal: formData.mainGoal,
      secondaryGoals: formData.secondaryGoals,
      trainingFrequency: formData.trainingFrequency,
      preferredTrainingTime: formData.preferredTrainingTime,
      hasTimeRestrictions: formData.hasTimeRestrictions,
      timeRestrictionDetails: formData.timeRestrictionDetails,
      acceptsRisks: formData.acceptsRisks,
      acceptsTerms: formData.acceptsTerms,
      signature: formData.signature,
      signatureDate: new Date().toISOString(),
    };

    // Atualizar usuário no localStorage auth-user
    const updatedUser = { ...currentUser, anamnese };
    safeStorage.setItem('auth-user', JSON.stringify(updatedUser));

    // Atualizar também no all-students
    const studentsData = safeStorage.getItem('all-students');
    if (studentsData) {
      const students: User[] = JSON.parse(studentsData);
      const studentIndex = students.findIndex(s => s.uid === currentUser.uid);
      if (studentIndex !== -1) {
        students[studentIndex] = updatedUser;
        safeStorage.setItem('all-students', JSON.stringify(students));
      }
    }

    setSaving(false);
    alert('Anamnese salva com sucesso!');
    router.push('/student');
  };

  const toggleSecondaryGoal = (goal: string) => {
    if (formData.secondaryGoals.includes(goal)) {
      setFormData({
        ...formData,
        secondaryGoals: formData.secondaryGoals.filter(g => g !== goal)
      });
    } else {
      setFormData({
        ...formData,
        secondaryGoals: [...formData.secondaryGoals, goal]
      });
    }
  };

  if (loading) {
    return (
      <DashboardLayout userRole="student">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">Carregando...</div>
        </div>
      </DashboardLayout>
    );
  }

  const hasAnamnese = currentUser?.anamnese !== undefined;

  return (
    <DashboardLayout userRole="student">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {hasAnamnese ? 'Minha Anamnese' : 'Questionário de Anamnese'}
          </h1>
          <p className="text-gray-400">
            {hasAnamnese 
              ? 'Você já preencheu sua anamnese. Confira seus dados abaixo.'
              : 'Preencha este questionário para que seu professor possa criar treinos adequados ao seu perfil.'}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-400">Etapa {step} de {totalSteps}</span>
            <span className="text-sm text-lime-400">{Math.round((step / totalSteps) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-lime-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Etapa 1: Dados Pessoais */}
          {step === 1 && (
            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-lime-500/20 rounded-xl flex items-center justify-center">
                  <FiFileText className="w-6 h-6 text-lime-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Dados Pessoais</h2>
                  <p className="text-gray-400 text-sm">Informações básicas sobre você</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-300 mb-2">Idade *</label>
                  <input
                    type="number"
                    required={step === 1}
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    className="input"
                    placeholder="Ex: 25"
                    min="10"
                    max="120"
                    disabled={hasAnamnese}
                  />
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">Sexo *</label>
                  <div className="flex gap-4">
                    {(['M', 'F', 'Outro'] as const).map((gender) => (
                      <label key={gender} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value={gender}
                          checked={formData.gender === gender}
                          onChange={(e) => setFormData({...formData, gender: e.target.value as any})}
                          className="w-4 h-4 text-lime-500"
                          disabled={hasAnamnese}
                        />
                        <span className="text-gray-300">
                          {gender === 'M' ? 'Masculino' : gender === 'F' ? 'Feminino' : 'Outro'}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-gray-300 mb-2">Profissão *</label>
                  <input
                    type="text"
                    required={step === 1}
                    value={formData.occupation}
                    onChange={(e) => setFormData({...formData, occupation: e.target.value})}
                    className="input"
                    placeholder="Ex: Professor, Engenheiro, Estudante..."
                    disabled={hasAnamnese}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Etapa 2: Histórico de Saúde */}
          {step === 2 && (
            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <FiHeart className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Histórico de Saúde</h2>
                  <p className="text-gray-400 text-sm">Responda com sinceridade para sua segurança</p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Problema Cardíaco */}
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <div className="flex items-start gap-3 mb-3">
                    <FiAlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-1" />
                    <div className="flex-1">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.hasHeartProblem}
                          onChange={(e) => setFormData({...formData, hasHeartProblem: e.target.checked})}
                          className="w-5 h-5"
                          disabled={hasAnamnese}
                        />
                        <span className="text-white font-medium">
                          Possui ou já teve problema cardíaco?
                        </span>
                      </label>
                    </div>
                  </div>
                  {formData.hasHeartProblem && (
                    <textarea
                      value={formData.heartProblemDetails}
                      onChange={(e) => setFormData({...formData, heartProblemDetails: e.target.value})}
                      className="input w-full mt-2"
                      placeholder="Descreva qual problema e se está em tratamento..."
                      rows={3}
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Pressão Alta */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.hasHighBloodPressure}
                    onChange={(e) => setFormData({...formData, hasHighBloodPressure: e.target.checked})}
                    className="w-5 h-5"
                    disabled={hasAnamnese}
                  />
                  <label className="text-gray-300">Possui pressão alta (hipertensão)?</label>
                </div>

                {/* Diabetes */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={formData.hasDiabetes}
                    onChange={(e) => setFormData({...formData, hasDiabetes: e.target.checked})}
                    className="w-5 h-5"
                    disabled={hasAnamnese}
                  />
                  <label className="text-gray-300">Possui diabetes?</label>
                </div>

                {/* Problema Respiratório */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.hasRespiratoryProblem}
                      onChange={(e) => setFormData({...formData, hasRespiratoryProblem: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Possui problema respiratório? (asma, bronquite, etc.)</label>
                  </div>
                  {formData.hasRespiratoryProblem && (
                    <input
                      type="text"
                      value={formData.respiratoryProblemDetails}
                      onChange={(e) => setFormData({...formData, respiratoryProblemDetails: e.target.value})}
                      className="input ml-8"
                      placeholder="Qual problema?"
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Problema Articular */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.hasJointProblem}
                      onChange={(e) => setFormData({...formData, hasJointProblem: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Possui problema articular? (joelhos, ombros, etc.)</label>
                  </div>
                  {formData.hasJointProblem && (
                    <input
                      type="text"
                      value={formData.jointProblemDetails}
                      onChange={(e) => setFormData({...formData, jointProblemDetails: e.target.value})}
                      className="input ml-8"
                      placeholder="Quais articulações?"
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Dor nas Costas */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.hasBackPain}
                      onChange={(e) => setFormData({...formData, hasBackPain: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Possui dores nas costas frequentes?</label>
                  </div>
                  {formData.hasBackPain && (
                    <input
                      type="text"
                      value={formData.backPainDetails}
                      onChange={(e) => setFormData({...formData, backPainDetails: e.target.value})}
                      className="input ml-8"
                      placeholder="Região da dor (lombar, cervical, torácica...)"
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Medicação */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.takesMedication}
                      onChange={(e) => setFormData({...formData, takesMedication: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Faz uso de medicação contínua?</label>
                  </div>
                  {formData.takesMedication && (
                    <textarea
                      value={formData.medicationDetails}
                      onChange={(e) => setFormData({...formData, medicationDetails: e.target.value})}
                      className="input w-full ml-8"
                      placeholder="Quais medicamentos e para quê?"
                      rows={2}
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Cirurgia */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.hadSurgery}
                      onChange={(e) => setFormData({...formData, hadSurgery: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Já passou por alguma cirurgia?</label>
                  </div>
                  {formData.hadSurgery && (
                    <input
                      type="text"
                      value={formData.surgeryDetails}
                      onChange={(e) => setFormData({...formData, surgeryDetails: e.target.value})}
                      className="input ml-8"
                      placeholder="Qual cirurgia e quando?"
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Alergias */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.hasAllergies}
                      onChange={(e) => setFormData({...formData, hasAllergies: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Possui alguma alergia?</label>
                  </div>
                  {formData.hasAllergies && (
                    <input
                      type="text"
                      value={formData.allergiesDetails}
                      onChange={(e) => setFormData({...formData, allergiesDetails: e.target.value})}
                      className="input ml-8"
                      placeholder="Quais alergias?"
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Hábitos */}
                <div className="pt-4 border-t border-gray-700">
                  <h3 className="text-white font-medium mb-3">Hábitos</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={formData.isSmoker}
                        onChange={(e) => setFormData({...formData, isSmoker: e.target.checked})}
                        className="w-5 h-5"
                        disabled={hasAnamnese}
                      />
                      <label className="text-gray-300">Fumante</label>
                    </div>

                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <input
                          type="checkbox"
                          checked={formData.drinksAlcohol}
                          onChange={(e) => setFormData({...formData, drinksAlcohol: e.target.checked})}
                          className="w-5 h-5"
                          disabled={hasAnamnese}
                        />
                        <label className="text-gray-300">Consome bebidas alcoólicas</label>
                      </div>
                      {formData.drinksAlcohol && (
                        <input
                          type="text"
                          value={formData.alcoholFrequency}
                          onChange={(e) => setFormData({...formData, alcoholFrequency: e.target.value})}
                          className="input ml-8"
                          placeholder="Com qual frequência?"
                          disabled={hasAnamnese}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Etapa 3: Histórico de Atividade Física */}
          {step === 3 && (
            <div className="card">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <FiActivity className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Histórico de Atividade Física</h2>
                  <p className="text-gray-400 text-sm">Conte-nos sobre sua experiência com exercícios</p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Pratica Esportes */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.practicesSports}
                      onChange={(e) => setFormData({...formData, practicesSports: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Pratica ou praticou algum esporte?</label>
                  </div>
                  {formData.practicesSports && (
                    <textarea
                      value={formData.sportsDetails}
                      onChange={(e) => setFormData({...formData, sportsDetails: e.target.value})}
                      className="input w-full ml-8"
                      placeholder="Quais esportes e por quanto tempo?"
                      rows={2}
                      disabled={hasAnamnese}
                    />
                  )}
                </div>

                {/* Experiência com Treino */}
                <div>
                  <label className="block text-gray-300 mb-2">Experiência com musculação/treino *</label>
                  <select
                    value={formData.previousTrainingExperience}
                    onChange={(e) => setFormData({...formData, previousTrainingExperience: e.target.value as any})}
                    className="input"
                    disabled={hasAnamnese}
                    required={step === 3}
                  >
                    <option value="Nenhuma">Nenhuma - Nunca treinei</option>
                    <option value="Iniciante">Iniciante - Menos de 6 meses</option>
                    <option value="Intermediário">Intermediário - 6 meses a 2 anos</option>
                    <option value="Avançado">Avançado - Mais de 2 anos</option>
                  </select>
                </div>

                {/* Histórico de Lesões */}
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={formData.injuryHistory}
                      onChange={(e) => setFormData({...formData, injuryHistory: e.target.checked})}
                      className="w-5 h-5"
                      disabled={hasAnamnese}
                    />
                    <label className="text-gray-300">Já teve lesões praticando atividade física?</label>
                  </div>
                  {formData.injuryHistory && (
                    <textarea
                      value={formData.injuryDetails}
                      onChange={(e) => setFormData({...formData, injuryDetails: e.target.value})}
                      className="input w-full ml-8"
                      placeholder="Descreva as lesões e quando ocorreram..."
                      rows={3}
                      disabled={hasAnamnese}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Etapa 4: Objetivos e Declaração */}
          {step === 4 && (
            <div className="space-y-6">
              {/* Objetivos */}
              <div className="card">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-lime-500/20 rounded-xl flex items-center justify-center">
                    <FiTarget className="w-6 h-6 text-lime-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Objetivos e Disponibilidade</h2>
                    <p className="text-gray-400 text-sm">O que você quer alcançar?</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-gray-300 mb-2">Objetivo Principal *</label>
                    <select
                      value={formData.mainGoal}
                      onChange={(e) => setFormData({...formData, mainGoal: e.target.value})}
                      className="input"
                      required={step === 4}
                      disabled={hasAnamnese}
                    >
                      <option value="">Selecione...</option>
                      <option value="Emagrecimento">Emagrecimento</option>
                      <option value="Hipertrofia">Ganho de Massa Muscular (Hipertrofia)</option>
                      <option value="Condicionamento">Melhorar Condicionamento Físico</option>
                      <option value="Saúde">Melhora da Saúde Geral</option>
                      <option value="Performance">Performance Esportiva</option>
                      <option value="Reabilitação">Reabilitação/Recuperação</option>
                      <option value="Qualidade de Vida">Qualidade de Vida</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2">Objetivos Secundários (opcional)</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['Flexibilidade', 'Força', 'Resistência', 'Definição Muscular', 'Reduzir Estresse', 'Melhorar Postura'].map(goal => (
                        <label key={goal} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.secondaryGoals.includes(goal)}
                            onChange={() => toggleSecondaryGoal(goal)}
                            className="w-4 h-4"
                            disabled={hasAnamnese}
                          />
                          <span className="text-gray-300 text-sm">{goal}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2">Frequência de Treino Desejada *</label>
                    <select
                      value={formData.trainingFrequency}
                      onChange={(e) => setFormData({...formData, trainingFrequency: e.target.value})}
                      className="input"
                      required={step === 4}
                      disabled={hasAnamnese}
                    >
                      <option value="">Selecione...</option>
                      <option value="2x por semana">2x por semana</option>
                      <option value="3x por semana">3x por semana</option>
                      <option value="4x por semana">4x por semana</option>
                      <option value="5x por semana">5x por semana</option>
                      <option value="6x por semana">6x por semana</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-300 mb-2">Horário Preferido para Treinar *</label>
                    <select
                      value={formData.preferredTrainingTime}
                      onChange={(e) => setFormData({...formData, preferredTrainingTime: e.target.value})}
                      className="input"
                      required={step === 4}
                      disabled={hasAnamnese}
                    >
                      <option value="">Selecione...</option>
                      <option value="Manhã">Manhã (6h - 12h)</option>
                      <option value="Tarde">Tarde (12h - 18h)</option>
                      <option value="Noite">Noite (18h - 22h)</option>
                      <option value="Flexível">Flexível</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <input
                        type="checkbox"
                        checked={formData.hasTimeRestrictions}
                        onChange={(e) => setFormData({...formData, hasTimeRestrictions: e.target.checked})}
                        className="w-5 h-5"
                        disabled={hasAnamnese}
                      />
                      <label className="text-gray-300">Possui restrições de horário/dias?</label>
                    </div>
                    {formData.hasTimeRestrictions && (
                      <textarea
                        value={formData.timeRestrictionDetails}
                        onChange={(e) => setFormData({...formData, timeRestrictionDetails: e.target.value})}
                        className="input w-full ml-8"
                        placeholder="Descreva suas restrições..."
                        rows={2}
                        disabled={hasAnamnese}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Declaração de Responsabilidade */}
              {!hasAnamnese && (
                <div className="card bg-orange-500/10 border-orange-500/30">
                  <div className="flex items-start gap-3 mb-4">
                    <FiAlertCircle className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-lg font-bold text-orange-400 mb-2">Termo de Responsabilidade</h3>
                      <p className="text-gray-300 text-sm leading-relaxed">
                        Declaro que as informações prestadas neste questionário são verdadeiras. 
                        Estou ciente de que a prática de atividade física pode envolver riscos e 
                        que devo consultar um médico antes de iniciar qualquer programa de exercícios, 
                        especialmente se possuo alguma condição de saúde preexistente.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 ml-9">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.acceptsRisks}
                        onChange={(e) => setFormData({...formData, acceptsRisks: e.target.checked})}
                        className="w-5 h-5 mt-1 flex-shrink-0"
                        required={step === 4}
                      />
                      <span className="text-gray-300 text-sm">
                        Declaro estar ciente dos riscos envolvidos na prática de atividade física 
                        e assumo total responsabilidade por minha saúde e integridade física.
                      </span>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.acceptsTerms}
                        onChange={(e) => setFormData({...formData, acceptsTerms: e.target.checked})}
                        className="w-5 h-5 mt-1 flex-shrink-0"
                        required={step === 4}
                      />
                      <span className="text-gray-300 text-sm">
                        Concordo que o professor não se responsabiliza por lesões ou problemas de 
                        saúde decorrentes da prática de exercícios, especialmente se eu omitir 
                        informações relevantes sobre meu estado de saúde.
                      </span>
                    </label>

                    <div>
                      <label className="block text-gray-300 mb-2 font-medium">
                        Assinatura Digital (Digite seu nome completo) *
                      </label>
                      <input
                        type="text"
                        required={step === 4}
                        value={formData.signature}
                        onChange={(e) => setFormData({...formData, signature: e.target.value})}
                        className="input"
                        placeholder="Nome completo"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Data: {new Date().toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Resumo se já preencheu */}
              {hasAnamnese && currentUser?.anamnese && (
                <div className="card bg-green-500/10 border-green-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <FiCheckCircle className="w-6 h-6 text-green-400" />
                    <div>
                      <h3 className="text-lg font-bold text-green-400">Anamnese Completa</h3>
                      <p className="text-gray-300 text-sm">
                        Preenchida em {new Date(currentUser.anamnese.completedAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-400 text-sm">
                    Sua anamnese foi salva com sucesso. Seu professor tem acesso a estas informações 
                    para criar treinos adequados ao seu perfil e condição física.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Botões de Navegação */}
          <div className="flex gap-4">
            {step > 1 && !hasAnamnese && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="btn-secondary"
              >
                ← Voltar
              </button>
            )}
            
            {!hasAnamnese && (
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex-1"
              >
                {saving ? 'Salvando...' : step < totalSteps ? 'Próxima Etapa →' : '✓ Concluir Anamnese'}
              </button>
            )}

            {hasAnamnese && (
              <button
                type="button"
                onClick={() => router.push('/student')}
                className="btn-primary flex-1"
              >
                Voltar ao Dashboard
              </button>
            )}
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
