export type Role = 'teacher' | 'student';

export type PaymentStatus = 'active' | 'pending' | 'expired' | 'blocked';

export type Anamnese = {
  completedAt: string;
  // Dados pessoais
  age: number;
  gender: 'M' | 'F' | 'Outro';
  occupation: string;
  
  // Histórico de saúde
  hasHeartProblem: boolean;
  heartProblemDetails?: string;
  hasHighBloodPressure: boolean;
  hasDiabetes: boolean;
  hasRespiratoryProblem: boolean;
  respiratoryProblemDetails?: string;
  hasJointProblem: boolean;
  jointProblemDetails?: string;
  hasBackPain: boolean;
  backPainDetails?: string;
  takesMedication: boolean;
  medicationDetails?: string;
  hadSurgery: boolean;
  surgeryDetails?: string;
  hasAllergies: boolean;
  allergiesDetails?: string;
  isSmoker: boolean;
  drinksAlcohol: boolean;
  alcoholFrequency?: string;
  
  // Histórico de atividade física
  practicesSports: boolean;
  sportsDetails?: string;
  previousTrainingExperience: 'Nenhuma' | 'Iniciante' | 'Intermediário' | 'Avançado';
  injuryHistory: boolean;
  injuryDetails?: string;
  
  // Objetivos e disponibilidade
  mainGoal: string;
  secondaryGoals?: string[];
  trainingFrequency: string; // Ex: "3x por semana"
  preferredTrainingTime: string; // Ex: "Manhã", "Tarde", "Noite"
  hasTimeRestrictions: boolean;
  timeRestrictionDetails?: string;
  
  // Declaração de responsabilidade
  acceptsRisks: boolean;
  acceptsTerms: boolean;
  signature: string; // Nome completo como assinatura
  signatureDate: string;
};

export type User = {
  uid: string;
  name?: string;
  email?: string | null;
  role: Role;
  photoURL?: string | null;
  // Campos de pagamento (apenas para alunos)
  paymentStatus?: PaymentStatus;
  paymentDueDate?: string;
  lastPaymentDate?: string;
  paymentAmount?: number;
  isBlocked?: boolean;
  blockedReason?: string;
  createdAt?: string;
  phone?: string;
  emergencyContact?: string;
  notes?: string;
  // Anamnese (apenas para alunos)
  anamnese?: Anamnese;
};

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: number | string;
  restSeconds?: number;
  notes?: string;
  mediaUrl?: string | null;
  videoUrl?: string; // URL do YouTube
  completed?: boolean;
  muscleGroup?: string;
  equipment?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  isCustom?: boolean; // Se foi criado pelo professor
};

export type Workout = {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  // studentId kept for backward compatibility (single-assignment)
  studentId?: string;
  // New: allow assigning the workout to multiple members
  assignedMemberIds?: string[];
  teacherId: string;
  exercises: Exercise[];
  scheduledAt?: string | null;
  isTemplate?: boolean; // Se é um template reutilizável
  templateCategory?: 'hipertrofia' | 'emagrecimento' | 'condicionamento' | 'iniciante' | 'intermediario' | 'avancado' | 'funcional' | 'outro';
};

export type WorkoutTemplate = {
  id: string;
  name: string;
  description: string;
  category: 'hipertrofia' | 'emagrecimento' | 'condicionamento' | 'iniciante' | 'intermediario' | 'avancado' | 'funcional' | 'outro';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: string; // Ex: "45 min", "1 hora"
  exercises: Exercise[];
  workoutDays?: Array<{
    day: string; // Ex: "A", "B", "C" ou "Segunda", "Quarta"
    exercises: Exercise[];
    focusArea?: string; // Ex: "Peito e Tríceps", "Costas e Bíceps"
  }>;
  teacherId: string;
  isPublic?: boolean; // Se outros professores podem usar
  createdAt: string;
  timesUsed?: number; // Quantas vezes foi aplicado
};

export type Message = {
  id: string;
  fromId: string;
  toId: string;
  text: string;
  createdAt: string;
  read?: boolean;
};

export type Progress = {
  id: string;
  studentId: string;
  date: string;
  weight?: number;
  notes?: string;
  mediaUrl?: string | null;
};

export type ScheduleItem = {
  id: string;
  studentId: string;
  workoutId?: string;
  title: string;
  date: string;
  notes?: string;
};

export type SkinfoldProtocol = 'jackson-pollock-7' | 'jackson-pollock-3' | 'guedes' | 'none';

export type SkinfoldMeasurements = {
  // 7 dobras (Jackson & Pollock)
  triceps?: number;        // Tríceps
  subscapular?: number;    // Subescapular
  midaxillary?: number;    // Axilar Média
  suprailiac?: number;     // Supra-ilíaca
  abdominal?: number;      // Abdominal
  thigh?: number;          // Coxa
  chest?: number;          // Peitoral
};

export type PhysicalAssessment = {
  id: string;
  studentId: string;
  teacherId: string;
  date: string;
  measurements: {
    weight: number;
    height: number;
    bodyFatPercentage?: number;
    muscleMassPercentage?: number;
    bmi: number;
    // Circunferências
    waist: number;
    abdomen: number;
    chest: number;
    chestInspiration?: number;  // Peito na inspiração
    hip?: number;
    neck?: number;
    shoulder?: number;          // Ombro
    // Membros superiores - direito e esquerdo
    rightForearm?: number;      // Antebraço direito
    leftForearm?: number;       // Antebraço esquerdo
    rightBicepsRelaxed?: number;  // Bíceps direito relaxado
    leftBicepsRelaxed?: number;   // Bíceps esquerdo relaxado
    rightBicepsContracted?: number; // Bíceps direito contraído
    leftBicepsContracted?: number;  // Bíceps esquerdo contraído
    // Membros inferiores - direito e esquerdo
    rightThigh: number;         // Coxa direita
    leftThigh: number;          // Coxa esquerda
    rightCalf?: number;         // Panturrilha direita
    leftCalf?: number;          // Panturrilha esquerda
    // Compatibilidade com versões antigas (deprecated)
    arm?: number;
    thigh?: number;
  };
  // Protocolo de dobras cutâneas
  skinfolds?: {
    protocol: SkinfoldProtocol;
    measurements: SkinfoldMeasurements;
    bodyDensity?: number;
    bodyFatPercentage?: number;
    sumOf7?: number;  // Soma das 7 dobras
  };
  objectives: string[];
  observations: string;
  nextAssessmentDate?: string;
  photos?: {
    front?: string;
    side?: string;
    back?: string;
  };
};
