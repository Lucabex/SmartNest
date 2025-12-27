// services/chatService.ts
import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { db } from "../firebaseConfig";

export type ChatMessage = {
  messageId: string;
  familyId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: any;      
  readBy: string[];
};

// Send a new message
export async function sendMessage(
  familyId: string,
  senderId: string,
  senderName: string,
  text: string
) {
  if (!text.trim()) return;

  await addDoc(collection(db, `families/${familyId}/messages`), {
    familyId,
    senderId,
    senderName,
    text: text.trim(),
    timestamp: serverTimestamp(),
    readBy: [senderId],
  });
}

// Subscribe to messages in real time
export function subscribeToMessages(
  familyId: string,
  callback: (messages: ChatMessage[]) => void
) {
  const q = query(
    collection(db, `families/${familyId}/messages`),
    orderBy("timestamp", "asc")
  );

  const unsubscribe = onSnapshot(q, (snap) => {
    const msgs: ChatMessage[] = snap.docs.map((d) => ({
      messageId: d.id,
      ...(d.data() as any),
    }));
    callback(msgs);
  });

  return unsubscribe;
}

// Mark a single message as read by a member
export async function markMessageAsRead(
  familyId: string,
  messageId: string,
  memberId: string
) {
  const ref = doc(db, `families/${familyId}/messages/${messageId}`);
  await updateDoc(ref, {
    readBy: arrayUnion(memberId),
  });
}
