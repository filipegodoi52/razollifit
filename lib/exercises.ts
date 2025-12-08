export interface Exercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: 'peso_livre' | 'maquina' | 'cabo' | 'peso_corporal' | 'elastico';
  difficulty: 'iniciante' | 'intermediario' | 'avancado';
  description: string;
  instructions: string[];
  tips: string[];
  commonMistakes: string[];
  videoUrl?: string;
  imageUrl?: string;
  variations: string[];
}

export const exercises: Exercise[] = [
  // PEITO
  {
    id: 'supino_reto',
    name: 'Supino Reto com Barra',
    muscleGroup: 'peito',
    equipment: 'peso_livre',
    difficulty: 'intermediario',
    description: 'Exercício fundamental para desenvolvimento do peitoral maior',
    instructions: [
      'Deite no banco com os pés firmes no chão',
      'Segure a barra com pegada um pouco mais larga que os ombros',
      'Desça a barra controladamente até o peito',
      'Empurre a barra de volta à posição inicial'
    ],
    tips: [
      'Mantenha as escápulas retraídas',
      'Não deixe a barra quicar no peito',
      'Controle a respiração (inspire na descida)'
    ],
    commonMistakes: [
      'Arquear demais as costas',
      'Descida muito rápida',
      'Não tocar o peito'
    ],
    variations: ['Supino inclinado', 'Supino declinado', 'Supino com halteres']
  },
  {
    id: 'flexao_solo',
    name: 'Flexão de Braços',
    muscleGroup: 'peito',
    equipment: 'peso_corporal',
    difficulty: 'iniciante',
    description: 'Exercício clássico usando o peso corporal para trabalhar peito, ombros e tríceps',
    instructions: [
      'Posicione as mãos no solo, um pouco mais largas que os ombros',
      'Mantenha o corpo reto da cabeça aos pés',
      'Desça o peito até quase tocar o solo',
      'Empurre de volta à posição inicial'
    ],
    tips: [
      'Mantenha o core contraído',
      'Não deixe o quadril cair',
      'Movimento controlado'
    ],
    commonMistakes: [
      'Quadril muito alto ou baixo',
      'Movimento parcial',
      'Mãos muito próximas'
    ],
    variations: ['Flexão inclinada', 'Flexão com diamante', 'Flexão archer']
  },
  {
    id: 'crucifixo_halter',
    name: 'Crucifixo com Halteres',
    muscleGroup: 'peito',
    equipment: 'peso_livre',
    difficulty: 'intermediario',
    description: 'Exercício de isolamento para o peitoral com grande amplitude de movimento',
    instructions: [
      'Deite no banco com um halter em cada mão',
      'Mantenha os braços ligeiramente flexionados',
      'Abra os braços até sentir o alongamento do peitoral',
      'Retorne controladamente à posição inicial'
    ],
    tips: [
      'Não estenda completamente os cotovelos',
      'Movimento em arco',
      'Concentre-se na contração do peitoral'
    ],
    commonMistakes: [
      'Descer demais os halteres',
      'Movimentação dos cotovelos',
      'Usar peso excessivo'
    ],
    variations: ['Crucifixo inclinado', 'Crucifixo no cabo', 'Peck deck']
  },

  // COSTAS
  {
    id: 'barra_fixa',
    name: 'Barra Fixa',
    muscleGroup: 'costas',
    equipment: 'peso_corporal',
    difficulty: 'intermediario',
    description: 'Exercício composto excelente para desenvolvimento do latíssimo do dorso',
    instructions: [
      'Segure a barra com pegada pronada, um pouco mais larga que os ombros',
      'Pendure com os braços estendidos',
      'Puxe o corpo até o queixo passar da barra',
      'Desça controladamente à posição inicial'
    ],
    tips: [
      'Inicie o movimento com as costas',
      'Não balance o corpo',
      'Mantenha o core contraído'
    ],
    commonMistakes: [
      'Usar impulso para subir',
      'Movimento parcial',
      'Pegada muito larga'
    ],
    variations: ['Barra fixa pegada supinada', 'Barra fixa neutra', 'Barra fixa com peso']
  },
  {
    id: 'remada_curvada',
    name: 'Remada Curvada com Barra',
    muscleGroup: 'costas',
    equipment: 'peso_livre',
    difficulty: 'intermediario',
    description: 'Exercício composto para desenvolvimento da musculatura das costas',
    instructions: [
      'Fique em pé com a barra nas mãos',
      'Incline o tronco para frente mantendo as costas retas',
      'Puxe a barra em direção ao abdômen',
      'Retorne controladamente à posição inicial'
    ],
    tips: [
      'Mantenha os joelhos ligeiramente flexionados',
      'Aperte as escápulas no final do movimento',
      'Core sempre contraído'
    ],
    commonMistakes: [
      'Arquear as costas',
      'Usar muito impulso',
      'Não retrair as escápulas'
    ],
    variations: ['Remada com halteres', 'Remada T-bar', 'Remada unilateral']
  },

  // OMBROS
  {
    id: 'desenvolvimento_militar',
    name: 'Desenvolvimento Militar',
    muscleGroup: 'ombros',
    equipment: 'peso_livre',
    difficulty: 'intermediario',
    description: 'Exercício fundamental para desenvolvimento dos deltoides',
    instructions: [
      'Fique em pé com a barra na altura dos ombros',
      'Mantenha o core contraído e postura ereta',
      'Empurre a barra verticalmente acima da cabeça',
      'Retorne controladamente à posição inicial'
    ],
    tips: [
      'Não arquee as costas',
      'Mantenha os cotovelos à frente',
      'Respiração coordenada'
    ],
    commonMistakes: [
      'Compensação com as costas',
      'Movimento atrás da cabeça',
      'Descida muito rápida'
    ],
    variations: ['Desenvolvimento com halteres', 'Desenvolvimento sentado', 'Arnold press']
  },
  {
    id: 'elevacao_lateral',
    name: 'Elevação Lateral',
    muscleGroup: 'ombros',
    equipment: 'peso_livre',
    difficulty: 'iniciante',
    description: 'Exercício de isolamento para o deltoide medial',
    instructions: [
      'Fique em pé com um halter em cada mão',
      'Mantenha os braços ligeiramente flexionados',
      'Eleve os halteres lateralmente até a altura dos ombros',
      'Desça controladamente'
    ],
    tips: [
      'Não balance os halteres',
      'Cotovelos ligeiramente à frente',
      'Movimento controlado'
    ],
    commonMistakes: [
      'Elevar acima dos ombros',
      'Usar impulso',
      'Inclinar o tronco'
    ],
    variations: ['Elevação frontal', 'Elevação posterior', 'Elevação em cabo']
  },

  // BÍCEPS
  {
    id: 'rosca_direta_barra',
    name: 'Rosca Direta com Barra',
    muscleGroup: 'biceps',
    equipment: 'peso_livre',
    difficulty: 'iniciante',
    description: 'Exercício clássico para desenvolvimento dos bíceps',
    instructions: [
      'Fique em pé com a barra nas mãos, pegada supinada',
      'Mantenha os cotovelos fixos ao lado do corpo',
      'Flexione os braços levando a barra em direção aos ombros',
      'Retorne controladamente à posição inicial'
    ],
    tips: [
      'Não balance o corpo',
      'Mantenha os pulsos retos',
      'Controle total do movimento'
    ],
    commonMistakes: [
      'Usar impulso do corpo',
      'Movimentar os cotovelos',
      'Movimento parcial'
    ],
    variations: ['Rosca com halteres', 'Rosca martelo', 'Rosca concentrada']
  },

  // TRÍCEPS
  {
    id: 'triceps_testa',
    name: 'Tríceps Testa',
    muscleGroup: 'triceps',
    equipment: 'peso_livre',
    difficulty: 'intermediario',
    description: 'Exercício de isolamento para o tríceps braquial',
    instructions: [
      'Deite no banco com a barra acima do peito',
      'Mantenha os cotovelos fixos',
      'Flexione apenas os antebraços descendo a barra em direção à testa',
      'Estenda os braços retornando à posição inicial'
    ],
    tips: [
      'Cotovelos sempre fixos',
      'Movimento apenas dos antebraços',
      'Controle na descida'
    ],
    commonMistakes: [
      'Movimentar os cotovelos',
      'Descer muito rápido',
      'Usar peso excessivo'
    ],
    variations: ['Tríceps francês', 'Tríceps no cabo', 'Mergulho no paralelo']
  },

  // QUADRÍCEPS
  {
    id: 'agachamento_livre',
    name: 'Agachamento Livre',
    muscleGroup: 'quadriceps',
    equipment: 'peso_livre',
    difficulty: 'intermediario',
    description: 'Exercício fundamental para desenvolvimento dos membros inferiores',
    instructions: [
      'Posicione a barra sobre os trapézios',
      'Afaste os pés na largura dos ombros',
      'Desça flexionando quadril e joelhos até 90 graus',
      'Retorne à posição inicial'
    ],
    tips: [
      'Mantenha o peito alto',
      'Joelhos alinhados com os pés',
      'Core sempre contraído'
    ],
    commonMistakes: [
      'Joelhos para dentro',
      'Inclinar muito para frente',
      'Agachamento parcial'
    ],
    variations: ['Agachamento frontal', 'Agachamento búlgaro', 'Agachamento sumo']
  },

  // POSTERIOR DE COXA
  {
    id: 'levantamento_terra',
    name: 'Levantamento Terra',
    muscleGroup: 'posterior',
    equipment: 'peso_livre',
    difficulty: 'avancado',
    description: 'Exercício composto fundamental para posterior de coxa e glúteos',
    instructions: [
      'Posicione-se com a barra próxima às canelas',
      'Flexione quadris e joelhos para segurar a barra',
      'Mantenha as costas retas e eleve a barra',
      'Estenda completamente quadris e joelhos'
    ],
    tips: [
      'Manter a barra próxima ao corpo',
      'Ombros sobre a barra no início',
      'Core contraído durante todo movimento'
    ],
    commonMistakes: [
      'Arredondar as costas',
      'Barra longe do corpo',
      'Não estender completamente'
    ],
    variations: ['Terra stiff', 'Terra sumo', 'Terra romeno']
  },

  // PANTURRILHA
  {
    id: 'panturrilha_em_pe',
    name: 'Panturrilha em Pé',
    muscleGroup: 'panturrilha',
    equipment: 'peso_livre',
    difficulty: 'iniciante',
    description: 'Exercício específico para desenvolvimento da panturrilha',
    instructions: [
      'Fique em pé com os pés paralelos',
      'Apoie apenas a parte anterior dos pés',
      'Eleve o corpo subindo na ponta dos pés',
      'Desça controladamente'
    ],
    tips: [
      'Amplitude completa de movimento',
      'Pausa no topo',
      'Descida controlada'
    ],
    commonMistakes: [
      'Movimento muito rápido',
      'Amplitude parcial',
      'Não pausar no topo'
    ],
    variations: ['Panturrilha sentado', 'Panturrilha unilateral', 'Panturrilha no leg']
  },

  // ABDÔMEN
  {
    id: 'abdominal_tradicional',
    name: 'Abdominal Tradicional',
    muscleGroup: 'abdomen',
    equipment: 'peso_corporal',
    difficulty: 'iniciante',
    description: 'Exercício básico para fortalecimento do reto abdominal',
    instructions: [
      'Deite com joelhos flexionados e pés no chão',
      'Coloque as mãos atrás da cabeça',
      'Flexione o tronco contraindo o abdômen',
      'Retorne controladamente'
    ],
    tips: [
      'Não puxe o pescoço',
      'Movimento só até meio do caminho',
      'Expire na subida'
    ],
    commonMistakes: [
      'Puxar o pescoço com as mãos',
      'Subir muito alto',
      'Movimento muito rápido'
    ],
    variations: ['Abdominal bicicleta', 'Prancha', 'Elevação de pernas']
  }
];

// Função para buscar exercícios por grupo muscular
export function getExercisesByMuscleGroup(muscleGroup: string): Exercise[] {
  return exercises.filter(exercise => exercise.muscleGroup === muscleGroup);
}

// Função para buscar exercícios por múltiplos grupos
export function getExercisesByMuscleGroups(muscleGroups: string[]): Exercise[] {
  return exercises.filter(exercise => muscleGroups.includes(exercise.muscleGroup));
}

// Função para buscar exercício por ID
export function getExerciseById(id: string): Exercise | undefined {
  return exercises.find(exercise => exercise.id === id);
}

// Função para filtrar por equipamento
export function getExercisesByEquipment(equipment: Exercise['equipment']): Exercise[] {
  return exercises.filter(exercise => exercise.equipment === equipment);
}

// Função para filtrar por dificuldade
export function getExercisesByDifficulty(difficulty: Exercise['difficulty']): Exercise[] {
  return exercises.filter(exercise => exercise.difficulty === difficulty);
}