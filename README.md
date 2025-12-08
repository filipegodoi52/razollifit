# FitCoach Pro 💪

Sistema completo de gestão de academia com interface para professores e alunos.

## 🚀 Funcionalidades Implementadas

### ✅ Sistema Completo de Autenticação
- Login/Registro com Firebase Auth
- Recuperação de senha
- Papéis diferenciados (Professor/Aluno)
- ✅ Contexto de autenticação React

### Dashboard Professor
- ✅ Lista de alunos registrados
- ✅ CRUD completo de treinos
- ✅ Formulário para criar exercícios com upload de mídia
- ✅ Visualização/edição de treinos existentes

### Dashboard Aluno
- ✅ Visualização de treinos personalizados
- ✅ Marcação de exercícios como concluídos
- ✅ Progresso visual com barra de completude
- ✅ Perfil com upload de foto e histórico de peso

### Chat/Mensagens
- ✅ Chat em tempo real (Firestore)
- ✅ Interface por usuário (professor ↔ alunos)
- ✅ Mensagens organizadas por conversa

### Progresso & Analytics
- ✅ Gráficos de evolução do peso (Chart.js)
- ✅ Histórico de progresso
- ✅ Upload de fotos do perfil

## 🛠 Tecnologias

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Charts**: Chart.js + react-chartjs-2
- **Forms**: React Hook Form + Zod validation
- **Icons**: React Icons
- **Notifications**: React Hot Toast
- **File Upload**: Firebase Storage

## 🚀 Instalação e Execução

### Pré-requisitos
- Node.js 18+ 
- npm/yarn/pnpm
- Projeto Firebase configurado

### 1. Instalar dependências
```bash
npm install
# ou
yarn install
# ou
pnpm install
```

### 2. Configurar Firebase
1. Copie `.env.example` para `.env.local`
2. Preencha com suas chaves do Firebase:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 3. Configurar Firestore
Crie as seguintes coleções no Firestore:
- `users` - dados dos usuários (nome, role, email, etc.)
- `workouts` - treinos criados pelos professores
- `messages` - mensagens do chat

### 4. Executar em desenvolvimento
```bash
npm run dev
```

Acesse `http://localhost:3000`

## 📱 Estrutura do Projeto

```
app/
├── layout.tsx                 # Layout principal
├── page.tsx                   # Página inicial motivacional
├── login/page.tsx             # Tela de login
├── register/page.tsx          # Tela de cadastro
├── reset-password/page.tsx    # Recuperação de senha
├── dashboard/page.tsx         # Redirecionamento por role
├── teacher/                   # Páginas do professor
│   ├── page.tsx              # Dashboard com lista de alunos
│   └── workouts/
│       ├── page.tsx          # Lista de treinos
│       ├── new/page.tsx      # Criar novo treino
│       └── [id]/page.tsx     # Visualizar/editar treino
├── student/                   # Páginas do aluno
│   ├── page.tsx              # Dashboard com treino atual
│   ├── profile/page.tsx      # Perfil e progresso
│   └── workouts/[id]/page.tsx # Detalhe do treino
├── chat/page.tsx              # Chat entre professor e aluno
└── messages/page.tsx          # Sistema de mensagens (alternativo)

components/
└── DashboardLayout.tsx        # Layout com sidebar para logados

context/
└── AuthProvider.tsx           # Contexto de autenticação

lib/
└── firebase.ts                # Configuração Firebase

types/
└── index.ts                   # Tipos TypeScript

public/
└── firebase-messaging-sw.js   # Service Worker (placeholder FCM)
```

## 🔧 Configurações Firebase

### Firestore Security Rules (exemplo)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Workouts: teachers create, students read assigned workouts
    match /workouts/{workoutId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher';
    }
    
    // Messages: users can read/write their own messages
    match /messages/{messageId} {
      allow read, write: if request.auth != null && 
        (request.auth.uid in resource.data.participants || 
         request.auth.uid == resource.data.fromId || 
         request.auth.uid == resource.data.toId);
    }
  }
}
```

### Storage Rules
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /workouts/{workoutId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == 'teacher';
    }
    
    match /profiles/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 🚀 Deploy

### Vercel (Recomendado)
1. Conecte o repositório ao Vercel
2. Configure as variáveis de ambiente no painel do Vercel
3. Deploy automático com `git push`

### Netlify
1. Build: `npm run build`
2. Publish directory: `.next`
3. Configure variáveis de ambiente

## 📋 Próximas Funcionalidades

- [ ] Calendário para agendamento de treinos
- [ ] Notificações push (FCM)
- [ ] Relatórios de frequência
- [ ] Sistema de metas e conquistas
- [ ] Integração com wearables
- [ ] Versão mobile (React Native)
- [ ] Modo offline
- [ ] Backup automático de dados

## 🤝 Contribuição

1. Fork o projeto
2. Crie sua feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## � Deploy no Vercel

### Setup Rápido
```bash
# 1. Instalar Vercel CLI
npm i -g vercel

# 2. Login no Vercel
vercel login

# 3. Deploy
vercel --prod
```

### Configuração de Produção
1. **Configure as variáveis de ambiente no Vercel Dashboard:**
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=sua_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=seu_projeto_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=seu_projeto.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=seu_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=seu_app_id
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=sua_measurement_id
   ```

   🌐 **App em produção:** https://fitcoach-gym.vercel.app

2. **Configure regras do Firebase Firestore:**
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       match /workouts/{workoutId} {
         allow read, write: if request.auth != null;
       }
       match /assessments/{assessmentId} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

## �📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 🆘 Suporte

Para dúvidas e suporte:
- Abra uma issue no GitHub
- Entre em contato: [seu-email@domain.com]

---

**FitCoach Pro** - Transformando a forma como professores e alunos interagem no mundo fitness! 💪
