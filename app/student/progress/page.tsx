"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  FiTrendingUp, 
  FiCalendar, 
  FiTarget, 
  FiActivity, 
  FiAward,
  FiBarChart,
  FiClock,
  FiZap,
  FiHeart
} from 'react-icons/fi';

interface ProgressData {
  week: string;
  workoutsCompleted: number;
  totalWorkouts: number;
  avgDuration: number;
  caloriesBurned: number;
}

interface PersonalRecord {
  exercise: string;
  weight: number;
  reps: number;
  date: string;
}

export default function StudentProgressPage() {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<ProgressData[]>([]);
  const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>([]);
  const [currentStats, setCurrentStats] = useState({
    weeklyGoal: 4,
    completedThisWeek: 3,
    totalWorkouts: 47,
    streak: 5,
    avgDuration: 52,
    totalCalories: 2340
  });

  useEffect(() => {
    // Mock data - em produção viria do backend
    setProgressData([
      { week: 'Sem 1', workoutsCompleted: 3, totalWorkouts: 4, avgDuration: 45, caloriesBurned: 380 },
      { week: 'Sem 2', workoutsCompleted: 4, totalWorkouts: 4, avgDuration: 52, caloriesBurned: 420 },
      { week: 'Sem 3', workoutsCompleted: 2, totalWorkouts: 4, avgDuration: 38, caloriesBurned: 310 },
      { week: 'Sem 4', workoutsCompleted: 4, totalWorkouts: 4, avgDuration: 48, caloriesBurned: 400 },
      { week: 'Sem 5', workoutsCompleted: 3, totalWorkouts: 4, avgDuration: 55, caloriesBurned: 445 },
    ]);

    setPersonalRecords([
      { exercise: 'Supino Reto', weight: 80, reps: 8, date: '2025-11-28' },
      { exercise: 'Agachamento', weight: 120, reps: 10, date: '2025-11-25' },
      { exercise: 'Levantamento Terra', weight: 140, reps: 5, date: '2025-11-20' },
      { exercise: 'Desenvolvimento', weight: 60, reps: 12, date: '2025-11-18' },
    ]);
  }, []);

  const completionRate = (currentStats.completedThisWeek / currentStats.weeklyGoal) * 100;

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Meu Progresso</h2>
            <p className="text-gray-400 mt-1">Acompanhe sua evolução e conquistas</p>
          </div>
          <div className="flex items-center gap-2 bg-gradient-to-r from-lime-500/20 to-lime-600/20 px-4 py-2 rounded-xl border border-lime-500/30">
            <FiZap className="w-5 h-5 text-orange-400" />
            <span className="text-white font-semibold">{currentStats.streak} dias</span>
            <span className="text-gray-400 text-sm">de sequência</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card bg-gradient-to-br from-lime-500/10 to-lime-600/10 border-lime-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-lime-500/20 rounded-xl">
                <FiTarget className="w-6 h-6 text-lime-400" />
              </div>
              <span className="text-2xl font-bold text-white">{currentStats.completedThisWeek}/{currentStats.weeklyGoal}</span>
            </div>
            <h3 className="text-gray-300 font-medium mb-2">Meta Semanal</h3>
            <div className="w-full bg-gymGray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-lime-400 to-lime-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(completionRate, 100)}%` }}
              />
            </div>
            <span className="text-sm text-gray-400 mt-1">{Math.round(completionRate)}% concluído</span>
          </div>

          <div className="card bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-xl">
                <FiActivity className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-2xl font-bold text-white">{currentStats.totalWorkouts}</span>
            </div>
            <h3 className="text-gray-300 font-medium">Total de Treinos</h3>
            <span className="text-sm text-blue-400">Desde o início</span>
          </div>

          <div className="card bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <FiClock className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-2xl font-bold text-white">{currentStats.avgDuration}min</span>
            </div>
            <h3 className="text-gray-300 font-medium">Duração Média</h3>
            <span className="text-sm text-purple-400">Por treino</span>
          </div>

          <div className="card bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <FiZap className="w-6 h-6 text-orange-400" />
              </div>
              <span className="text-2xl font-bold text-white">{currentStats.totalCalories}</span>
            </div>
            <h3 className="text-gray-300 font-medium">Calorias Queimadas</h3>
            <span className="text-sm text-orange-400">Este mês</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Progress Chart */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiBarChart className="w-5 h-5 text-lime-400" />
                Progresso das Últimas Semanas
              </h3>
            </div>
            
            <div className="space-y-4">
              {progressData.map((week, index) => {
                const completion = (week.workoutsCompleted / week.totalWorkouts) * 100;
                return (
                  <div key={week.week} className="p-4 bg-gymGray-800/50 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium">{week.week}</span>
                      <span className="text-sm text-gray-400">
                        {week.workoutsCompleted}/{week.totalWorkouts} treinos
                      </span>
                    </div>
                    <div className="w-full bg-gymGray-700 rounded-full h-2 mb-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          completion === 100 
                            ? 'bg-gradient-to-r from-lime-400 to-lime-500' 
                            : 'bg-gradient-to-r from-yellow-400 to-yellow-500'
                        }`}
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>{Math.round(completion)}% concluído</span>
                      <span>{week.caloriesBurned} cal • {week.avgDuration}min</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personal Records */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiAward className="w-5 h-5 text-yellow-400" />
                Recordes Pessoais
              </h3>
            </div>
            
            <div className="space-y-3">
              {personalRecords.map((record, index) => (
                <div key={index} className="p-3 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/20 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-medium text-sm">{record.exercise}</h4>
                      <p className="text-yellow-400 font-bold">{record.weight}kg × {record.reps}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-gray-400">{record.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full mt-4 p-3 bg-gymGray-800 hover:bg-gymGray-700 border border-gymGray-600 rounded-xl text-white font-medium transition-all duration-300">
              Ver Todos os Recordes
            </button>
          </div>
        </div>

        {/* Achievements */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <FiHeart className="w-5 h-5 text-red-400" />
              Conquistas Recentes
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gradient-to-br from-lime-500/10 to-lime-600/10 border border-lime-500/20 rounded-xl text-center">
              <div className="w-12 h-12 bg-lime-500/20 rounded-full mx-auto mb-3 flex items-center justify-center">
                <FiZap className="w-6 h-6 text-lime-400" />
              </div>
              <h4 className="text-white font-bold mb-1">Sequência de 5 Dias!</h4>
              <p className="text-sm text-gray-400">Manteve consistência na semana</p>
            </div>

            <div className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-xl text-center">
              <div className="w-12 h-12 bg-blue-500/20 rounded-full mx-auto mb-3 flex items-center justify-center">
                <FiTarget className="w-6 h-6 text-blue-400" />
              </div>
              <h4 className="text-white font-bold mb-1">Meta Atingida!</h4>
              <p className="text-sm text-gray-400">Completou 100% da semana passada</p>
            </div>

            <div className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-600/10 border border-purple-500/20 rounded-xl text-center">
              <div className="w-12 h-12 bg-purple-500/20 rounded-full mx-auto mb-3 flex items-center justify-center">
                <FiTrendingUp className="w-6 h-6 text-purple-400" />
              </div>
              <h4 className="text-white font-bold mb-1">Novo Recorde!</h4>
              <p className="text-sm text-gray-400">Supino reto: 80kg × 8 reps</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}