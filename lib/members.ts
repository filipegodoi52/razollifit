import type { PostgrestError } from '@supabase/supabase-js';
import type { User, PaymentStatus } from '../types';
import { supabase, type Database } from './supabase';

type StudentRow = Database['public']['Tables']['users']['Row'];
type SupabasePaymentStatus = Exclude<StudentRow['payment_status'], null>;

const getBlockedReason = (row: StudentRow) => {
  if (!row.is_blocked) return undefined;
  return row.payment_status === 'overdue'
    ? 'Pagamento vencido'
    : 'Bloqueado manualmente pelo professor';
};

const mapPaymentStatusFromRow = (row: StudentRow): PaymentStatus => {
  if (row.is_blocked && row.payment_status !== 'overdue') {
    return 'blocked';
  }

  switch (row.payment_status) {
    case 'active':
      return 'active';
    case 'pending':
      return 'pending';
    case 'overdue':
      return 'expired';
    default:
      return row.is_blocked ? 'blocked' : 'pending';
  }
};

export const mapStudentRowToUser = (row: StudentRow): User => ({
  uid: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  phone: row.phone ?? undefined,
  emergencyContact: row.emergency_contact ?? undefined,
  paymentAmount: row.payment_amount ?? undefined,
  paymentDueDate: row.payment_due_date ?? undefined,
  lastPaymentDate: row.last_payment_date ?? undefined,
  paymentStatus: mapPaymentStatusFromRow(row),
  isBlocked: row.is_blocked,
  blockedReason: getBlockedReason(row),
  notes: row.notes ?? undefined,
  createdAt: row.created_at ?? undefined,
});

export const mapPaymentStatusToSupabase = (status: PaymentStatus): SupabasePaymentStatus => {
  switch (status) {
    case 'expired':
    case 'blocked':
      return 'overdue';
    case 'active':
    case 'pending':
      return status;
    default:
      return 'pending';
  }
};

export async function fetchStudents(): Promise<User[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('role', 'student')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapStudentRowToUser);
}

export async function fetchStudentById(id: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    const typedError = error as PostgrestError;
    if (typedError.code === 'PGRST116') {
      return null;
    }
    throw error;
  }

  if (!data) {
    return null;
  }

  return mapStudentRowToUser(data);
}
