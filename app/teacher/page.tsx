"use client";
import Link from 'next/link';
import { useState } from 'react';
import { User as AppUser } from '../../types';
import DashboardLayout from '@/components/DashboardLayout';

export default function TeacherDashboard() {
  // Mock students data - em produção viria do Firestore
  const students: AppUser[] = [
    {
      uid: '1',
      name: 'João Silva',
      email: 'joao@email.com',
      role: 'student'
    },
    {
      uid: '2', 
      name: 'Maria Santos',
      email: 'maria@email.com',
      role: 'student'
    },
    {
      uid: '3',
      name: 'Pedro Costa', 
      email: 'pedro@email.com',
      role: 'student'
    }
  ];
  
  const loading = false;

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Meus Alunos</h2>
          <div className="flex gap-3">
            <Link href="/teacher/workouts/new" className="btn-primary">+ Novo Treino</Link>
            <Link href="/teacher/workouts" className="btn-primary">Ver Treinos</Link>
          </div>
        </div>

        {loading ? (
          <div>Carregando alunos...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {students.map(s => (
              <div key={s.uid} className="card">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center">{s.name ? s.name[0] : 'A'}</div>
                  <div>
                    <div className="font-semibold">{s.name || s.email}</div>
                    <div className="text-sm text-gray-400">{s.email}</div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Link href={`/teacher/students/${s.uid}`} className="px-3 py-1 bg-gray-700 rounded text-sm">Ver Perfil</Link>
                  <Link href={`/teacher/workouts?student=${s.uid}`} className="px-3 py-1 bg-lime-500 text-black rounded text-sm">Novo Treino</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
