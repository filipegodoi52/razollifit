import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase';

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
    `Supabase environment variables missing for delete student API: ${missingEnv.join(', ')}`
  );
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  if (missingEnv.length > 0) {
    return NextResponse.json(
      { error: 'Configuração do Supabase incompleta no servidor.' },
      { status: 500 }
    );
  }

  const studentId = params.id;

  if (!studentId) {
    return NextResponse.json({ error: 'ID do aluno não fornecido.' }, { status: 400 });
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
    return NextResponse.json({ error: 'Acesso negado. Apenas professores podem excluir alunos.' }, { status: 403 });
  }

  try {
    console.log('🗑️ Deletando aluno:', studentId);

    // 1. Deletar da tabela users
    const { error: deleteUserError } = await serviceClient
      .from('users')
      .delete()
      .eq('id', studentId);

    if (deleteUserError) {
      console.error('❌ Erro ao deletar da tabela users:', deleteUserError);
      throw deleteUserError;
    }

    console.log('✅ Aluno deletado da tabela users');

    // 2. Deletar do Supabase Auth
    const { error: deleteAuthError } = await serviceClient.auth.admin.deleteUser(studentId);

    if (deleteAuthError) {
      console.error('⚠️ Aviso: Erro ao deletar do Auth (pode já ter sido deletado):', deleteAuthError);
      // Não lançar erro aqui porque o importante é ter deletado da tabela users
    } else {
      console.log('✅ Aluno deletado do Auth');
    }

    return NextResponse.json({ success: true, message: 'Aluno excluído com sucesso' }, { status: 200 });
  } catch (error: any) {
    console.error('❌ Erro ao excluir aluno:', error);
    return NextResponse.json(
      { error: error?.message || 'Erro ao excluir aluno' },
      { status: 500 }
    );
  }
}
