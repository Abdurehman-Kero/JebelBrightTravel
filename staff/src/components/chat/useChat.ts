"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getJson, postJson, requestJson, uploadChatFile } from "@/components/auth/api";
import { firstUnreadId, mergeMessages, previewFile } from "./chat-format";
import type { ChatMessage, ChatPerson, ChatPinned, SendFileOptions, SendFileResult } from "./types";
import { setChatUnread } from "./unread-store";

const EVERY_MS = 4000;
type Page = { hasMore: boolean; pinned?: ChatPinned | null; messages: ChatMessage[] };
export type Conversation = { id: string; loading: boolean; failed: boolean; hasMore: boolean; messages: ChatMessage[]; unreadFrom: string | null; pinned: ChatPinned | null };

/**
 * The state of the Chat screen: the people (last message, unread, who is online) and the open conversation, read again every few seconds while the
 * tab is visible (and at once when it comes back), plus sending and "mark as read". Everything a read returns replaces what the screen has, so two
 * browsers of the same person, and the person on the other side, always agree with the API.
 */
export function useChat(initialPeople: ChatPerson[], openId: string | null) {
  const [people, setPeople] = useState(initialPeople);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const open = useRef(openId);
  const shown = useRef<Conversation | null>(null);
  useEffect(() => {
    shown.current = conversation;
  }, [conversation]);
  const counter = useRef(0);

  const loadPeople = useCallback(async () => {
    const result = await getJson<ChatPerson[]>("/api/staff/chat/people");
    if (result.kind !== "ok" || !Array.isArray(result.data)) return;
    setNow(Date.now());
    setPeople(result.data);
  }, []);

  const markRead = useCallback(async (id: string) => {
    const result = await postJson("/api/staff/chat/people/" + id + "/read");
    if (result.kind !== "ok") return;
    setPeople((list) => list.map((person) => (person.id === id ? { ...person, unread: 0 } : person)));
  }, []);

  // The badge in the navigation always shows what this screen knows.
  useEffect(() => {
    setChatUnread(people.reduce((sum, person) => sum + person.unread, 0));
  }, [people]);

  /** Reads the newest page of the open conversation; the first read of a conversation also remembers where its unread messages start. */
  const loadMessages = useCallback(
    async (id: string, first: boolean) => {
      const result = await getJson<Page>(`/api/staff/chat/people/${id}/messages`);
      if (open.current !== id) return; // they moved to someone else while this was on its way
      if (result.kind !== "ok" || !Array.isArray(result.data?.messages)) {
        if (first) setConversation({ id, loading: false, failed: true, hasMore: false, messages: [], unreadFrom: null, pinned: null });
        return;
      }
      const { messages, hasMore } = result.data;
      const pinned = result.data.pinned ?? null;
      setConversation((c) => {
        if (first) return { id, loading: false, failed: false, hasMore, messages, unreadFrom: firstUnreadId(messages), pinned };
        if (!c || c.id !== id) return c;
        return { ...c, loading: false, failed: false, pinned, messages: mergeMessages(c.messages, messages) };
      });
      if (messages.some((message) => !message.mine && !message.read)) void markRead(id);
    },
    [markRead],
  );

  // Opening someone: read their conversation (until it arrives, `conversation` below is the "loading" one).
  useEffect(() => {
    open.current = openId;
    if (!openId) return;
    const read = setTimeout(() => void loadMessages(openId, true), 0);
    return () => clearTimeout(read);
  }, [openId, loadMessages]);

  // The timer: people and the open conversation, only while the tab can be seen.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      void loadPeople();
      if (open.current) void loadMessages(open.current, false);
    };
    const first = setTimeout(tick, 0); // the first look, which also gives the screen its clock
    const timer = setInterval(tick, EVERY_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [loadPeople, loadMessages]);

  /** Shows the message at once, sends it, and swaps in the saved one. Returns false when it could not be sent, so the text can be given back. */
  const send = useCallback(
    async (id: string, body: string, replyTo: ChatMessage | null): Promise<boolean> => {
      const tempId = `sending-${(counter.current += 1)}`;
      const local: ChatMessage = { id: tempId, mine: true, body, createdAt: new Date().toISOString(), read: false, pending: true, edited: false, pinned: false, forwardedFrom: null, attachment: null, replyTo: replyTo ? { id: replyTo.id, mine: replyTo.mine, body: replyTo.body, attachment: previewFile(replyTo.attachment) } : null };
      setConversation((c) => (c && c.id === id ? { ...c, messages: [...c.messages, local] } : c));
      const result = await postJson<ChatMessage>(`/api/staff/chat/people/${id}/messages`, { body, ...(replyTo && !replyTo.pending ? { replyToId: replyTo.id } : {}) });
      setConversation((c) => {
        if (!c || c.id !== id) return c;
        const rest = c.messages.filter((message) => message.id !== tempId);
        if (result.kind !== "ok") return { ...c, messages: rest };
        return { ...c, messages: rest.some((message) => message.id === result.data.id) ? rest : [...rest, result.data] };
      });
      if (result.kind === "ok") void loadPeople();
      return result.kind === "ok";
    },
    [loadPeople],
  );

  /** Shows a file or a voice note at once (not yet openable), sends it, and swaps in the saved message. Says what went wrong when it could not be sent. */
  const sendFile = useCallback(
    async (id: string, file: File, options: SendFileOptions): Promise<SendFileResult> => {
      const { replyTo } = options;
      const tempId = `sending-${(counter.current += 1)}`;
      const local: ChatMessage = {
        id: tempId, mine: true, body: options.caption, createdAt: new Date().toISOString(), read: false, pending: true, edited: false, pinned: false, forwardedFrom: null,
        attachment: { kind: options.kind, name: file.name, mime: file.type, size: file.size, seconds: options.seconds ?? null, image: false },
        replyTo: replyTo ? { id: replyTo.id, mine: replyTo.mine, body: replyTo.body, attachment: previewFile(replyTo.attachment) } : null,
      };
      setConversation((c) => (c && c.id === id ? { ...c, messages: [...c.messages, local] } : c));
      const result = await uploadChatFile(id, file, { kind: options.kind, seconds: options.seconds, caption: options.caption, ...(replyTo && !replyTo.pending ? { replyToId: replyTo.id } : {}) });
      const saved = result.kind === "ok" ? (result.data as ChatMessage) : null;
      setConversation((c) => {
        if (!c || c.id !== id) return c;
        const rest = c.messages.filter((message) => message.id !== tempId);
        if (!saved) return { ...c, messages: rest };
        return { ...c, messages: rest.some((message) => message.id === saved.id) ? rest : [...rest, saved] };
      });
      if (saved) {
        void loadPeople();
        return "ok";
      }
      if (result.kind === "error" && result.status === 413) return "too_big";
      if (result.kind === "error" && result.code === "unsupported_file") return "unsupported";
      return "failed";
    },
    [loadPeople],
  );

  /** Reads the page of messages before the oldest one on the screen. */
  const loadOlder = useCallback(async (id: string) => {
    const oldest = shown.current?.messages.find((message) => !message.pending);
    if (!oldest) return;
    const result = await getJson<Page>(`/api/staff/chat/people/${id}/messages?before=${oldest.id}`);
    if (result.kind !== "ok" || !Array.isArray(result.data?.messages)) return;
    const { messages, hasMore } = result.data;
    setConversation((c) => (c && c.id === id ? { ...c, hasMore, messages: [...messages, ...c.messages] } : c));
  }, []);

  /** Reads older pages until the message is on the screen (the pinned one, or one a reply quotes). Returns false when it is not in this conversation any more. */
  const loadUntil = useCallback(async (id: string, target: string): Promise<boolean> => {
    let current = shown.current;
    for (let pages = 0; pages < 30; pages += 1) {
      if (!current || current.id !== id) return false;
      if (current.messages.some((message) => message.id === target)) return true;
      const oldest = current.messages.find((message) => !message.pending);
      if (!oldest || !current.hasMore) return false;
      const result = await getJson<Page>(`/api/staff/chat/people/${id}/messages?before=${oldest.id}`);
      if (result.kind !== "ok" || !Array.isArray(result.data?.messages)) return false;
      const page = result.data;
      current = { ...current, hasMore: page.hasMore, messages: [...page.messages, ...current.messages] };
      setConversation((c) => (c && c.id === id ? { ...c, hasMore: page.hasMore, messages: [...page.messages, ...c.messages] } : c));
    }
    return false;
  }, []);

  /** Saves the new text of a message I wrote. */
  const edit = useCallback(
    async (id: string, message: ChatMessage, body: string): Promise<boolean> => {
      const result = await requestJson<ChatMessage>("PATCH", `/api/staff/chat/messages/${message.id}`, { body });
      if (result.kind !== "ok") return false;
      setConversation((c) => (c && c.id === id ? { ...c, messages: c.messages.map((m) => (m.id === message.id ? result.data : m)) } : c));
      void loadPeople();
      return true;
    },
    [loadPeople],
  );

  /** Deletes one message: on my side only (`me`) or for both (`everyone`, my own messages). */
  const remove = useCallback(
    async (id: string, message: ChatMessage, scope: "me" | "everyone"): Promise<boolean> => {
      const result = await requestJson("DELETE", `/api/staff/chat/messages/${message.id}?for=${scope}`);
      if (result.kind !== "ok") return false;
      setConversation((c) => (c && c.id === id ? { ...c, pinned: c.pinned?.id === message.id ? null : c.pinned, messages: c.messages.filter((m) => m.id !== message.id) } : c));
      void loadPeople();
      return true;
    },
    [loadPeople],
  );

  /** Clears the whole conversation on my side, and on theirs too when asked. */
  const clear = useCallback(
    async (id: string, alsoThem: boolean): Promise<boolean> => {
      const result = await requestJson("DELETE", `/api/staff/chat/people/${id}/messages?alsoThem=${alsoThem}`);
      if (result.kind !== "ok") return false;
      setConversation((c) => (c && c.id === id ? { ...c, hasMore: false, pinned: null, unreadFrom: null, messages: [] } : c));
      void loadPeople();
      return true;
    },
    [loadPeople],
  );

  /** Pins a message to the top of the conversation, or takes the pin off. */
  const pin = useCallback(
    async (id: string, messageId: string, on: boolean): Promise<boolean> => {
      const result = await requestJson(on ? "POST" : "DELETE", `/api/staff/chat/messages/${messageId}/pin`);
      if (result.kind !== "ok") return false;
      await loadMessages(id, false);
      return true;
    },
    [loadMessages],
  );

  /** Sends a copy of a message to someone else. */
  const forward = useCallback(
    async (messageId: string, toId: string): Promise<boolean> => {
      const result = await postJson(`/api/staff/chat/people/${toId}/forward`, { messageId });
      if (result.kind !== "ok") return false;
      void loadPeople();
      return true;
    },
    [loadPeople],
  );

  // Someone just opened: show an empty "loading" conversation at once, and the real one when it has been read.
  const current = openId ? (conversation && conversation.id === openId ? conversation : ({ id: openId, loading: true, failed: false, hasMore: false, messages: [], unreadFrom: null, pinned: null } satisfies Conversation)) : null;
  return { people, conversation: current, now, send, sendFile, loadOlder, loadUntil, edit, remove, clear, pin, forward };
}
