import { useState, useEffect, useRef } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Match, UserProfile, MatchWithUser } from '@/types';

export const useMatches = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Use refs to hold the latest state of raw matches from each listener
  // to avoid closure staleness and race conditions during the merge.
  const matchesARef = useRef<Match[]>([]);
  const matchesBRef = useRef<Match[]>([]);

  useEffect(() => {
    if (!user) {
      setMatches([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const q1 = query(
      collection(db, 'matches'),
      where('userAId', '==', user.uid),
      where('status', '==', 'active')
    );

    const q2 = query(
      collection(db, 'matches'),
      where('userBId', '==', user.uid),
      where('status', '==', 'active')
    );

    const updateMatches = async () => {
      const allMatches = [...matchesARef.current, ...matchesBRef.current];

      // Sort by last message time or created time descending
      allMatches.sort((a, b) => {
        const timeA = a.lastMessageAt || a.createdAt;
        const timeB = b.lastMessageAt || b.createdAt;
        return timeB - timeA;
      });

      // Fetch user profiles for the "other" user
      // Note: In a real app, we would cache these profiles or listen to them to avoid re-fetching constantly.
      const enrichedMatches = await Promise.all(allMatches.map(async (m) => {
        const otherUserId = m.userAId === user.uid ? m.userBId : m.userAId;
        try {
            const userDoc = await getDoc(doc(db, 'users', otherUserId));
            return {
                ...m,
                otherUser: userDoc.exists() ? (userDoc.data() as UserProfile) : null
            };
        } catch (e) {
            console.error("Failed to fetch user profile for match", m.id, e);
            return { ...m, otherUser: null };
        }
      }));

      setMatches(enrichedMatches);
      setLoading(false);
    };

    const unsubscribe1 = onSnapshot(q1, (snapshot) => {
      matchesARef.current = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Match));
      updateMatches();
    }, (err) => {
      console.error("Error fetching matches (A):", err);
      setError(err.message);
    });

    const unsubscribe2 = onSnapshot(q2, (snapshot) => {
      matchesBRef.current = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Match));
      updateMatches();
    }, (err) => {
      console.error("Error fetching matches (B):", err);
      setError(err.message);
    });

    return () => {
      unsubscribe1();
      unsubscribe2();
    };
  }, [user]);

  return { matches, loading, error };
};
