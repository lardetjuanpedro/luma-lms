"use client";

// Per-course chat: serverTimestamp() + onSnapshot for live updates. Access is
// enforced by Firestore rules (enrolled students / course owner / admin).

import { useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { ChatMessage } from "@/types";

export function ChatRoom({ courseId }: { courseId: string }) {
  const t = useTranslations("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const uid = auth.currentUser?.uid;
  const name = auth.currentUser?.displayName ?? auth.currentUser?.email ?? "anonymous";

  useEffect(() => {
    const q = query(
      collection(db, "chats", courseId, "messages"),
      orderBy("createdAt", "asc"),
      limit(100),
    );
    return onSnapshot(q, (snap) =>
      setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as ChatMessage))),
    );
  }, [courseId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send() {
    if (!text.trim()) return;
    await addDoc(collection(db, "chats", courseId, "messages"), {
      courseId,
      authorUid: uid,
      authorName: name,
      text: text.trim(),
      createdAt: serverTimestamp(),
    });
    setText("");
  }

  return (
    <div className="flex h-[420px] flex-col rounded-lg border border-slate-200 bg-white">
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={m.authorUid === uid ? "text-right" : "text-left"}
          >
            <div
              className={
                "inline-block max-w-[80%] rounded-lg px-3 py-2 text-sm " +
                (m.authorUid === uid
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-800")
              }
            >
              <p>{m.text}</p>
              <p
                className={
                  "mt-1 text-[10px] " +
                  (m.authorUid === uid ? "text-brand-100" : "text-slate-400")
                }
              >
                {m.authorName} · {formatDate(m.createdAt)}
              </p>
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex gap-2 border-t border-slate-200 p-3">
        <Input
          placeholder={t("placeholder")}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <Button size="sm" onClick={send}>
          {t("send")}
        </Button>
      </div>
    </div>
  );
}
