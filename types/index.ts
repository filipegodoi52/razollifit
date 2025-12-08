export type Role = 'teacher' | 'student';

export type User = {
  uid: string;
  name?: string;
  email?: string | null;
  role: Role;
  photoURL?: string | null;
};

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: number | string;
  restSeconds?: number;
  notes?: string;
  mediaUrl?: string | null;
  completed?: boolean;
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
    waist: number;
    chest: number;
    arm: number;
    thigh: number;
    hip?: number;
    neck?: number;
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
