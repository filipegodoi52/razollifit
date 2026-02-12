-- Script para criar usuário Diego no Supabase
-- Execute no SQL Editor do Supabase: https://app.supabase.com/project/bpsiunyhejsicvzfuyak/sql

-- 1. Criar usuário no Auth (troque 'suasenha123' pela senha desejada)
-- Nota: Este comando só funciona se você tiver a extensão auth habilitada
-- Como alternativa, use a interface do Supabase em Authentication > Users

-- 2. Verificar se o usuário já existe na tabela users
SELECT * FROM users WHERE email = 'diego@razollifit.com';

-- 3. Se não existir, criar o registro
INSERT INTO users (id, email, name, role, is_blocked) 
VALUES (
  gen_random_uuid(),
  'diego@razollifit.com',
  'Diego Razolli',
  'teacher',
  false
)
ON CONFLICT (email) DO NOTHING;

-- 4. Para criar um aluno de teste também (opcional)
INSERT INTO users (id, email, name, role, is_blocked, payment_status) 
VALUES (
  gen_random_uuid(),
  'aluno@teste.com',
  'Aluno Teste',
  'student',
  false,
  'active'
)
ON CONFLICT (email) DO NOTHING;

-- 5. Verificar usuários criados
SELECT email, name, role, is_blocked, created_at FROM users ORDER BY created_at;
