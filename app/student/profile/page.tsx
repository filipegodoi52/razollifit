"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  FiUser, 
  FiMail, 
  FiPhone, 
  FiMapPin, 
  FiCalendar, 
  FiEdit3,
  FiCamera,
  FiSave,
  FiX,
  FiSettings,
  FiBell,
  FiLock,
  FiTarget,
  FiActivity,
  FiAward
} from 'react-icons/fi';

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  address: string;
  goals: string[];
  preferences: {
    notifications: boolean;
    publicProfile: boolean;
    shareProgress: boolean;
  };
  stats: {
    totalWorkouts: number;
    currentStreak: number;
    favoriteExercise: string;
    joinDate: string;
  };
}

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    name: user?.displayName || 'Usuário Demo',
    email: user?.email || 'usuario@demo.com',
    phone: '+55 11 99999-9999',
    birthDate: '1995-06-15',
    address: 'São Paulo, SP',
    goals: ['Ganho de massa muscular', 'Melhoria da resistência', 'Perda de gordura'],
    preferences: {
      notifications: true,
      publicProfile: false,
      shareProgress: true
    },
    stats: {
      totalWorkouts: 47,
      currentStreak: 5,
      favoriteExercise: 'Supino Reto',
      joinDate: '2025-01-15'
    }
  });
  const [editedProfile, setEditedProfile] = useState(profile);

  useEffect(() => {
    // Sincronizar com dados do usuário autenticado
    setProfile(prev => ({
      ...prev,
      name: user?.displayName || prev.name,
      email: user?.email || prev.email
    }));
    setEditedProfile(prev => ({
      ...prev,
      name: user?.displayName || prev.name,
      email: user?.email || prev.email
    }));
  }, [user]);

  const handleSaveProfile = () => {
    setProfile(editedProfile);
    setIsEditing(false);
    // TODO: Salvar no backend
  };

  const handleCancelEdit = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const formatJoinDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Meu Perfil</h2>
            <p className="text-gray-400 mt-1">Gerencie suas informações pessoais e configurações</p>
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
          {/* Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info Card */}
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
                      value={editedProfile.name}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, name: e.target.value }))}
                      className="input"
                    />
                  ) : (
                    <div className="input bg-gymGray-800/30 border-gymGray-700">
                      {profile.name}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">E-mail</label>
                  <div className="input bg-gymGray-800/30 border-gymGray-700 opacity-60">
                    {profile.email}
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
                      value={editedProfile.phone}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, phone: e.target.value }))}
                      className="input"
                    />
                  ) : (
                    <div className="input bg-gymGray-800/30 border-gymGray-700">
                      {profile.phone}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Data de Nascimento</label>
                  {isEditing ? (
                    <input
                      type="date"
                      value={editedProfile.birthDate}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, birthDate: e.target.value }))}
                      className="input"
                    />
                  ) : (
                    <div className="input bg-gymGray-800/30 border-gymGray-700">
                      {new Date(profile.birthDate).toLocaleDateString('pt-BR')} 
                      <span className="text-gray-400 ml-2">({calculateAge(profile.birthDate)} anos)</span>
                    </div>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">Endereço</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedProfile.address}
                      onChange={(e) => setEditedProfile(prev => ({ ...prev, address: e.target.value }))}
                      className="input"
                    />
                  ) : (
                    <div className="input bg-gymGray-800/30 border-gymGray-700">
                      {profile.address}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Goals Card */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiTarget className="w-5 h-5 text-lime-400" />
                Meus Objetivos
              </h3>
              
              <div className="space-y-3">
                {profile.goals.map((goal, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 bg-gymGray-800/50 rounded-xl">
                    <div className="w-2 h-2 bg-lime-400 rounded-full" />
                    <span className="text-white">{goal}</span>
                  </div>
                ))}
                {isEditing && (
                  <button className="w-full p-3 border-2 border-dashed border-gymGray-600 rounded-xl text-gray-400 hover:border-lime-500 hover:text-lime-400 transition-all duration-300">
                    + Adicionar Objetivo
                  </button>
                )}
              </div>
            </div>

            {/* Preferences Card */}
            <div className="card">
              <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <FiSettings className="w-5 h-5 text-lime-400" />
                Configurações
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FiBell className="w-5 h-5 text-gray-400" />
                    <div>
                      <span className="text-white font-medium">Notificações</span>
                      <p className="text-sm text-gray-400">Receber alertas sobre treinos e conquistas</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEditing ? editedProfile.preferences.notifications : profile.preferences.notifications}
                      onChange={(e) => isEditing && setEditedProfile(prev => ({
                        ...prev,
                        preferences: { ...prev.preferences, notifications: e.target.checked }
                      }))}
                      className="sr-only peer"
                      disabled={!isEditing}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-lime-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FiUser className="w-5 h-5 text-gray-400" />
                    <div>
                      <span className="text-white font-medium">Perfil Público</span>
                      <p className="text-sm text-gray-400">Permitir que outros usuários vejam seu perfil</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEditing ? editedProfile.preferences.publicProfile : profile.preferences.publicProfile}
                      onChange={(e) => isEditing && setEditedProfile(prev => ({
                        ...prev,
                        preferences: { ...prev.preferences, publicProfile: e.target.checked }
                      }))}
                      className="sr-only peer"
                      disabled={!isEditing}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-lime-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FiActivity className="w-5 h-5 text-gray-400" />
                    <div>
                      <span className="text-white font-medium">Compartilhar Progresso</span>
                      <p className="text-sm text-gray-400">Permitir que instrutores vejam seu progresso</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEditing ? editedProfile.preferences.shareProgress : profile.preferences.shareProgress}
                      onChange={(e) => isEditing && setEditedProfile(prev => ({
                        ...prev,
                        preferences: { ...prev.preferences, shareProgress: e.target.checked }
                      }))}
                      className="sr-only peer"
                      disabled={!isEditing}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-lime-500"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Picture */}
            <div className="card text-center">
              <div className="relative inline-block mb-4">
                <div className="w-24 h-24 bg-gradient-to-br from-lime-500/20 to-lime-600/20 border-2 border-lime-500/30 rounded-full mx-auto flex items-center justify-center text-3xl font-bold text-lime-400">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                {isEditing && (
                  <button className="absolute -bottom-1 -right-1 p-2 bg-lime-500 text-black rounded-full hover:bg-lime-400 transition-colors">
                    <FiCamera className="w-4 h-4" />
                  </button>
                )}
              </div>
              <h3 className="text-xl font-bold text-white mb-1">{profile.name}</h3>
              <p className="text-gray-400 mb-4">{profile.email}</p>
              <div className="text-sm text-gray-500">
                Membro desde {formatJoinDate(profile.stats.joinDate)}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="card">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FiAward className="w-5 h-5 text-yellow-400" />
                Estatísticas
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Treinos Totais</span>
                  <span className="text-lime-400 font-bold">{profile.stats.totalWorkouts}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Sequência Atual</span>
                  <span className="text-orange-400 font-bold">{profile.stats.currentStreak} dias</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-300">Exercício Favorito</span>
                  <span className="text-purple-400 font-bold text-sm">{profile.stats.favoriteExercise}</span>
                </div>
              </div>
            </div>

            {/* Security */}
            <div className="card">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <FiLock className="w-5 h-5 text-red-400" />
                Segurança
              </h3>
              
              <div className="space-y-3">
                <button className="w-full p-3 bg-gymGray-800 hover:bg-gymGray-700 rounded-xl text-white text-left transition-colors">
                  Alterar Senha
                </button>
                <button className="w-full p-3 bg-gymGray-800 hover:bg-gymGray-700 rounded-xl text-white text-left transition-colors">
                  Autenticação em Duas Etapas
                </button>
                <button className="w-full p-3 bg-red-900/20 hover:bg-red-900/30 border border-red-500/30 rounded-xl text-red-400 text-left transition-colors">
                  Desativar Conta
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}