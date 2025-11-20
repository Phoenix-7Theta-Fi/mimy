import React from 'react';
import Link from 'next/link';
import { MatchWithUser } from '@/types';

interface MatchListProps {
  matches: MatchWithUser[];
  loading: boolean;
}

export const MatchList: React.FC<MatchListProps> = ({ matches, loading }) => {
  if (loading) {
    return <div className="p-4 text-center text-gray-500">Loading matches...</div>;
  }

  if (matches.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg text-gray-600 mb-2">No matches yet.</p>
        <p className="text-sm text-gray-400">Keep sending whispers!</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
      {matches.map((match) => (
        <Link href={`/chat/${match.id}`} key={match.id} className="block hover:bg-gray-50 transition-colors">
          <div className="flex items-center p-4">
            <div className="relative">
              <img
                src={match.otherUser?.photoURLs?.[0] || '/placeholder.png'}
                alt={match.otherUser?.displayName}
                className="w-12 h-12 rounded-full object-cover border border-gray-200"
              />
              {/* Online status indicator could go here */}
            </div>
            <div className="ml-4 flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <h3 className="text-base font-medium text-gray-900 truncate">
                  {match.otherUser?.displayName || 'Unknown User'}
                </h3>
                <span className="text-xs text-gray-400">
                  {match.lastMessageAt ? new Date(match.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                </span>
              </div>
              <p className="text-sm text-gray-500 truncate">
                {match.lastMessage || 'Start a conversation!'}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};
