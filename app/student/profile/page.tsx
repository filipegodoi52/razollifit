"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { fetchStudentById } from '@/lib/members';
import { supabase } from '@/lib/supabase';
import type { User } from '@/types/index';
import { 
  FiUser, 
  FiMail, 
  FiEdit3,
  FiSave,
  FiX,
  FiCalendar,
  FiAlertCircle,
  FiLock
} from 'react-icons/fi';
import toast from 'react-hot-toast';

type EditableProfile = Pick<User, 'uid' | 'name' | 'email' | 'phone' | 'emergencyContact' | 'paymentStatus' | 'paymentDueDate' | 'lastPaymentDate' | 'paymentAmount' | 'createdAt' | 'notes' | 'role'>;

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profile, setProfile] = useState<EditableProfile | null>(null);
  const [editedProfile, setEditedProfile] = useState<EditableProfile | null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    const loadProfile = async () => {
      try {
        setLoadingProfile(true);

        const data = await fetchStudentById(user.uid);
        const baseProfile: EditableProfile = {
          uid: user.uid,
          role: 'student',
          name: data?.name || user.displayName || user.name || undefined,
          email: data?.email || user.email || undefined,
          phone: data?.phone,
          emergencyContact: data?.emergencyContact,
          paymentStatus: data?.paymentStatus,
          paymentDueDate: data?.paymentDueDate,
          lastPaymentDate: data?.lastPaymentDate,
          paymentAmount: data?.paymentAmount,
          createdAt: data?.createdAt,
          notes: data?.notes
        };

        setProfile(baseProfile);
        setEditedProfile(baseProfile);
      } catch (error) {
        console.error('Erro ao carregar perfil:', error);
        setProfile(null);
        setEditedProfile(null);
      } finally {
        setLoadingProfile(false);
      }
    };

    void loadProfile();
  }, [user?.uid, user?.displayName, user?.name, user?.email]);

  const handleSaveProfile = async () => {
    if (!editedProfile || !user?.uid) return;

    try {
      const { error } = await supabase
        .from('users')
        .update({
          name: editedProfile.name ?? null,
          phone: editedProfile.phone ?? null,
          emergency_contact: editedProfile.emergencyContact ?? null,
          notes: editedProfile.notes ?? null
        })
        .eq('id', user.uid);

      if (error) {
        throw error;
      }

      setProfile(editedProfile);
      setIsEditing(false);
      toast.success('Perfil atualizado com sucesso');
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      toast.error('Não foi possível salvar o perfil');
    }
  };

  const handleCancelEdit = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const handleUpdatePassword = async () => {
    if (!user?.email) {
      toast.error('E-mail do usuário não encontrado.');
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Preencha todos os campos de senha.');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('A confirmação da senha não confere.');
      return;
    }

    try {
      setUpdatingPassword(true);
      const { error: reauthError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword
      });

      if (reauthError) {
        toast.error('Senha atual inválida.');
        return;
      }

      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        throw error;
      }

      toast.success('Senha atualizada com sucesso.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Erro ao atualizar senha:', error);
      toast.error('Não foi possível atualizar a senha.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const formatDate = (value?: string) => {
    if (!value) return 'Não informado';
    return new Date(value).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) return 'Não informado';
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const getPaymentStatusLabel = () => {
    switch (profile?.paymentStatus) {
      case 'active':
        return { label: 'Ativo', color: 'text-green-400' };
      case 'pending':
        return { label: 'Pendente', color: 'text-yellow-400' };
      case 'expired':
        return { label: 'Vencido', color: 'text-red-400' };
      case 'blocked':
        return { label: 'Bloqueado', color: 'text-red-400' };
      default:
        return { label: 'Não informado', color: 'text-gray-400' };
    }
  };

  if (loadingProfile) {
    return (
      <DashboardLayout userRole="student">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-lime-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Carregando perfil...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!profile || !editedProfile) {
    return (
      <DashboardLayout userRole="student">
        <div className="card">
          <p className="text-gray-400">Não foi possível carregar seu perfil.</p>
        </div>
      </DashboardLayout>
    );
  }

  const paymentStatus = getPaymentStatusLabel();

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Meu Perfil</h2>
            <p className="text-gray-400 mt-1">Informações pessoais e dados de matrícula</p>
          </div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="btn-primary flex items-center gap-2"
            >
              <FiEdit3 className="w-4 h-4" />
              Editar Perfil
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleCancelEdit}
                className="btn-secondary flex items-center gap-2"
              >
                <FiX className="w-4 h-4" />
                Cancelar
              </button>
              <button
                onClick={handleSaveProfile}
                className="btn-primary flex items-center gap-2"
              >
                <FiSave className="w-4 h-4" />
                Salvar
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiUser className="w-5 h-5 text-lime-400" />
                Informações Pessoais
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nome Completo</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.name ?? ''}
                      onChange={(e) => setEditedProfile(prev => prev ? ({ ...prev, name: e.target.value }) : prev)}
                      className="input"
                    />
                  ) : (
                    <div className="input bg-gymGray-800/30 border-gymGray-700">
                      {profile.name || 'Não informado'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">E-mail</label>
                  <div className="input bg-gymGray-800/30 border-gymGray-700 opacity-60">
                    {profile.email || 'Não informado'}
                    <span className="text-xs text-gray-500 block mt-1">
                      Para alterar o e-mail, entre em contato com o suporte
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Telefone</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editedProfile.phone ?? ''}
                      onChange={(e) => setEditedProfile(prev => prev ? ({ ...prev, phone: e.target.value }) : prev)}
                      className="input"
                    />
                  ) : (
                    <div className="input bg-gymGray-800/30 border-gymGray-700">
                      {profile.phone || 'Não informado'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Contato de Emergência</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={editedProfile.emergencyContact ?? ''}
                      onChange={(e) => setEditedProfile(prev => prev ? ({ ...prev, emergencyContact: e.target.value }) : prev)}
                      className="input"
                    />
                  ) : (
                    <div className="input bg-gymGray-800/30 border-gymGray-700">
                      {profile.emergencyContact || 'Não informado'}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiAlertCircle className="w-5 h-5 text-lime-400" />
                Situação Financeira
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-sm text-gray-400 mb-1">Status</div>
                  <div className={`text-lg font-semibold ${paymentStatus.color}`}>{paymentStatus.label}</div>
                </div>
                <div className="p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-sm text-gray-400 mb-1">Mensalidade</div>
                  <div className="text-lg font-semibold text-white">{formatCurrency(profile.paymentAmount)}</div>
                </div>
                <div className="p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-sm text-gray-400 mb-1">Próximo Vencimento</div>
                  <div className="text-lg font-semibold text-white">{formatDate(profile.paymentDueDate)}</div>
                </div>
                <div className="p-4 bg-gymGray-800/50 rounded-xl">
                  <div className="text-sm text-gray-400 mb-1">Último Pagamento</div>
                  <div className="text-lg font-semibold text-white">{formatDate(profile.lastPaymentDate)}</div>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiMail className="w-5 h-5 text-lime-400" />
                Observações
              </h3>

              {isEditing ? (
                <textarea
                  value={editedProfile.notes ?? ''}
                  onChange={(e) => setEditedProfile(prev => prev ? ({ ...prev, notes: e.target.value }) : prev)}
                  className="input min-h-[120px]"
                  placeholder="Adicione observações sobre seu perfil"
                />
              ) : (
                <div className="p-4 bg-gymGray-800/50 rounded-xl text-gray-300">
                  {profile.notes || 'Nenhuma observação registrada.'}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-lime-500/20 to-lime-600/20 border-2 border-lime-500/30 rounded-full mx-auto flex items-center justify-center text-3xl font-bold text-lime-400 mb-4">
                {(profile.name || profile.email || 'A').charAt(0).toUpperCase()}
              </div>
              <h3 className="text-xl font-bold text-white mb-1">{profile.name || 'Aluno'}</h3>
              <p className="text-gray-400 mb-4">{profile.email || 'Sem e-mail'}</p>
              <div className="text-sm text-gray-500 flex items-center justify-center gap-2">
                <FiCalendar className="w-4 h-4" />
                Membro desde {formatDate(profile.createdAt)}
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FiLock className="w-5 h-5 text-red-400" />
                Segurança
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Senha atual</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="input"
                    placeholder="Digite sua senha atual"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nova senha</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input"
                    placeholder="Digite a nova senha"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Confirmar nova senha</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input"
                    placeholder="Confirme a nova senha"
                  />
                </div>
                <button
                  onClick={handleUpdatePassword}
                  disabled={updatingPassword}
                  className="w-full btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {updatingPassword ? 'Atualizando...' : 'Alterar senha'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}