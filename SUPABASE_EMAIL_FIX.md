# Fix: Alunos não conseguem fazer login

## Problema
Alunos criados pelo professor não conseguem fazer login (erro 400 Bad Request).

## Causa
O Supabase está exigindo confirmação de email, mas quando criamos o usuário via API com `email_confirm: true`, pode não estar funcionando corretamente.

## Solução

### Opção 1: Desabilitar confirmação de email (RECOMENDADO para este caso)

1. Acesse o Supabase Dashboard
2. Vá em **Authentication** → **Providers** → **Email**
3. **DESMARQUE** a opção "Confirm email"
4. Clique em **Save**

Isso permite que alunos façam login imediatamente após serem criados.

### Opção 2: Confirmar emails manualmente (temporário)

Se preferir manter a confirmação de email ativa:

1. Vá em **Authentication** → **Users**
2. Encontre o aluno criado
3. Clique nos 3 pontinhos (⋯) ao lado do usuário
4. Clique em "Confirm email"

### Opção 3: Usar o endpoint correto da API (se Opção 1 não funcionar)

Execute este SQL no SQL Editor:

```sql
-- Verificar se o usuário foi criado corretamente
SELECT 
  id, 
  email, 
  email_confirmed_at,
  created_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 5;
```

Se `email_confirmed_at` estiver NULL, o problema é a confirmação de email.

## Teste

Depois de aplicar a Opção 1:
1. Cadastre um novo aluno pelo painel do professor
2. Tente fazer login imediatamente com as credenciais
3. Deve funcionar sem problemas!

## Notas

- Para uma academia, faz sentido desabilitar confirmação de email já que:
  - O professor cria as contas
  - As senhas são geradas e compartilhadas diretamente
  - Não há processo de auto-cadastro
