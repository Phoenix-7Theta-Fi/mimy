import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc,
  getDoc
} from "firebase/firestore";
import { db } from "./firebase";
import { uploadChatImage } from "./storage";
import { Message } from "@/types";

export const sendMessage = async (
  matchId: string,
  senderId: string,
  text: string | null,
  imageFile: File | null
): Promise<void> => {
  try {
    if (!text && !imageFile) {
      throw new Error("Message must contain text or image");
    }

    let imageUrl = null;
    if (imageFile) {
      imageUrl = await uploadChatImage(matchId, imageFile);
    }

    const messageData: Partial<Message> = {
      matchId,
      senderId,
      type: imageFile ? 'image' : 'text',
      createdAt: Date.now(), // Use client timestamp for optimistic UI or serverTimestamp for consistency
    };

    if (text) messageData.text = text;
    if (imageUrl) messageData.imageUrl = imageUrl;

    // Add message to subcollection
    const messagesRef = collection(db, 'matches', matchId, 'messages');
    await addDoc(messagesRef, messageData);

    // Update match document with last message info
    const matchRef = doc(db, 'matches', matchId);
    await updateDoc(matchRef, {
      lastMessage: text || (imageFile ? '📷 Image' : ''),
      lastMessageAt: Date.now()
    });

  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};

export const getMatchDetails = async (matchId: string) => {
    try {
        const docRef = doc(db, 'matches', matchId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data();
        }
        return null;
    } catch (error) {
        console.error("Error getting match details:", error);
        throw error;
    }
}
