"use client";

// Real-time course forum: threads + posts, live via Firestore onSnapshot.
// Access is gated by Firestore rules (enrolled students / owner / admin).

import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";
import { useTranslations } from "next-intl";
import type { ForumPost, ForumThread } from "@/types";

export function ForumThreads({ courseId }: { courseId: string }) {
  const t = useTranslations("forum");
  const [threads, setThreads] = useState<ForumThread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const uid = auth.currentUser?.uid;
  const name = auth.currentUser?.displayName ?? auth.currentUser?.email ?? "anonymous";

  useEffect(() => {
    const q = query(
      collection(db, "courses", courseId, "forums"),
      orderBy("lastPostAt", "desc"),
    );
    return onSnapshot(q, (snap) =>
      setThreads(snap.docs.map((d) => ({ id: d.id, ...d.data() } as ForumThread))),
    );
  }, [courseId]);

  useEffect(() => {
    if (!activeId) return;
    const q = query(
      collection(db, "courses", courseId, "forums", activeId, "posts"),
      orderBy("createdAt", "asc"),
    );
    return onSnapshot(q, (snap) =>
      setPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() } as ForumPost))),
    );
  }, [courseId, activeId]);

  async function createThread() {
    if (!title.trim()) return;
    await addDoc(collection(db, "courses", courseId, "forums"), {
      courseId,
      title: title.trim(),
      authorUid: uid,
      authorName: name,
      createdAt: serverTimestamp(),
      lastPostAt: serverTimestamp(),
    });
    setTitle("");
  }

  async function createPost() {
    if (!activeId || !body.trim()) return;
    await addDoc(collection(db, "courses", courseId, "forums", activeId, "posts"), {
      threadId: activeId,
      authorUid: uid,
      authorName: name,
      body: body.trim(),
      createdAt: serverTimestamp(),
    });
    setBody("");
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder={t("threadTitle")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Button size="sm" onClick={createThread}>
          {t("newThread")}
        </Button>
      </div>

      {threads.length === 0 ? (
        <p className="text-sm text-slate-500">{t("empty")}</p>
      ) : (
        <ul className="space-y-2">
          {threads.map((thread) => (
            <li key={thread.id}>
              <button
                onClick={() => setActiveId(activeId === thread.id ? null : thread.id)}
                className="w-full rounded-md border border-slate-200 bg-white px-4 py-3 text-left hover:bg-slate-50"
              >
                <span className="font-medium text-slate-900">{thread.title}</span>
                <span className="block text-xs text-slate-400">
                  {thread.authorName} · {formatDate(thread.createdAt)}
                </span>
              </button>

              {activeId === thread.id && (
                <div className="mt-2 space-y-2 border-l-2 border-brand-200 pl-4">
                  {posts.map((post) => (
                    <div key={post.id} className="rounded-md bg-slate-50 p-3">
                      <p className="text-sm text-slate-700">{post.body}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {post.authorName} · {formatDate(post.createdAt)}
                      </p>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Textarea
                      rows={2}
                      placeholder={t("reply")}
                      value={body}
                      onChange={(e) => setBody(e.target.value)}
                    />
                    <Button size="sm" onClick={createPost}>
                      {t("post")}
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
