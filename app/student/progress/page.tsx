"use client";
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { fetchWorkoutHistoryByStudent } from '@/lib/progress';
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
  date: string;
}

interface WorkoutHistoryRecord {
  id: string;
  workoutId: string;
  workoutTitle: string;
  date: string;
  durationMs: number;
  weightsSnapshot: Array<{ id: string; name: string; weight: string }>;
}

export default function StudentProgressPage() {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<ProgressData[]>([]);
  const [personalRecords, setPersonalRecords] = useState<PersonalRecord[]>([]);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutHistoryRecord[]>([]);
  const [currentStats, setCurrentStats] = useState({
    completedThisWeek: 0,
    totalWorkouts: 0,
    streak: 0,
    avgDuration: 0,
    lastWorkoutDate: null as string | null
  });

  useEffect(() => {
    if (!user?.uid) return;

    const loadHistory = async () => {
      try {
        const data = await fetchWorkoutHistoryByStudent(user.uid);
        const history: WorkoutHistoryRecord[] = (data ?? []).map((row: any) => ({
          id: row.id,
          workoutId: row.workout_id,
          workoutTitle: row.workout_title,
          date: row.completed_at,
          durationMs: row.duration_ms,
          weightsSnapshot: row.weights_snapshot || []
        }));

        setWorkoutHistory(history);

        const totalWorkouts = history.length;
        const avgDuration = totalWorkouts > 0
          ? Math.round(history.reduce((acc, h) => acc + h.durationMs, 0) / totalWorkouts / 60000)
          : 0;

        const last7Days = history.filter(h => Date.now() - new Date(h.date).getTime() <= 7 * 24 * 60 * 60 * 1000);
        const streak = calculateStreak(history);

        setCurrentStats({
          completedThisWeek: last7Days.length,
          totalWorkouts,
          avgDuration,
          streak,
          lastWorkoutDate: history[0]?.date ?? null
        });

        setProgressData(buildWeeklyProgress(history));
        setPersonalRecords(buildPersonalRecords(history));
      } catch (error) {
        console.error('Erro ao carregar progresso:', error);
      }
    };

    void loadHistory();
  }, [user?.uid]);

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  };

  const formatDate = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleDateString('pt-BR');
  };

  const maxWeeklyWorkouts = progressData.reduce((max, week) => Math.max(max, week.workoutsCompleted), 0) || 1;
  const achievements = buildAchievements(currentStats);

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-white">Meu Progresso</h2>
            <p className="text-gray-400 mt-1">Acompanhe sua evolução e conquistas</p>
          </div>
          {currentStats.streak > 0 && (
            <div className="flex items-center gap-2 bg-gradient-to-r from-lime-500/20 to-lime-600/20 px-4 py-2 rounded-xl border border-lime-500/30">
              <FiZap className="w-5 h-5 text-orange-400" />
              <span className="text-white font-semibold">{currentStats.streak} dias</span>
              <span className="text-gray-400 text-sm">de sequência</span>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card bg-gradient-to-br from-lime-500/10 to-lime-600/10 border-lime-500/20">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-lime-500/20 rounded-xl">
                <FiTarget className="w-6 h-6 text-lime-400" />
              </div>
              <span className="text-2xl font-bold text-white">{currentStats.completedThisWeek}</span>
            </div>
            <h3 className="text-gray-300 font-medium">Treinos na Semana</h3>
            <span className="text-sm text-gray-400">Últimos 7 dias</span>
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
              <span className="text-2xl font-bold text-white">
                {currentStats.lastWorkoutDate ? formatDate(currentStats.lastWorkoutDate) : '—'}
              </span>
            </div>
            <h3 className="text-gray-300 font-medium">Último Treino</h3>
            <span className="text-sm text-orange-400">Data mais recente</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Histórico de Treinos */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiCalendar className="w-5 h-5 text-lime-400" />
                Histórico de Treinos
              </h3>
            </div>

            {workoutHistory.length === 0 ? (
              <div className="text-gray-400">Nenhum treino registrado ainda.</div>
            ) : (
              <div className="space-y-4">
                {workoutHistory.map(record => (
                  <div key={record.id} className="p-4 bg-gymGray-800/50 rounded-xl border border-gymGray-700">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="text-white font-semibold">{record.workoutTitle}</h4>
                        <div className="text-gray-400 text-sm">{formatDate(record.date)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-400">Tempo total</div>
                        <div className="text-lime-400 font-bold text-lg">{formatDuration(record.durationMs)}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {record.weightsSnapshot.map(item => (
                        <div key={item.id} className="text-sm text-gray-300 flex items-center justify-between bg-gymGray-900/60 rounded-lg px-3 py-2">
                          <span>{item.name}</span>
                          <span className="text-lime-400 font-semibold">{item.weight || '—'}</span>
                        </div>
                      ))}
                    </div>
                    <div className="text-xs text-gray-500 mt-2">Cargas registradas neste treino (fixas para comparação)</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress Chart */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiBarChart className="w-5 h-5 text-lime-400" />
                Progresso das Últimas Semanas
              </h3>
            </div>

            {progressData.length === 0 ? (
              <div className="text-gray-400">Sem dados suficientes para o gráfico.</div>
            ) : (
              <div className="space-y-4">
                {progressData.map((week) => {
                  const completion = (week.workoutsCompleted / maxWeeklyWorkouts) * 100;
                  return (
                    <div key={week.week} className="p-4 bg-gymGray-800/50 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">{week.week}</span>
                        <span className="text-sm text-gray-400">
                          {week.workoutsCompleted} treino{week.workoutsCompleted !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="w-full bg-gymGray-700 rounded-full h-2 mb-2">
                        <div 
                          className="h-2 rounded-full transition-all duration-500 bg-gradient-to-r from-lime-400 to-lime-500"
                          style={{ width: `${completion}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>{Math.round(completion)}% do máximo recente</span>
                        <span>{week.avgDuration}min • média</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Personal Records */}
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FiAward className="w-5 h-5 text-yellow-400" />
                Recordes Pessoais
              </h3>
            </div>
            
            {personalRecords.length === 0 ? (
              <div className="text-gray-400">Sem recordes registrados ainda.</div>
            ) : (
              <div className="space-y-3">
                {personalRecords.map((record, index) => (
                  <div key={index} className="p-3 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border border-yellow-500/20 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-white font-medium text-sm">{record.exercise}</h4>
                        <p className="text-yellow-400 font-bold">{record.weight}kg</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-gray-400">{formatDate(record.date)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
          
          {achievements.length === 0 ? (
            <div className="text-gray-400">Sem conquistas recentes.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achievements.map((achievement) => (
                <div key={achievement.title} className="p-4 bg-gradient-to-br from-lime-500/10 to-lime-600/10 border border-lime-500/20 rounded-xl text-center">
                  <div className="w-12 h-12 bg-lime-500/20 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <achievement.icon className="w-6 h-6 text-lime-400" />
                  </div>
                  <h4 className="text-white font-bold mb-1">{achievement.title}</h4>
                  <p className="text-sm text-gray-400">{achievement.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

const buildWeeklyProgress = (history: WorkoutHistoryRecord[]): ProgressData[] => {
  if (history.length === 0) return [];

  const weekMap = new Map<string, { count: number; totalDuration: number }>();

  history.forEach((record) => {
    const weekStart = getWeekStart(record.date);
    const bucket = weekMap.get(weekStart) ?? { count: 0, totalDuration: 0 };
    bucket.count += 1;
    bucket.totalDuration += record.durationMs;
    weekMap.set(weekStart, bucket);
  });

  return Array.from(weekMap.entries())
    .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
    .slice(0, 8)
    .map(([weekStart, data]) => ({
      week: new Date(weekStart).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
      workoutsCompleted: data.count,
      totalWorkouts: data.count,
      avgDuration: Math.round(data.totalDuration / data.count / 60000),
      caloriesBurned: 0
    }));
};

const buildPersonalRecords = (history: WorkoutHistoryRecord[]): PersonalRecord[] => {
  const recordMap = new Map<string, PersonalRecord>();

  history.forEach((record) => {
    record.weightsSnapshot.forEach((item) => {
      const weightValue = parseWeight(item.weight);
      if (weightValue === null) return;

      const existing = recordMap.get(item.name);
      if (!existing || weightValue > existing.weight) {
        recordMap.set(item.name, {
          exercise: item.name,
          weight: weightValue,
          date: record.date
        });
      }
    });
  });

  return Array.from(recordMap.values())
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 5);
};

const parseWeight = (value: string) => {
  const normalized = value.replace(',', '.').replace(/[^0-9.-]/g, '');
  if (!normalized) return null;
  const parsed = Number.parseFloat(normalized);
  return Number.isNaN(parsed) ? null : parsed;
};

const getWeekStart = (isoDate: string) => {
  const date = new Date(isoDate);
  const day = date.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  const start = new Date(date);
  start.setDate(date.getDate() + diff);
  start.setHours(0, 0, 0, 0);
  return start.toISOString();
};

const calculateStreak = (history: WorkoutHistoryRecord[]) => {
  if (history.length === 0) return 0;

  const uniqueDates = Array.from(new Set(history.map((record) => {
    const date = new Date(record.date);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  }))).sort((a, b) => b - a);

  let streak = 0;
  let current = new Date();
  current.setHours(0, 0, 0, 0);

  for (let i = 0; i < uniqueDates.length; i += 1) {
    if (uniqueDates[i] === current.getTime()) {
      streak += 1;
      current.setDate(current.getDate() - 1);
    } else if (uniqueDates[i] < current.getTime()) {
      break;
    }
  }

  return streak;
};

const buildAchievements = (stats: {
  completedThisWeek: number;
  totalWorkouts: number;
  streak: number;
}) => {
  const list: Array<{ title: string; description: string; icon: typeof FiZap }> = [];

  if (stats.streak >= 3) {
    list.push({
      title: `Sequência de ${stats.streak} dias`,
      description: 'Treinando com consistência',
      icon: FiZap
    });
  }

  if (stats.completedThisWeek >= 1) {
    list.push({
      title: `${stats.completedThisWeek} treino${stats.completedThisWeek !== 1 ? 's' : ''} na semana`,
      description: 'Mantendo o ritmo nos últimos dias',
      icon: FiTarget
    });
  }

  if (stats.totalWorkouts >= 5) {
    list.push({
      title: `${stats.totalWorkouts} treinos concluídos`,
      description: 'Evolução registrada no histórico',
      icon: FiTrendingUp
    });
  }

  return list.slice(0, 3);
};