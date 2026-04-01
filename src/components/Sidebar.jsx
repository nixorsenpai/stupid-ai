import React, { useState } from 'react';

export default function Sidebar({
  chats,
  currentChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onRenameChat,
  isOpen,
  onToggle,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const startEdit = (chat) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };

  const saveEdit = (id) => {
    if (editTitle.trim()) {
      onRenameChat(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const handleKeyDown = (e, id) => {
    if (e.key === 'Enter') saveEdit(id);
    if (e.key === 'Escape') setEditingId(null);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`
          fixed md:static top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 border-r dark:border-gray-700
          transform transition-transform duration-200 ease-in-out z-50
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          flex flex-col
        `}
      >
        <div className="p-4 border-b dark:border-gray-700 flex items-center justify-between">
          <h2 className="font-semibold text-gray-800 dark:text-gray-200">Chats</h2>
          <button
            onClick={onNewChat}
            className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-white"
            title="New chat"
          >
            + New
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chats.map(chat => (
            <div
              key={chat.id}
              className={`
                group relative flex items-center justify-between p-2 rounded-md cursor-pointer dark:text-white
                ${chat.id === currentChatId
                  ? 'bg-gray-200 dark:bg-gray-700 dark:text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }
              `}
              onClick={() => onSelectChat(chat.id)}
            >
              {editingId === chat.id ? (
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={() => saveEdit(chat.id)}
                  onKeyDown={(e) => handleKeyDown(e, chat.id)}
                  autoFocus
                  className="flex-1 bg-transparent outline-none text-sm"
                />
              ) : (
                <span className="truncate text-sm">{chat.title}</span>
              )}
              <div className="hidden group-hover:flex items-center space-x-1">
                <button
                  onClick={(e) => { e.stopPropagation(); startEdit(chat); }}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  title="Rename"
                >
                  ✏️
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
                  className="text-gray-500 hover:text-red-600 dark:hover:text-red-400"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-2 border-t dark:border-gray-700 md:hidden">
          <button
            onClick={onToggle}
            className="w-full text-center text-sm text-gray-600 dark:text-gray-400"
          >
            Close
          </button>
        </div>
      </aside>
    </>
  );
}