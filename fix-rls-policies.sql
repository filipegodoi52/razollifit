
DO $$
DECLARE policy RECORD;
BEGIN
  FOR policy IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public' AND tablename IN ('users', 'templates', 'workouts')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', policy.policyname, policy.schemaname, policy.tablename);
  END LOOP;
END $$;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;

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

-- Permite service role inserir usuários (usado pela API /api/students)
CREATE POLICY "Service role pode inserir usuários"
  ON users FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Permite service role deletar usuários (usado pela API /api/students/[id])
CREATE POLICY "Service role pode deletar usuários"
  ON users FOR DELETE
  TO service_role
  USING (true);

-- Permite service role atualizar usuários (para bloqueio/desbloqueio)
CREATE POLICY "Service role pode atualizar usuários"
  ON users FOR UPDATE
  TO service_role
  USING (true);

-- Permite que usuários autenticados atualizem apenas o próprio perfil
CREATE POLICY "Usuários podem atualizar próprio perfil"
  ON users FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Permite que professores atualizem qualquer aluno
CREATE POLICY "Professores podem atualizar alunos"
  ON users FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM users teacher
      WHERE teacher.id = auth.uid()
        AND teacher.role = 'teacher'
    )
  )
  WITH CHECK (role = 'student');

-- 4. Políticas para templates
CREATE POLICY "Professores podem ler templates próprios"
  ON templates FOR SELECT
  TO authenticated
  USING (teacher_id = auth.uid());

CREATE POLICY "Professores podem criar templates"
  ON templates FOR INSERT
  TO authenticated
  WITH CHECK (
    teacher_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM users u WHERE u.id = auth.uid() AND u.role = 'teacher'
    )
  );

CREATE POLICY "Professores podem atualizar templates"
  ON templates FOR UPDATE
  TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

CREATE POLICY "Professores podem deletar templates"
  ON templates FOR DELETE
  TO authenticated
  USING (teacher_id = auth.uid());

CREATE POLICY "Service role gerencia templates"
  ON templates FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- 5. Políticas para workouts
CREATE POLICY "Professores podem ler treinos próprios"
  ON workouts FOR SELECT
  TO authenticated
  USING (teacher_id = auth.uid());

CREATE POLICY "Professores podem criar treinos"
  ON workouts FOR INSERT
  TO authenticated
  WITH CHECK (teacher_id = auth.uid());

CREATE POLICY "Professores podem atualizar treinos"
  ON workouts FOR UPDATE
  TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

CREATE POLICY "Professores podem deletar treinos"
  ON workouts FOR DELETE
  TO authenticated
  USING (teacher_id = auth.uid());

CREATE POLICY "Alunos podem ler treinos atribuídos"
  ON workouts FOR SELECT
  TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Alunos podem atualizar progresso do treino"
  ON workouts FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (
    student_id = auth.uid() AND
    teacher_id = (
      SELECT original.teacher_id
      FROM workouts AS original
      WHERE original.id = id
    )
  );

CREATE POLICY "Service role gerencia treinos"
  ON workouts FOR ALL
  TO service_role
  USING (true)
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
