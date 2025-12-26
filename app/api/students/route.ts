import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase';
import { mapStudentRowToUser } from '@/lib/members';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const missingEnv = [
  SUPABASE_URL ? null : 'NEXT_PUBLIC_SUPABASE_URL',
  SUPABASE_ANON_KEY ? null : 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  SUPABASE_SERVICE_ROLE_KEY ? null : 'SUPABASE_SERVICE_ROLE_KEY'
].filter(Boolean);

if (missingEnv.length > 0) {
  console.warn(
    `Supabase environment variables missing for student API: ${missingEnv.join(', ')}`
  );
}

export async function POST(request: Request) {
  if (missingEnv.length > 0) {
    return NextResponse.json(
      { error: 'Configuração do Supabase incompleta no servidor.' },
      { status: 500 }
    );
  }

  const authHeader = request.headers.get('authorization') || request.headers.get('Authorization');
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length)
    : null;

  if (!token) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const anonClient = createClient<Database, 'public'>(SUPABASE_URL!, SUPABASE_ANON_KEY!);
  const {
    data: { user: requester },
    error: requesterError
  } = await anonClient.auth.getUser(token);

  if (requesterError || !requester) {
    return NextResponse.json({ error: 'Sessão inválida.' }, { status: 401 });
  }

  const serviceClient = createClient<Database, 'public'>(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
  const { data: requesterProfile } = await serviceClient
    .from('users')
    .select('id, role')
    .eq('id', requester.id)
    .maybeSingle();

  if (!requesterProfile || requesterProfile.role !== 'teacher') {
    return NextResponse.json({ error: 'Acesso negado.' }, { status: 403 });
  }

  let payload: {
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
    emergencyContact?: string;
    paymentAmount?: number | string | null;
    paymentDueDate?: string | null;
    notes?: string;
  };

  try {
    payload = await request.json();
  } catch (error) {
    return NextResponse.json({ error: 'Payload inválido.' }, { status: 400 });
  }

  const {
    name,
    email,
    password,
    phone,
    emergencyContact,
    paymentAmount,
    paymentDueDate,
    notes
  } = payload;

  if (!name || !email || !password) {
    return NextResponse.json({ error: 'Nome, email e senha são obrigatórios.' }, { status: 400 });
  }

  if (password.length < 6) {
    return NextResponse.json({ error: 'A senha deve ter pelo menos 6 caracteres.' }, { status: 400 });
  }

  console.log('🔧 Criando usuário no Auth:', email);
  
  const {
    data: createdUser,
    error: createUserError
  } = await serviceClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      name,
      role: 'student'
    }
  });

  if (createUserError || !createdUser?.user) {
    console.error('❌ Erro ao criar usuário no Auth:', createUserError);
    return NextResponse.json(
      { error: createUserError?.message || 'Falha ao criar usuário no Supabase Auth.' },
      { status: 400 }
    );
  }

  console.log('✅ Usuário criado no Auth:', createdUser.user.id, 'confirmed:', createdUser.user.email_confirmed_at);

  const parsedPaymentAmount =
    typeof paymentAmount === 'string' && paymentAmount.trim() !== ''
      ? Number.parseFloat(paymentAmount)
      : typeof paymentAmount === 'number'
        ? paymentAmount
        : null;

  const normalizedPaymentAmount =
    typeof parsedPaymentAmount === 'number' && Number.isFinite(parsedPaymentAmount)
      ? parsedPaymentAmount
      : null;

  const today = new Date().toISOString().split('T')[0];

    const studentPayload = {
      id: createdUser.user.id,
      email,
      name,
      role: 'student',
      phone: phone || null,
      emergency_contact: emergencyContact || null,
      payment_amount: normalizedPaymentAmount,
      payment_due_date: paymentDueDate || null,
      last_payment_date: today,
      payment_status: 'active',
      is_blocked: false,
      notes: notes || null
    } satisfies Database['public']['Tables']['users']['Insert'];

  const { data: insertedRow, error: insertError } = await serviceClient
    .from('users')
    .insert(studentPayload)
    .select('*')
    .single();

  if (insertError || !insertedRow) {
    // Limpeza: remover usuário Auth criado para evitar órfãos
    await serviceClient.auth.admin.deleteUser(createdUser.user.id);
    return NextResponse.json(
      { error: insertError?.message || 'Falha ao salvar dados do aluno.' },
      { status: 400 }
    );
  }

  const student = mapStudentRowToUser(insertedRow);

  return NextResponse.json({ student }, { status: 201 });
}
