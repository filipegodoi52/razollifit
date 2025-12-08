import { User } from '../types';

export const mockStudents: User[] = [
  { uid: '1', name: 'João Silva', email: 'joao@email.com', role: 'student' },
  { uid: '2', name: 'Maria Santos', email: 'maria@email.com', role: 'student' },
  { uid: '3', name: 'Pedro Costa', email: 'pedro@email.com', role: 'student' },
  { uid: '4', name: 'Ana Pereira', email: 'ana@email.com', role: 'student' },
  { uid: '5', name: 'Lucas Almeida', email: 'lucas@email.com', role: 'student' }
];

export function getMockStudents() {
  return mockStudents;
}
