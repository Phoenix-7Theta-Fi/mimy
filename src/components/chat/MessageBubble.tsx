import React from 'react';
import { Message } from '@/types';
import { useAuth } from '@/context/AuthContext';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const { user } = useAuth();
  const isMe = message.senderId === user?.uid;

  return (
    <div className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${
        isMe
          ? 'bg-primary text-white rounded-br-none'
          : 'bg-gray-100 text-gray-800 rounded-bl-none'
      }`}>
        {message.type === 'image' && message.imageUrl && (
          <img
            src={message.imageUrl}
            alt="Sent image"
            className="rounded-lg max-h-60 object-cover mb-1"
          />
        )}
        {message.text && (
          <p className="text-sm leading-relaxed break-words">{message.text}</p>
        )}
        <span className={`text-[10px] block mt-1 text-right ${isMe ? 'text-white/70' : 'text-gray-400'}`}>
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};
