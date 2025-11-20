'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { getMatchDetails } from '@/lib/chatService';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile } from '@/types';
import { useAuth } from '@/context/AuthContext';

export default function ChatRoomPage() {
  const { matchId } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!matchId || typeof matchId !== 'string' || !user) return;

      try {
        const matchData = await getMatchDetails(matchId);
        if (!matchData) {
            // Handle invalid match
            router.push('/chat');
            return;
        }

        // Identify the other user
        const otherUserId = matchData.userAId === user.uid ? matchData.userBId : matchData.userAId;
        const userDoc = await getDoc(doc(db, 'users', otherUserId));

        if (userDoc.exists()) {
            setOtherUser(userDoc.data() as UserProfile);
        }
      } catch (error) {
        console.error("Error fetching chat details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [matchId, user, router]);

  if (loading) {
      return <div className="flex h-screen items-center justify-center bg-gray-50">Loading...</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 max-w-md mx-auto shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 flex items-center px-4 h-16 shrink-0 z-10">
        <button
            onClick={() => router.back()}
            className="mr-4 text-gray-500 hover:text-gray-900"
        >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
        </button>

        {otherUser && (
            <div className="flex items-center">
                <img
                    src={otherUser.photoURLs?.[0] || '/placeholder.png'}
                    alt={otherUser.displayName}
                    className="w-10 h-10 rounded-full object-cover border border-gray-100"
                />
                <div className="ml-3">
                    <h2 className="text-base font-bold text-gray-900 leading-none">{otherUser.displayName}</h2>
                    <span className="text-xs text-green-500">Online</span> {/* Placeholder status */}
                </div>
            </div>
        )}
      </div>

      {/* Chat Window */}
      <div className="flex-1 overflow-hidden">
        {matchId && typeof matchId === 'string' && (
            <ChatWindow matchId={matchId} />
        )}
      </div>
    </div>
  );
}
