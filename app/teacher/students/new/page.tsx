"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import { toast } from 'react-hot-toast';
import {
  FiSave,
  FiX,
  FiUser,
  FiMail,
  FiPhone,
  FiDollarSign,
  FiCalendar,
  FiLock,
  FiEye,
  FiEyeOff,
  FiCopy,
  FiRefreshCw
} from 'react-icons/fi';
import type { User } from '@/types/index';
import { supabase } from '@/lib/supabase';
import { safeStorage } from '@/lib/storage';

export default function NewStudentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    emergencyContact: '',
    paymentAmount: '150',
    paymentDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: ''
  });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const generatePassword = (length = 10) => {
    const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    if (typeof window !== 'undefined' && window.crypto) {
      const randomValues = new Uint32Array(length);
      window.crypto.getRandomValues(randomValues);
      return Array.from(randomValues, value => charset[value % charset.length]).join('');
    }

    return Array.from({ length }, () => charset[Math.floor(Math.random() * charset.length)]).join('');
  };

  const handleGeneratePassword = () => {
    const newPassword = generatePassword();
    setPassword(newPassword);
    setConfirmPassword(newPassword);
    toast.success('Senha gerada automaticamente');
  };

  const handleCopyPassword = async () => {
    if (!password) {
      toast.error('Defina uma senha antes de copiar');
      return;
    }

    try {
      await navigator.clipboard.writeText(password);
      toast.success('Senha copiada para a área de transferência');
    } catch (error) {
      console.error('Erro ao copiar senha:', error);
      toast.error('Não foi possível copiar a senha');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.email) {
      toast.error('Preencha nome e email obrigatórios');
      return;
    }

    if (!password || password.length < 6) {
      toast.error('Informe uma senha com pelo menos 6 caracteres');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('As senhas não coincidem');
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error('Sessão expirada. Faça login novamente.');
      }

      const response = await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password,
          phone: formData.phone,
          emergencyContact: formData.emergencyContact,
          paymentAmount: formData.paymentAmount,
          paymentDueDate: formData.paymentDueDate,
          notes: formData.notes
        })
      });

      const result = await response.json().catch(() => ({ error: 'Erro inesperado.' }));

      if (!response.ok) {
        throw new Error(result?.error || 'Erro ao cadastrar aluno');
      }

      const newStudent = result?.student as User | undefined;

      if (!newStudent) {
        throw new Error('Resposta inválida do servidor.');
      }

      try {
        const cache = safeStorage.getItem('all-students');
        const students = cache ? JSON.parse(cache) : [];
        const updated = [newStudent, ...students];
        safeStorage.setItem('all-students', JSON.stringify(updated));
      } catch (error) {
        console.warn('Não foi possível atualizar cache local de alunos:', error);
      }

      toast.success(`Aluno cadastrado! Login: ${formData.email} / Senha: ${password}`, {
        duration: 5000
      });
      router.push('/teacher/students');
    } catch (error: any) {
      console.error('Erro ao cadastrar aluno:', error);
      toast.error(error.message || 'Erro ao cadastrar aluno');
    } finally {
      setPassword('');
      setConfirmPassword('');
      setLoading(false);
    }
  };

  return (
    <DashboardLayout userRole="teacher">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Novo Aluno</h2>
            <p className="text-gray-400 mt-1">Cadastre um novo aluno na academia</p>
          </div>
          
          <button
            onClick={() => router.back()}
            className="btn-secondary flex items-center gap-2"
          >
            <FiX className="w-4 h-4" />
            Cancelar
          </button>
        </div>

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
            </div>

            <div className="mt-4 bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
              <p className="text-blue-400 text-sm">
                💡 O sistema bloqueará automaticamente o acesso do aluno quando a data de vencimento expirar.
              </p>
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

          <div className="border-t border-gymGray-600 pt-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FiLock className="w-5 h-5 text-lime-400" />
              Credenciais de Acesso
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Senha de Acesso *
                </label>
                <div className="relative flex items-center gap-2">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input pr-28"
                    placeholder="Informe uma senha provisória"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-24 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                    title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="absolute right-12 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                    title="Copiar senha"
                  >
                    <FiCopy className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                    title="Gerar senha segura"
                  >
                    <FiRefreshCw className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Mínimo de 6 caracteres. Gere ou informe uma senha e compartilhe com o aluno para o primeiro acesso.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Confirmar Senha *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input pr-12"
                    placeholder="Repita a senha"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                    title={showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showConfirmPassword ? <FiEyeOff className="w-5 h-5" /> : <FiEye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gymGray-600">
            <button
              onClick={() => router.back()}
              className="btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="btn-primary flex items-center gap-2"
              disabled={loading}
            >
              <FiSave className="w-4 h-4" />
              {loading ? 'Cadastrando...' : 'Cadastrar Aluno'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
