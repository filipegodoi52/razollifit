"use client";
import { ReactNode, useEffect } from 'react';
import { useAuth } from '@/context/AuthProvider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  FaDumbbell, 
  FaUser, 
  FaComments, 
  FaSignOutAlt, 
  FaCalendarAlt, 
  FaChartBar,
  FaUsers
} from 'react-icons/fa';
import { FiClipboard } from 'react-icons/fi';
import toast from 'react-hot-toast';

interface DashboardLayoutProps {
  children: ReactNode;
  userRole?: 'teacher' | 'student';
}

export default function DashboardLayout({ children, userRole }: DashboardLayoutProps) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);
  
  const handleSignOut = async () => {
    try {
      logout();
      toast.success('Logout realizado com sucesso');
      router.push('/');
    } catch {
      toast.error('Erro ao fazer logout');
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gymDark">
        <p className="text-lime-400 text-lg font-semibold">Carregando...</p>
      </div>
    );
  }

  const role = userRole || user.role;

  const teacherNavItems = [
    { href: '/teacher', icon: FaUsers, label: 'Dashboard' },
    { href: '/teacher/students', icon: FaUsers, label: 'Alunos' },
    { href: '/teacher/exercises', icon: FaDumbbell, label: 'Exercícios' },
    { href: '/teacher/workouts', icon: FaDumbbell, label: 'Treinos' },
    { href: '/teacher/templates', icon: FiClipboard, label: 'Templates' },
    { href: '/teacher/assessments', icon: FiClipboard, label: 'Avaliações' },
    { href: '/messages', icon: FaComments, label: 'Mensagens' }
  ];

  const studentNavItems = [
    { href: '/student', icon: FaDumbbell, label: 'Meu Treino' },
    { href: '/messages', icon: FaComments, label: 'Mensagens' },
    { href: '/student/progress', icon: FaChartBar, label: 'Progresso' },
    { href: '/student/assessments', icon: FiClipboard, label: 'Avaliações' },
    { href: '/student/calendar', icon: FaCalendarAlt, label: 'Agenda' },
    { href: '/student/profile', icon: FaUser, label: 'Perfil' }
  ];

  const navItems = role === 'teacher' ? teacherNavItems : studentNavItems;

  return (
    <div className="min-h-screen bg-gymDark flex">
      {/* Sidebar */}
      <div className="w-64 bg-gymGray p-4 flex flex-col">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <Image 
              src="/Diego Razolli Fit.png" 
              alt="Razolli Fit" 
              width={180} 
              height={60}
              className="object-contain"
              priority
            />
          </div>
          <p className="text-gray-300 text-sm font-medium">
            {role === 'teacher' ? 'Professor' : 'Aluno'}
          </p>
          <p className="text-gray-400 text-xs truncate">{user?.email}</p>
        </div>

        <nav className="flex-1">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-700 transition text-gray-300 hover:text-white"
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 p-3 rounded-lg hover:bg-red-600 transition text-gray-300 hover:text-white mt-4"
        >
          <FaSignOutAlt className="w-5 h-5" />
          Sair
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-auto">
        {children}
      </div>
    </div>
  );
}