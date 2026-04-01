import React from 'react';

export default function MessageList({ messages }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((msg, idx) => (
        <div
          key={idx}
          className={\lex \\}
        >
          <div
            className={\max-w-[70%] rounded-2xl px-4 py-2 \\}
          >
            {msg.content}
          </div>
        </div>
      ))}
    </div>
  );
}
