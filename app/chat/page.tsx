"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthProvider';
import { db } from '@/lib/firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  getDocs,
  or,
  and
} from 'firebase/firestore';
import DashboardLayout from '@/components/DashboardLayout';
import toast from 'react-hot-toast';
import { FaPaperPlane, FaUser } from 'react-icons/fa';

type Message = {
  id: string;
  text: string;
  fromId: string;
  toId: string;
  createdAt: string;
  read?: boolean;
};

type ChatUser = {
  uid: string;
  name?: string;
  email?: string;
  role?: string;
};

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);

  // Load available users to chat with
  useEffect(() => {
    async function loadUsers() {
      if (!user || !db) return;
      try {
        const q = query(
          collection(db, 'users'), 
          where('role', '==', user.role === 'teacher' ? 'student' : 'teacher')
        );
        const snaps = await getDocs(q);
        const userList = snaps.docs.map(d => ({ uid: d.id, ...(d.data() as any) }));
        setUsers(userList);
        if (userList.length > 0) {
          setSelectedUserId(userList[0].uid);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadUsers();
  }, [user]);

  // Load messages between user and selected user
  useEffect(() => {
    if (!user || !selectedUserId || !db) return;
    
    setLoading(true);
    const q = query(
      collection(db, 'messages'),
      or(
        and(where('fromId', '==', user.uid), where('toId', '==', selectedUserId)),
        and(where('fromId', '==', selectedUserId), where('toId', '==', user.uid))
      ),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messageList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as any)
      }));
      setMessages(messageList);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, selectedUserId]);

  const sendMessage = async () => {
    if (!user || !selectedUserId || !newMessage.trim() || !db) return;

    try {
      await addDoc(collection(db, 'messages'), {
        text: newMessage.trim(),
        fromId: user.uid,
        toId: selectedUserId,
        createdAt: new Date().toISOString(),
        read: false
      });
      setNewMessage('');
      toast.success('Mensagem enviada!');
    } catch (e) {
      console.error(e);
      toast.error('Erro ao enviar mensagem');
    }
  };

  const selectedUser = users.find(u => u.uid === selectedUserId);

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-6rem)] flex">
        {/* Users List */}
        <div className="w-80 bg-gymGray p-4 border-r border-gray-700">
          <h3 className="font-semibold mb-4">
            {user?.role === 'teacher' ? 'Alunos' : 'Professores'}
          </h3>
          <div className="space-y-2">
            {users.map(chatUser => (
              <button
                key={chatUser.uid}
                onClick={() => setSelectedUserId(chatUser.uid)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition ${
                  selectedUserId === chatUser.uid 
                    ? 'bg-lime-500 text-black' 
                    : 'hover:bg-gray-700'
                }`}
              >
                <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                  <FaUser />
                </div>
                <div className="text-left">
                  <div className="font-medium">
                    {chatUser.name || chatUser.email?.split('@')[0] || 'Usuário'}
                  </div>
                  <div className="text-xs opacity-70">
                    {chatUser.email}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="bg-gymGray p-4 border-b border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                    <FaUser />
                  </div>
                  <div>
                    <div className="font-semibold">
                      {selectedUser.name || selectedUser.email?.split('@')[0]}
                    </div>
                    <div className="text-xs text-gray-400">{selectedUser.email}</div>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                  <div className="text-center text-gray-400">Carregando mensagens...</div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-gray-400">
                    Nenhuma mensagem ainda. Inicie a conversa!
                  </div>
                ) : (
                  messages.map(message => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.fromId === user?.uid ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.fromId === user?.uid
                            ? 'bg-lime-500 text-black'
                            : 'bg-gray-700 text-white'
                        }`}
                      >
                        <p>{message.text}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(message.createdAt).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              <div className="bg-gymGray p-4 border-t border-gray-700">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    className="flex-1 input"
                    placeholder="Digite sua mensagem..."
                  />
                  <button
                    onClick={sendMessage}
                    className="px-4 py-2 bg-lime-500 text-black rounded-lg hover:bg-lime-600 transition"
                  >
                    <FaPaperPlane />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              Selecione um usuário para iniciar a conversa
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}