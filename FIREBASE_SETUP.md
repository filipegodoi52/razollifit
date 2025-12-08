# 🔥 Configuração Firebase para Produção

## Passos para configurar Firebase

### 1. Criar projeto Firebase
1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Clique em "Adicionar projeto"
3. Nome do projeto: `fitcoach-pro`
4. Desative Google Analytics (opcional)
5. Clique "Criar projeto"

### 2. Configurar Authentication
1. No menu lateral > Authentication > Get started
2. Aba "Sign-in method" > Email/Password > Enable > Save
3. Opcional: Configurar outros provedores (Google, Facebook, etc.)

### 3. Configurar Firestore Database
1. No menu lateral > Firestore Database > Create database
2. Escolha "Start in production mode"
3. Selecione localização (us-central1 recomendado)
4. Clique "Done"

### 4. Configurar Web App
1. No menu lateral > Project Overview > Configurações (ícone engrenagem)
2. "Seus apps" > Ícone Web `</>`
3. Nome do app: "FitCoach Pro Web"
4. Marque "Also set up Firebase Hosting" (opcional)
5. Copie as configurações do Firebase

### 5. Configurar variáveis no Vercel
Acesse: https://vercel.com/filipes-projects-dc6b5707/fitcoach-pro/settings/environment-variables

Adicione as seguintes variáveis:
```
NEXT_PUBLIC_FIREBASE_API_KEY=sua_api_key_aqui
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=fitcoach-pro.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=fitcoach-pro
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=fitcoach-pro.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcd123456
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-ABC123456
```

### 6. Regras de segurança Firestore
No Firebase Console > Firestore Database > Rules, substitua por:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuários podem ler/escrever seus próprios dados
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Treinos - professores podem criar, usuários podem ler os seus
    match /workouts/{workoutId} {
      allow read, write: if request.auth != null && (
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher' ||
        resource.data.studentId == request.auth.uid
      );
    }
    
    // Avaliações físicas
    match /assessments/{assessmentId} {
      allow read, write: if request.auth != null && (
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher' ||
        resource.data.studentId == request.auth.uid
      );
    }
    
    // Mensagens
    match /messages/{messageId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 7. Re-deploy após configuração
```bash
vercel --prod
```

## Estrutura de dados sugerida

### Coleção `users`
```javascript
{
  uid: "user_id",
  name: "Nome do Usuário",
  email: "user@email.com",
  role: "teacher" | "student",
  photoURL: "url_da_foto",
  createdAt: timestamp,
  profile: {
    // dados específicos do perfil
  }
}
```

### Coleção `workouts`
```javascript
{
  id: "workout_id",
  title: "Nome do Treino",
  teacherId: "teacher_id",
  studentId: "student_id",
  exercises: [...],
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Coleção `assessments`
```javascript
{
  id: "assessment_id",
  studentId: "student_id",
  teacherId: "teacher_id",
  date: timestamp,
  measurements: {
    weight: number,
    height: number,
    // outras medidas
  },
  objectives: [...],
  observations: "string",
  createdAt: timestamp
}
```

## Links úteis
- 🔥 Firebase Console: https://console.firebase.google.com
- ▲ Vercel Dashboard: https://vercel.com/filipes-projects-dc6b5707/fitcoach-pro
- 🌐 App em produção: https://fitcoach-j8nysxsyk-filipes-projects-dc6b5707.vercel.app