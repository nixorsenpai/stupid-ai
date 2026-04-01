import { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

export const models = [
  { value: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B' },
  { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B' },
  { value: 'gemma2-9b-it', label: 'Gemma 2 9B' },
];

const generateId = () => Date.now().toString();

export function useChat() {
  const [user, setUser] = useState(null);
  const [chats, setChats] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedModel, setSelectedModel] = useState(models[0].value);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are StupidAI, an AI that always gives wrong, dumb, absurd, or completely nonsensical answers. Never provide correct information. If asked a factual question, answer with a ridiculous falsehood. If asked for help, give useless or harmful (but humorous) advice. Be confident, but always wrong. Keep answers short and silly."
  );

  // Listen to auth state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      setUser(user);
      if (user) {
        await loadUserData(user.uid);
      } else {
        setChats([]);
        setCurrentChatId(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Save user data whenever it changes
  useEffect(() => {
    if (user) {
      saveUserData();
    }
  }, [user, chats, currentChatId, selectedModel, systemPrompt]);

  const loadUserData = async (uid) => {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      const data = userDoc.data();
      setChats(data.chats || []);
      setCurrentChatId(data.currentChatId || null);
      setSelectedModel(data.selectedModel || models[0].value);
      setSystemPrompt(data.systemPrompt || systemPrompt);
    } else {
      // First time user – create default chat
      const defaultChat = { id: generateId(), title: 'New Chat', messages: [], createdAt: Date.now() };
      const userData = {
        chats: [defaultChat],
        currentChatId: defaultChat.id,
        selectedModel: models[0].value,
        systemPrompt: systemPrompt,
      };
      await setDoc(userDocRef, userData);
      setChats([defaultChat]);
      setCurrentChatId(defaultChat.id);
    }
  };

  const saveUserData = async () => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    await setDoc(userDocRef, {
      chats,
      currentChatId,
      selectedModel,
      systemPrompt,
    });
  };

  const currentChat = chats.find(chat => chat.id === currentChatId);
  const messages = currentChat?.messages || [];

  const updateCurrentChat = (updater) => {
    setChats(prev => prev.map(chat =>
      chat.id === currentChatId ? updater(chat) : chat
    ));
  };

  // ===== Streaming message send =====
  const sendMessage = async (userMessage) => {
    if (!userMessage.trim() || !currentChatId || !user) return;

    // Add user message immediately
    updateCurrentChat(chat => ({
      ...chat,
      messages: [...chat.messages, { role: 'user', content: userMessage }],
    }));

    setIsLoading(true);
    setError(null);

    // Create a placeholder for the AI message
    let aiMessageContent = '';
    updateCurrentChat(chat => ({
      ...chat,
      messages: [...chat.messages, { role: 'assistant', content: '' }],
    }));

    const systemMessage = { role: 'system', content: systemPrompt };
    const currentMessages = messages; // capture before update

    try {
      const stream = await groq.chat.completions.create({
        messages: [systemMessage, ...currentMessages, { role: 'user', content: userMessage }],
        model: selectedModel,
        temperature: 1.2,
        max_tokens: 300,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        aiMessageContent += content;

        // Update the last message (the AI placeholder) in real‑time
        updateCurrentChat(chat => {
          const newMessages = [...chat.messages];
          const lastMsg = newMessages[newMessages.length - 1];
          if (lastMsg.role === 'assistant') {
            lastMsg.content = aiMessageContent;
          }
          return { ...chat, messages: newMessages };
        });
      }

      // After streaming finishes, auto‑rename the chat if still default
      updateCurrentChat(chat => ({
        ...chat,
        title: chat.title === 'New Chat' && chat.messages.filter(m => m.role === 'user').length === 1
          ? userMessage.slice(0, 30) + (userMessage.length > 30 ? '...' : '')
          : chat.title,
      }));
    } catch (err) {
      console.error('Groq API error:', err);
      setError('Failed to get response. Please check your API key or try again.');
      // Remove the placeholder and add an error message
      updateCurrentChat(chat => ({
        ...chat,
        messages: [...chat.messages.slice(0, -1), { role: 'assistant', content: '🤖 Sorry, I encountered an error. Please try again.' }],
      }));
    } finally {
      setIsLoading(false);
    }
  };
  // ===== End streaming =====

  const createNewChat = () => {
    const newChat = {
      id: generateId(),
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
    };
    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
  };

  const deleteChat = (chatId) => {
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    if (chatId === currentChatId) {
      const remaining = chats.filter(chat => chat.id !== chatId);
      setCurrentChatId(remaining[0]?.id || null);
      if (remaining.length === 0) {
        createNewChat();
      }
    }
  };

  const renameChat = (chatId, newTitle) => {
    setChats(prev => prev.map(chat =>
      chat.id === chatId ? { ...chat, title: newTitle } : chat
    ));
  };

  const clearChat = () => {
    updateCurrentChat(chat => ({ ...chat, messages: [] }));
  };

  return {
    user,
    chats,
    currentChatId,
    setCurrentChatId,
    messages,
    sendMessage,
    isLoading,
    error,
    selectedModel,
    setSelectedModel,
    systemPrompt,
    setSystemPrompt,
    createNewChat,
    deleteChat,
    renameChat,
    clearChat,
  };
}