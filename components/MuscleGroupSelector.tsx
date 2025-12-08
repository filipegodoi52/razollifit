'use client';
import { useState } from 'react';
import { FiCheck } from 'react-icons/fi';

export interface MuscleGroup {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export const muscleGroups: MuscleGroup[] = [
  {
    id: 'peito',
    name: 'Peito',
    icon: '💪',
    color: 'from-red-500 to-red-600',
    description: 'Peitoral maior e menor'
  },
  {
    id: 'costas',
    name: 'Costas',
    icon: '🏋️',
    color: 'from-blue-500 to-blue-600',
    description: 'Latíssimo, trapézio, romboides'
  },
  {
    id: 'ombros',
    name: 'Ombros',
    icon: '🤸',
    color: 'from-orange-500 to-orange-600',
    description: 'Deltoides anterior, medial, posterior'
  },
  {
    id: 'biceps',
    name: 'Bíceps',
    icon: '💪',
    color: 'from-purple-500 to-purple-600',
    description: 'Bíceps braquial e braquial'
  },
  {
    id: 'triceps',
    name: 'Tríceps',
    icon: '🔥',
    color: 'from-pink-500 to-pink-600',
    description: 'Tríceps braquial'
  },
  {
    id: 'quadriceps',
    name: 'Quadríceps',
    icon: '🦵',
    color: 'from-green-500 to-green-600',
    description: 'Reto femoral, vasto medial, lateral'
  },
  {
    id: 'posterior',
    name: 'Posterior',
    icon: '🍑',
    color: 'from-yellow-500 to-yellow-600',
    description: 'Isquiotibiais e glúteos'
  },
  {
    id: 'panturrilha',
    name: 'Panturrilha',
    icon: '🦶',
    color: 'from-indigo-500 to-indigo-600',
    description: 'Gastrocnêmio e sóleo'
  },
  {
    id: 'abdomen',
    name: 'Abdômen',
    icon: '🔥',
    color: 'from-lime-500 to-lime-600',
    description: 'Reto abdominal e oblíquos'
  }
];

interface MuscleGroupSelectorProps {
  selectedGroups: string[];
  onGroupToggle: (groupId: string) => void;
  title?: string;
  description?: string;
}

export default function MuscleGroupSelector({ 
  selectedGroups, 
  onGroupToggle,
  title = "Selecione os Grupos Musculares",
  description = "Escolha os músculos que serão trabalhados neste treino"
}: MuscleGroupSelectorProps) {
  const [hoveredGroup, setHoveredGroup] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400">{description}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {muscleGroups.map((group) => {
          const isSelected = selectedGroups.includes(group.id);
          const isHovered = hoveredGroup === group.id;

          return (
            <div
              key={group.id}
              onClick={() => onGroupToggle(group.id)}
              onMouseEnter={() => setHoveredGroup(group.id)}
              onMouseLeave={() => setHoveredGroup(null)}
              className={`
                relative cursor-pointer rounded-2xl p-6 border transition-all duration-300
                ${isSelected 
                  ? 'border-lime-500 bg-gradient-to-br from-lime-500/10 to-lime-600/10 shadow-lg shadow-lime-500/20' 
                  : 'border-gymGray-600/30 bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90'
                }
                hover:scale-105 hover:shadow-xl backdrop-blur-lg
                ${isHovered ? 'shadow-xl' : ''}
              `}
            >
              {/* Selection indicator */}
              {isSelected && (
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-lime-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                  <FiCheck className="w-4 h-4 text-black font-bold" />
                </div>
              )}

              {/* Muscle group header */}
              <div className={`w-16 h-16 bg-gradient-to-r ${group.color} rounded-2xl flex items-center justify-center mb-4 mx-auto shadow-lg transition-all duration-300 ${isHovered ? 'scale-110' : ''}`}>
                <span className="text-2xl">{group.icon}</span>
              </div>

              {/* Content */}
              <div className="text-center">
                <h4 className={`text-lg font-bold mb-2 transition-colors duration-300 ${
                  isSelected ? 'text-lime-400' : 'text-white'
                }`}>
                  {group.name}
                </h4>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {group.description}
                </p>
              </div>

              {/* Hover effect overlay */}
              {isHovered && !isSelected && (
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/10 rounded-2xl pointer-events-none" />
              )}
            </div>
          );
        })}
      </div>

      {/* Selected summary */}
      {selectedGroups.length > 0 && (
        <div className="bg-gradient-to-br from-gymGray-800/90 to-gymGray-700/90 backdrop-blur-lg rounded-2xl p-6 border border-gymGray-600/30">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-lime-500 rounded-full flex items-center justify-center">
              <FiCheck className="w-4 h-4 text-black font-bold" />
            </div>
            <h4 className="text-white font-bold text-lg">
              {selectedGroups.length} grupo{selectedGroups.length > 1 ? 's' : ''} selecionado{selectedGroups.length > 1 ? 's' : ''}
            </h4>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {selectedGroups.map((groupId) => {
              const group = muscleGroups.find(g => g.id === groupId);
              if (!group) return null;
              
              return (
                <div
                  key={groupId}
                  className="inline-flex items-center gap-2 bg-lime-500/10 border border-lime-500/20 rounded-full px-3 py-1.5"
                >
                  <span className="text-sm">{group.icon}</span>
                  <span className="text-lime-400 font-medium text-sm">{group.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}