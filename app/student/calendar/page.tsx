"use client";
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthProvider';
import DashboardLayout from '@/components/DashboardLayout';
import { 
  FiChevronLeft, 
  FiChevronRight, 
  FiClock, 
  FiUser, 
  FiCalendar,
  FiFilter,
  FiPlus,
  FiGrid,
  FiList
} from 'react-icons/fi';
import toast from 'react-hot-toast';

interface ScheduledWorkout {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  instructor: string;
  type: 'assigned' | 'personal' | 'group';
  completed?: boolean;
}

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  workouts: ScheduledWorkout[];
}

export default function StudentCalendarPage() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [scheduledWorkouts, setScheduledWorkouts] = useState<ScheduledWorkout[]>([]);
  const [calendarDays, setCalendarDays] = useState<CalendarDay[]>([]);
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');

  const generateCalendar = useCallback(() => {
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days: CalendarDay[] = [];
    const currentDateIter = new Date(startDate);

    for (let i = 0; i < 42; i++) {
      const dayWorkouts = scheduledWorkouts.filter(workout => 
        new Date(workout.date).toDateString() === currentDateIter.toDateString()
      );

      days.push({
        date: new Date(currentDateIter),
        isCurrentMonth: currentDateIter.getMonth() === currentDate.getMonth(),
        workouts: dayWorkouts
      });

      currentDateIter.setDate(currentDateIter.getDate() + 1);
    }

    setCalendarDays(days);
  }, [currentDate, scheduledWorkouts]);

  useEffect(() => {
    // Mock data - em produção viria do Firestore
    const mockWorkouts: ScheduledWorkout[] = [
      {
        id: '1',
        title: 'Treino de Peito e Tríceps',
        date: '2025-12-02',
        time: '08:00',
        duration: 60,
        instructor: 'Prof. Carlos Silva',
        type: 'assigned'
      },
      {
        id: '2',
        title: 'Treino de Pernas',
        date: '2025-12-04',
        time: '19:00',
        duration: 75,
        instructor: 'Prof. Carlos Silva',
        type: 'assigned'
      },
      {
        id: '3',
        title: 'Treino de Costas',
        date: '2025-12-06',
        time: '08:00',
        duration: 60,
        instructor: 'Prof. Carlos Silva',
        type: 'assigned'
      },
      {
        id: '4',
        title: 'Treino de Ombros',
        date: '2025-12-09',
        time: '18:00',
        duration: 45,
        instructor: 'Prof. Carlos Silva',
        type: 'assigned'
      },
      {
        id: '5',
        title: 'Treino Livre',
        date: '2025-12-11',
        time: '20:00',
        duration: 90,
        instructor: 'Treino Individual',
        type: 'personal'
      }
    ];

    setScheduledWorkouts(mockWorkouts);
  }, []);

  useEffect(() => {
    generateCalendar();
  }, [generateCalendar]);

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  const getWorkoutTypeColor = (type: string) => {
    switch (type) {
      case 'assigned': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'personal': return 'bg-lime-500/20 text-lime-400 border-lime-500/30';
      case 'group': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <DashboardLayout userRole="student">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white">Minha Agenda</h2>
            <p className="text-gray-400 mt-1">Acompanhe seus treinos programados</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setViewMode(viewMode === 'month' ? 'week' : 'month')}
              className="btn-secondary flex items-center gap-2"
            >
              {viewMode === 'month' ? <FiList className="w-4 h-4" /> : <FiGrid className="w-4 h-4" />}
              {viewMode === 'month' ? 'Semana' : 'Mês'}
            </button>
            
            <button className="btn-primary flex items-center gap-2">
              <FiPlus className="w-4 h-4" />
              Novo Treino
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-500/20 rounded-xl">
                <FiCalendar className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Esta Semana</p>
                <p className="text-2xl font-bold text-white">4</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-lime-500/20 rounded-xl">
                <FiClock className="w-6 h-6 text-lime-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Próximo Treino</p>
                <p className="text-xl font-bold text-white">Hoje 19h</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <FiUser className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Instrutor</p>
                <p className="text-lg font-bold text-white">Prof. Carlos</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-yellow-500/20 rounded-xl">
                <FiFilter className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Concluídos</p>
                <p className="text-2xl font-bold text-white">85%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar */}
        <div className="card">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">
              {months[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gymGray-600 rounded-lg transition-colors"
              >
                <FiChevronLeft className="w-5 h-5 text-gray-400" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Hoje
              </button>
              <button
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gymGray-600 rounded-lg transition-colors"
              >
                <FiChevronRight className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Week Headers */}
            {weekDays.map(day => (
              <div key={day} className="p-3 text-center">
                <span className="text-sm font-semibold text-gray-400">{day}</span>
              </div>
            ))}

            {/* Calendar Days */}
            {calendarDays.map((day, index) => (
              <div
                key={index}
                className={`min-h-[100px] p-2 border border-gymGray-600 rounded-lg ${
                  !day.isCurrentMonth 
                    ? 'bg-gymGray-800/50' 
                    : isToday(day.date)
                      ? 'bg-lime-500/10 border-lime-500/30'
                      : 'bg-gymGray-700/30'
                }`}
              >
                <div className={`text-sm font-semibold mb-1 ${
                  !day.isCurrentMonth 
                    ? 'text-gray-600' 
                    : isToday(day.date)
                      ? 'text-lime-400'
                      : 'text-white'
                }`}>
                  {day.date.getDate()}
                </div>

                {/* Workouts */}
                <div className="space-y-1">
                  {day.workouts.map(workout => (
                    <div
                      key={workout.id}
                      className={`p-1 rounded text-xs border ${getWorkoutTypeColor(workout.type)} cursor-pointer hover:scale-105 transition-transform`}
                      onClick={() => toast.success(`Treino: ${workout.title}`)}
                    >
                      <div className="font-medium truncate">{workout.title}</div>
                      <div className="text-xs opacity-75">{workout.time}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Workouts */}
        <div className="card">
          <h3 className="text-xl font-bold text-white mb-4">Treinos de Hoje</h3>
          
          {scheduledWorkouts.filter(workout => 
            new Date(workout.date).toDateString() === new Date().toDateString()
          ).length > 0 ? (
            <div className="space-y-3">
              {scheduledWorkouts
                .filter(workout => new Date(workout.date).toDateString() === new Date().toDateString())
                .map(workout => (
                  <div key={workout.id} className="flex items-center justify-between p-4 bg-gymGray-700/50 rounded-xl border border-gymGray-600">
                    <div className="flex items-center gap-4">
                      <div className={`w-4 h-4 rounded-full ${
                        workout.type === 'assigned' ? 'bg-blue-400' :
                        workout.type === 'personal' ? 'bg-lime-400' : 'bg-purple-400'
                      }`} />
                      <div>
                        <h4 className="font-semibold text-white">{workout.title}</h4>
                        <p className="text-sm text-gray-400">{workout.instructor}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <FiClock className="w-4 h-4" />
                        {workout.time}
                      </span>
                      <span>{workout.duration}min</span>
                      <button className="btn-primary btn-sm">
                        Iniciar
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gymGray-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCalendar className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-400">Nenhum treino agendado para hoje</p>
              <p className="text-sm text-gray-500 mt-1">Que tal agendar um treino livre?</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}