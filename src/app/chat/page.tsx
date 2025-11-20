'use client';

import React from 'react';
import { useMatches } from '@/hooks/useMatches';
import { MatchList } from '@/components/chat/MatchList';
import Link from 'next/link';

export default function MatchesPage() {
  const { matches, loading, error } = useMatches();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
            <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
                <h1 className="text-lg font-display font-bold text-gray-900">Matches</h1>
                <Link href="/whispers" className="text-sm text-primary font-medium">
                    Requests
                </Link>
            </div>
        </div>

        <div className="max-w-md mx-auto bg-white min-h-[calc(100vh-3.5rem)]">
            {error && <div className="p-4 text-red-500">Error: {error}</div>}
            <MatchList matches={matches} loading={loading} />
        </div>

      {/* Bottom Nav - Placeholder for now, assuming main layout or nav component exists elsewhere or we replicate it */}
      {/* If there is a shared layout with nav, this part might be redundant or needs adjustment.
          Based on previous phases, there isn't a global layout file visible that includes the nav,
          usually pages implement their own or wrap it.
          Let's check if there is a Nav component to include.
      */}
    </div>
  );
}
