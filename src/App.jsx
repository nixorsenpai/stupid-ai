import React, { useState, useEffect, useRef } from 'react';
import { useChat, models } from './hooks/useChat';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';
import Sidebar from './components/Sidebar';
import MessageInput from './components/MessageInput';
import TypingIndicator from './components/TypingIndicator';
import SettingsModal from './components/SettingsModal';
import VoiceButton from './components/VoiceButton';
import Auth from './components/Auth';

function App() {
    const messagesEndRef = useRef(null);

  const {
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
  } = useChat();

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  const scrollToBottom = () => {
    const container = document.getElementById('message-container');
    if (container) container.scrollTop = container.scrollHeight;
  };

  // If not logged in, show Auth
  if (!user) {
    return <Auth />;
  }

  // If no current chat (should not happen), create one
  if (!currentChatId && chats.length > 0) {
    setCurrentChatId(chats[0].id);
    return null;
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar
        chats={chats}
        currentChatId={currentChatId}
        onSelectChat={(id) => {
          setCurrentChatId(id);
          setSidebarOpen(false);
        }}
        onNewChat={createNewChat}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex-1 flex flex-col">
        <header className="border-b dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            ☰
          </button>
          <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-100">🤪 StupidAI</h1>
          <div className="flex items-center space-x-2">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {models.map(model => (
                <option key={model.value} value={model.value}>{model.label}</option>
              ))}
            </select>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
              title="System Prompt"
            >
              ⚙️
            </button>
            <button
              onClick={clearChat}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
              title="Clear current chat"
            >
              🗑️
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
            <button
              onClick={() => signOut(auth)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
              title="Logout"
            >
              🚪
            </button>
          </div>
        </header>

        {/* Messages (same as before) */}
        {/* <div
          id="message-container"
          className="flex-1 overflow-y-auto p-4 space-y-4"
          onScroll={(e) => setShowScrollButton(e.target.scrollTop < e.target.scrollHeight - e.target.clientHeight - 100)}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={"flex " + (msg.role === 'user' ? 'justify-end' : 'justify-start')}
            >
              <div
                className={"max-w-[70%] rounded-2xl px-4 py-2 " + (
                  msg.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-100'
                )}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-200 dark:bg-gray-700 rounded-2xl px-4 py-2">
                <TypingIndicator />
              </div>
            </div>
          )}
          {error && (
            <div className="text-center text-red-500 text-sm py-2">
              {error}
            </div>
          )}
        </div> */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" id="message-container">
          {messages.map('...')}
          {isLoading && <TypingIndicator />}
          {error && '...'}
          <div ref={messagesEndRef} />
        </div>
        <div className="border-t dark:border-gray-700 p-4">
          <div className="flex space-x-2">
            <VoiceButton onTranscript={sendMessage} />
            <MessageInput onSend={sendMessage} isLoading={isLoading} />
          </div>
        </div>
      </div>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        systemPrompt={systemPrompt}
        setSystemPrompt={setSystemPrompt}
      />
    </div>
  );
}

export default App;