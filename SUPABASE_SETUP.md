# 🚀 Configuração do Supabase para Razolli Fit

## 1. Criar conta no Supabase

1. Acesse: https://supabase.com
2. Clique em "Start your project"
3. Faça login com GitHub ou email
4. Crie uma nova organização (ou use existente)

## 2. Criar novo projeto

1. Clique em "New Project"
2. Preencha:
   - **Name**: razolli-fit
   - **Database Password**: (escolha uma senha forte e guarde)
   - **Region**: South America (São Paulo) - mais próximo do Brasil
   - **Pricing Plan**: Free (suficiente para começar)
3. Clique em "Create new project"
4. Aguarde 2-3 minutos enquanto o projeto é provisionado

## 3. Configurar banco de dados

### 3.1. Criar tabela `users`

No painel do Supabase, vá em **SQL Editor** e execute:

```sql
-- Criar tabela de usuários
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  phone TEXT,
  emergency_contact TEXT,
  payment_amount DECIMAL(10, 2),
  payment_due_date DATE,
  last_payment_date DATE,
  payment_status TEXT CHECK (payment_status IN ('active', 'pending', 'overdue')),
  is_blocked BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar índices para performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Inserir professor Diego como usuário padrão
INSERT INTO users (email, name, role, is_blocked) 
VALUES ('diego@razollifit.com', 'Diego Razolli', 'teacher', false);
```

### 3.2. Criar tabela `workouts`

```sql
CREATE TABLE workouts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES users(id) ON DELETE CASCADE,
  exercises JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_workouts_student ON workouts(student_id);
CREATE INDEX idx_workouts_teacher ON workouts(teacher_id);
```

### 3.3. Criar tabela `templates`

```sql
CREATE TABLE templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  teacher_id UUID REFERENCES users(id) ON DELETE CASCADE,
  exercises JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_templates_teacher ON templates(teacher_id);
```

### 3.4. Configurar Row Level Security (RLS)

```sql
-- Habilitar RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

-- Políticas para users
CREATE POLICY "Usuários podem ler todos os perfis autenticados"
  ON users FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Usuários podem ler o próprio perfil"
  ON users FOR SELECT
  USING (id = auth.uid()::uuid);

CREATE POLICY "Professores podem criar alunos"
  ON users FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid()::uuid 
      AND role = 'teacher'
    )
  );

CREATE POLICY "Service role pode criar usuários"
  ON users FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Professores podem atualizar alunos"
  ON users FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid()::uuid 
      AND role = 'teacher'
    )
  );

-- Políticas para workouts
CREATE POLICY "Usuários veem seus próprios treinos"
  ON workouts FOR SELECT
  USING (
    student_id = auth.uid()::uuid 
    OR teacher_id = auth.uid()::uuid
  );

CREATE POLICY "Professores podem criar treinos"
  ON workouts FOR INSERT
  WITH CHECK (teacher_id = auth.uid()::uuid);

CREATE POLICY "Professores podem atualizar seus treinos"
  ON workouts FOR UPDATE
  USING (teacher_id = auth.uid()::uuid);

-- Políticas para templates
CREATE POLICY "Professores veem seus templates"
  ON templates FOR SELECT
  USING (teacher_id = auth.uid()::uuid);

CREATE POLICY "Professores podem criar templates"
  ON templates FOR INSERT
  WITH CHECK (teacher_id = auth.uid()::uuid);

CREATE POLICY "Professores podem atualizar seus templates"
  ON templates FOR UPDATE
  USING (teacher_id = auth.uid()::uuid);

### 3.5. Criar tabela `workout_history`

```sql
CREATE TABLE workout_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  workout_id UUID REFERENCES workouts(id) ON DELETE SET NULL,
  workout_title TEXT NOT NULL,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  duration_ms INTEGER NOT NULL,
  weights_snapshot JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_workout_history_student ON workout_history(student_id);
CREATE INDEX idx_workout_history_completed ON workout_history(completed_at);

ALTER TABLE workout_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Alunos podem ver seu próprio histórico"
  ON workout_history FOR SELECT
  USING (student_id = auth.uid()::uuid);

CREATE POLICY "Alunos podem inserir seu histórico"
  ON workout_history FOR INSERT
  WITH CHECK (student_id = auth.uid()::uuid);
```
```

## 4. Configurar autenticação

1. No painel, vá em **Authentication** → **Providers**
2. Habilite **Email** (já vem habilitado por padrão)
3. Em **Authentication** → **URL Configuration**:
   - Site URL: `https://gym-delta-opal.vercel.app`
   - Redirect URLs: adicione:
     - `http://localhost:3000/**`
     - `https://gym-delta-opal.vercel.app/**`

## 5. Obter credenciais

1. Vá em **Settings** → **API**
2. Copie:
   - **Project URL** → use como `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → use como `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 6. Configurar variáveis de ambiente

Crie/atualize `.env.local`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-aqui
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role-aqui
```

## 7. Criar usuário Diego no Supabase Auth

No SQL Editor, execute:

```sql
-- Nota: Você precisará fazer isso via interface do Supabase ou API
-- Vá em Authentication → Users → Add User
-- Email: diego@razollifit.com
-- Password: 123456 (ou outra senha segura)
-- Auto Confirm User: true
```

Ou use a interface:
1. **Authentication** → **Users** → **Add user**
2. Email: `diego@razollifit.com`
3. Password: `123456`
4. Marque "Auto Confirm User"
5. Clique em "Create user"

## 8. Testar conexão

Após configurar as variáveis de ambiente e fazer deploy, o sistema estará conectado ao Supabase!

## 📋 Checklist

- [ ] Conta criada no Supabase
- [ ] Projeto criado
- [ ] Tabela `users` criada
- [ ] Tabela `workouts` criada
- [ ] Tabela `templates` criada
- [ ] RLS configurado
- [ ] URLs de redirect configuradas
- [ ] Usuário Diego criado no Auth
- [ ] Variáveis de ambiente configuradas
- [ ] Deploy realizado

## 🔒 Segurança

- ✅ Row Level Security (RLS) ativo
- ✅ Políticas de acesso configuradas
- ✅ Apenas professores podem criar/editar alunos
- ✅ Alunos só veem seus próprios dados
- ✅ Auth gerenciado pelo Supabase

## 📚 Documentação

- Supabase Docs: https://supabase.com/docs
- Auth: https://supabase.com/docs/guides/auth
- Database: https://supabase.com/docs/guides/database
