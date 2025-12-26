"use client";
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/context/AuthProvider';

export default function MessagesPage() {
  const { user } = useAuth();
  const [convos, setConvos] = useState<any[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!user || !db) return;
    const q = query(collection(db, 'messages'), where('participants', 'array-contains', user.uid), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setConvos(snap.docs.map(d => ({ id: d.id, ...(d.data() as any) })));
    });
    return () => unsub();
  }, [user]);

  const send = async () => {
    if (!user || !text.trim() || !db) return;
    // for scaffold: create a public message thread (demo)
    await addDoc(collection(db, 'messages'), {
      participants: [user.uid],
      text: text.trim(),
      createdAt: new Date().toISOString()
    });
    setText('');
  };

  return (
    <div className="min-h-screen p-6">
      <h2 className="text-2xl font-bold mb-4">Mensagens</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="col-span-1">
          <div className="card">
            <h3 className="font-semibold mb-2">Conversas</h3>
            <ul className="space-y-2">
              {convos.map(c => (
                <li key={c.id} className="p-2 rounded hover:bg-gray-800">{c.text}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-span-2">
          <div className="card">
            <div className="min-h-[300px]">Selecione uma conversa</div>
            <div className="mt-4 flex gap-2">
              <input value={text} onChange={e => setText(e.target.value)} className="input" placeholder="Escreva uma mensagem..." />
              <button onClick={send} className="btn-primary">Enviar</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
