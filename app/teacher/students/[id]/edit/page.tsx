"use client";
import { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  FiSave,
  FiX,
  FiUser,
  FiMail,
  FiPhone,
  FiDollarSign,
  FiCalendar,
  FiAlertCircle,
  FiFileText,
  FiCheckCircle,
  FiActivity,
  FiSend
} from 'react-icons/fi';
import DashboardLayout from '@/components/DashboardLayout';
import { safeStorage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import { fetchStudentById, mapPaymentStatusToSupabase } from '@/lib/members';
import type { User, PaymentStatus } from '@/types/index';

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams();
  const studentId = params.id as string;
  
  const [student, setStudent] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    emergencyContact: '',
    paymentAmount: '',
    paymentDueDate: '',
    paymentStatus: 'active' as PaymentStatus,
    isBlocked: false,
    notes: ''
  });
  const updateStudentsCache = useCallback((updatedStudent: User) => {
    const cached = safeStorage.getItem('all-students');
    if (!cached) {
      safeStorage.setItem('all-students', JSON.stringify([updatedStudent]));
      return;
    }

    try {
      const studentsCache: User[] = JSON.parse(cached);
      let found = false;
      const updatedCache = studentsCache.map(studentItem => {
        if (studentItem.uid === updatedStudent.uid) {
          found = true;
          return updatedStudent;
        }
        return studentItem;
      });

      const finalCache = found ? updatedCache : [...studentsCache, updatedStudent];
      safeStorage.setItem('all-students', JSON.stringify(finalCache));
    } catch (error) {
      console.error('Erro ao atualizar cache local de alunos:', error);
    }
  }, []);

  const loadStudent = useCallback(async () => {
    try {
      setLoading(true);
      const fetchedStudent = await fetchStudentById(studentId);

      if (!fetchedStudent) {
        toast.error('Aluno não encontrado');
        router.push('/teacher/students');
        return;
      }

      setStudent(fetchedStudent);
      setFormData({
        name: fetchedStudent.name || '',
        email: fetchedStudent.email || '',
        phone: fetchedStudent.phone || '',
        emergencyContact: fetchedStudent.emergencyContact || '',
        paymentAmount: fetchedStudent.paymentAmount?.toString() || '150',
        paymentDueDate: fetchedStudent.paymentDueDate || '',
        paymentStatus: (fetchedStudent.paymentStatus ?? 'active') as PaymentStatus,
        isBlocked: fetchedStudent.isBlocked ?? false,
        notes: fetchedStudent.notes || ''
      });
    } catch (error) {
      console.error('Erro ao carregar aluno:', error);
      toast.error('Não foi possível carregar os dados do aluno');
      router.push('/teacher/students');
    } finally {
      setLoading(false);
    }
  }, [router, studentId]);

  useEffect(() => {
    if (!studentId) return;
    void loadStudent();
  }, [studentId, loadStudent]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!student) return;
    if (!formData.name || !formData.email) {
      toast.error('Preencha nome e email obrigatórios');
      return;
    }

    setSaving(true);

    const parsedAmount = formData.paymentAmount.trim() === ''
      ? null
      : Number.parseFloat(formData.paymentAmount);
    const normalizedAmount = parsedAmount !== null && Number.isNaN(parsedAmount)
      ? null
      : parsedAmount;
    const paymentDate = new Date().toISOString().split('T')[0];
    const newPaymentStatus: PaymentStatus = formData.isBlocked ? 'blocked' : formData.paymentStatus;

    try {
      const { error } = await supabase
        .from('users')
        .update({
          name: formData.name,
          email: formData.email,
          phone: formData.phone || null,
          emergency_contact: formData.emergencyContact || null,
          payment_amount: normalizedAmount,
          payment_due_date: formData.paymentDueDate || null,
          last_payment_date: paymentDate,
          payment_status: mapPaymentStatusToSupabase(newPaymentStatus),
          is_blocked: formData.isBlocked,
          notes: formData.notes || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', studentId);

      if (error) {
        throw error;
      }

      const updatedStudent: User = {
        ...student,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        emergencyContact: formData.emergencyContact,
        paymentAmount: normalizedAmount ?? undefined,
        paymentDueDate: formData.paymentDueDate || undefined,
        lastPaymentDate: paymentDate,
        paymentStatus: newPaymentStatus,
        isBlocked: formData.isBlocked,
        notes: formData.notes
      };

      setStudent(updatedStudent);
      updateStudentsCache(updatedStudent);
      toast.success('Aluno atualizado com sucesso! 🎉');
      router.push('/teacher/students');
    } catch (error) {
      console.error('Erro ao atualizar aluno:', error);
      toast.error('Erro ao atualizar aluno');
    } finally {
      setSaving(false);
    }
  };

  const handleRegisterPayment = async () => {
    if (!student) return;

    const newDueDate = new Date();
    newDueDate.setDate(newDueDate.getDate() + 30);
    const paymentDueDate = newDueDate.toISOString().split('T')[0];
    const paymentDate = new Date().toISOString().split('T')[0];

    try {
      setSaving(true);
      const { error } = await supabase
        .from('users')
        .update({
          payment_due_date: paymentDueDate,
          last_payment_date: paymentDate,
          payment_status: 'active',
          is_blocked: false,
          updated_at: new Date().toISOString()
        })
        .eq('id', student.uid);

      if (error) {
        throw error;
      }

      const updatedStudent: User = {
        ...student,
        paymentDueDate,
        lastPaymentDate: paymentDate,
        paymentStatus: 'active',
        isBlocked: false,
        blockedReason: undefined
      };

      setStudent(updatedStudent);
      setFormData(prev => ({
        ...prev,
        paymentDueDate,
        paymentStatus: 'active',
        isBlocked: false
      }));
      updateStudentsCache(updatedStudent);
      toast.success('Pagamento registrado! Data de vencimento atualizada.');
    } catch (error) {
      console.error('Erro ao registrar pagamento:', error);
      toast.error('Erro ao registrar pagamento');
    } finally {
      setSaving(false);
    }
  };

  const handleSendResetLink = async () => {
    if (!student?.email) {
      toast.error('Email do aluno não encontrado');
      return;
    }

    try {
      setSendingReset(true);
      const redirectTo = typeof window !== 'undefined'
        ? `${window.location.origin}/reset-password/update`
        : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(student.email, {
        redirectTo
      });

      if (error) {
        throw error;
      }

      toast.success('Link de redefinição enviado para o email do aluno');
    } catch (error) {
      console.error('Erro ao enviar link de redefinição:', error);
      toast.error('Não foi possível enviar o link. Tente novamente.');
    } finally {
      setSendingReset(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout userRole="teacher">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-white text-lg">Carregando aluno...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (!student) {
    return (
      <DashboardLayout userRole="teacher">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-white text-lg">Aluno não encontrado.</div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="teacher">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Editar Aluno</h2>
            <p className="text-gray-400 mt-1">{student.name}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSendResetLink}
              className="btn-secondary flex items-center gap-2 disabled:opacity-60"
              disabled={sendingReset}
            >
              <FiSend className="w-4 h-4" />
              {sendingReset ? 'Enviando...' : 'Enviar link de acesso'}
            </button>
            <button
              onClick={() => router.back()}
              className="btn-secondary flex items-center gap-2"
            >
              <FiX className="w-4 h-4" />
              Cancelar
            </button>
          </div>
        </div>

        {/* Payment Alert */}
        {formData.isBlocked && (
          <div className="card bg-red-500/10 border-red-500/30">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-red-400 font-bold mb-1">Aluno Bloqueado</h4>
                <p className="text-gray-300 text-sm mb-3">
                  Este aluno está com acesso bloqueado. Registre um novo pagamento para reativar.
                </p>
                <button
                  onClick={handleRegisterPayment}
                  className="btn-primary flex items-center gap-2 bg-green-500 hover:bg-green-600 disabled:opacity-60"
                  disabled={saving}
                >
                  <FiDollarSign className="w-4 h-4" />
                  {saving ? 'Atualizando...' : 'Registrar Pagamento'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <div className="card space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FiUser className="w-5 h-5 text-lime-400" />
              Dados Pessoais
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="input"
                  placeholder="Ex: João da Silva"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email *
                </label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="input pl-10"
                    placeholder="joao@email.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Telefone
                </label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="input pl-10"
                    placeholder="(11) 98765-4321"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Contato de Emergência
                </label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    value={formData.emergencyContact}
                    onChange={(e) => handleInputChange('emergencyContact', e.target.value)}
                    className="input pl-10"
                    placeholder="(11) 91234-5678"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gymGray-600 pt-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FiDollarSign className="w-5 h-5 text-lime-400" />
              Informações de Pagamento
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Valor da Mensalidade (R$)
                </label>
                <div className="relative">
                  <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="number"
                    step="0.01"
                    value={formData.paymentAmount}
                    onChange={(e) => handleInputChange('paymentAmount', e.target.value)}
                    className="input pl-10"
                    placeholder="150.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Data de Vencimento
                </label>
                <div className="relative">
                  <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    value={formData.paymentDueDate}
                    onChange={(e) => handleInputChange('paymentDueDate', e.target.value)}
                    className="input pl-10"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isBlocked}
                    onChange={(e) => handleInputChange('isBlocked', e.target.checked)}
                    className="w-5 h-5 rounded bg-gymGray-700 border-gymGray-600 text-lime-500 focus:ring-lime-500"
                  />
                  <span className="text-gray-300">Bloquear acesso do aluno manualmente</span>
                </label>
              </div>
            </div>
          </div>

          <div className="border-t border-gymGray-600 pt-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="input min-h-[100px] resize-vertical"
              placeholder="Adicione observações sobre o aluno, restrições médicas, objetivos especiais..."
              rows={4}
            />
          </div>

          {/* Anamnese do Aluno */}
          {student?.anamnese && (
            <div className="border-t border-gymGray-600 pt-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <FiFileText className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Anamnese do Aluno</h3>
                  <p className="text-sm text-gray-400">
                    Preenchida em {new Date(student.anamnese.completedAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Dados Pessoais */}
                <div className="p-4 bg-gymGray-700/50 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center gap-2">
                    <FiUser className="w-4 h-4 text-lime-400" />
                    Dados Pessoais
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-400">
                      <span className="text-gray-300 font-medium">Idade:</span> {student.anamnese.age} anos
                    </p>
                    <p className="text-gray-400">
                      <span className="text-gray-300 font-medium">Sexo:</span> {
                        student.anamnese.gender === 'M' ? 'Masculino' : 
                        student.anamnese.gender === 'F' ? 'Feminino' : 'Outro'
                      }
                    </p>
                    <p className="text-gray-400">
                      <span className="text-gray-300 font-medium">Profissão:</span> {student.anamnese.occupation}
                    </p>
                  </div>
                </div>

                {/* Objetivos */}
                <div className="p-4 bg-gymGray-700/50 rounded-lg">
                  <h4 className="text-white font-medium mb-3 flex items-center gap-2">
                    <FiActivity className="w-4 h-4 text-lime-400" />
                    Objetivos
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-400">
                      <span className="text-gray-300 font-medium">Principal:</span> {student.anamnese.mainGoal}
                    </p>
                    <p className="text-gray-400">
                      <span className="text-gray-300 font-medium">Frequência:</span> {student.anamnese.trainingFrequency}
                    </p>
                    <p className="text-gray-400">
                      <span className="text-gray-300 font-medium">Horário:</span> {student.anamnese.preferredTrainingTime}
                    </p>
                    <p className="text-gray-400">
                      <span className="text-gray-300 font-medium">Experiência:</span> {student.anamnese.previousTrainingExperience}
                    </p>
                  </div>
                </div>

                {/* Alertas de Saúde */}
                {(student.anamnese.hasHeartProblem || 
                  student.anamnese.hasHighBloodPressure || 
                  student.anamnese.hasDiabetes || 
                  student.anamnese.hasJointProblem || 
                  student.anamnese.hasBackPain ||
                  student.anamnese.takesMedication) && (
                  <div className="md:col-span-2 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <h4 className="text-red-400 font-medium mb-3 flex items-center gap-2">
                      <FiAlertCircle className="w-5 h-5" />
                      ⚠️ ATENÇÃO - Restrições de Saúde
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      {student.anamnese.hasHeartProblem && (
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-white font-medium">Problema Cardíaco</p>
                            {student.anamnese.heartProblemDetails && (
                              <p className="text-gray-300">{student.anamnese.heartProblemDetails}</p>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {student.anamnese.hasHighBloodPressure && (
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                          <p className="text-white">Pressão Alta</p>
                        </div>
                      )}
                      
                      {student.anamnese.hasDiabetes && (
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                          <p className="text-white">Diabetes</p>
                        </div>
                      )}
                      
                      {student.anamnese.hasJointProblem && (
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-white font-medium">Problema Articular</p>
                            {student.anamnese.jointProblemDetails && (
                              <p className="text-gray-300">{student.anamnese.jointProblemDetails}</p>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {student.anamnese.hasBackPain && (
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-white font-medium">Dor nas Costas</p>
                            {student.anamnese.backPainDetails && (
                              <p className="text-gray-300">{student.anamnese.backPainDetails}</p>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {student.anamnese.takesMedication && (
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-white font-medium">Medicação Contínua</p>
                            {student.anamnese.medicationDetails && (
                              <p className="text-gray-300">{student.anamnese.medicationDetails}</p>
                            )}
                          </div>
                        </div>
                      )}

                      {student.anamnese.injuryHistory && (
                        <div className="flex items-start gap-2">
                          <FiAlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-white font-medium">Histórico de Lesões</p>
                            {student.anamnese.injuryDetails && (
                              <p className="text-gray-300">{student.anamnese.injuryDetails}</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Informações Adicionais */}
                <div className="md:col-span-2 p-4 bg-gymGray-700/50 rounded-lg">
                  <h4 className="text-white font-medium mb-3">Informações Adicionais</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400 mb-1">Fumante</p>
                      <p className={student.anamnese.isSmoker ? "text-red-400" : "text-green-400"}>
                        {student.anamnese.isSmoker ? 'Sim' : 'Não'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Bebida Alcoólica</p>
                      <p className={student.anamnese.drinksAlcohol ? "text-yellow-400" : "text-green-400"}>
                        {student.anamnese.drinksAlcohol ? (student.anamnese.alcoholFrequency || 'Sim') : 'Não'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 mb-1">Pratica Esportes</p>
                      <p className={student.anamnese.practicesSports ? "text-green-400" : "text-gray-400"}>
                        {student.anamnese.practicesSports ? 'Sim' : 'Não'}
                      </p>
                    </div>
                    {student.anamnese.practicesSports && student.anamnese.sportsDetails && (
                      <div className="col-span-2 md:col-span-1">
                        <p className="text-gray-400 mb-1">Esportes</p>
                        <p className="text-gray-300">{student.anamnese.sportsDetails}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Objetivos Secundários */}
                {student.anamnese.secondaryGoals && student.anamnese.secondaryGoals.length > 0 && (
                  <div className="md:col-span-2 p-4 bg-gymGray-700/50 rounded-lg">
                    <h4 className="text-white font-medium mb-3">Objetivos Secundários</h4>
                    <div className="flex flex-wrap gap-2">
                      {student.anamnese.secondaryGoals.map((goal, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1 bg-lime-500/20 text-lime-400 rounded-full text-sm"
                        >
                          {goal}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Declaração de Responsabilidade */}
                <div className="md:col-span-2 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <div className="flex items-start gap-3">
                    <FiCheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="text-green-400 font-medium mb-1">Termo de Responsabilidade Aceito</p>
                      <p className="text-gray-300">
                        O aluno declarou estar ciente dos riscos da atividade física e aceitou os termos de responsabilidade.
                      </p>
                      <p className="text-gray-400 mt-2">
                        <span className="font-medium">Assinatura:</span> {student.anamnese.signature}
                      </p>
                      <p className="text-gray-400">
                        <span className="font-medium">Data:</span> {new Date(student.anamnese.signatureDate).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!student?.anamnese && (
            <div className="border-t border-gymGray-600 pt-6">
              <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                <div className="flex items-start gap-3">
                  <FiAlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-orange-400 font-medium mb-1">Anamnese Não Preenchida</p>
                    <p className="text-gray-300 text-sm">
                      Este aluno ainda não preencheu o questionário de anamnese. 
                      Solicite o preenchimento antes de criar treinos para garantir a segurança dele.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gymGray-600">
            <button
              onClick={() => router.back()}
              className="btn-secondary disabled:opacity-60"
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="btn-primary flex items-center gap-2 disabled:opacity-60"
              disabled={saving}
            >
              <FiSave className="w-4 h-4" />
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
