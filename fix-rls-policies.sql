-- Fix RLS policies para permitir login de alunos
-- Execute este script no SQL Editor do Supabase

-- 1. Remover política antiga que pode estar causando conflito
DROP POLICY IF EXISTS "Permitir leitura de todos os usuários autenticados" ON users;
DROP POLICY IF EXISTS "Professores podem criar alunos" ON users;

-- 2. Criar novas políticas corretas
-- Permite que qualquer usuário autenticado leia qualquer perfil
CREATE POLICY "Usuários autenticados podem ler perfis"
  ON users FOR SELECT
  TO authenticated
  USING (true);

-- Permite que usuários leiam o próprio perfil (redundante mas seguro)
CREATE POLICY "Usuários podem ler próprio perfil"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Permite service role criar alunos (usado pela API /api/students)
CREATE POLICY "Service role pode inserir usuários"
  ON users FOR INSERT
  TO service_role
  WITH CHECK (true);

-- 3. Verificar se as políticas foram criadas
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'users'
ORDER BY policyname;
