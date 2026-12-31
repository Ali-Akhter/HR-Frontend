// src/components/chatbot/ChatbotContext.tsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { sendChatMessage } from "../../api/chatbot";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatbotContextValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  send: (text: string) => Promise<void>;
  clear: () => void;
}

const ChatbotContext = createContext<ChatbotContextValue | undefined>(undefined);

const STORAGE_KEY = "hr_chatbot_messages";

function loadInitialMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(messages: ChatMessage[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // storage full or unavailable — ignore
  }
}

export function ChatbotProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(loadInitialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((v) => !v), []);

  const clear = useCallback(() => {
    setMessages([]);
    setError(null);
    persist([]);
  }, []);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isLoading) return;

      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
      };

      setMessages((prev) => {
        const next = [...prev, userMsg];
        persist(next);
        return next;
      });
      setIsLoading(true);
      setError(null);

      try {
        const reply = await sendChatMessage(trimmed);
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
        };
        setMessages((prev) => {
          const next = [...prev, assistantMsg];
          persist(next);
          return next;
        });
      } catch (err: unknown) {
        let message = "Something went wrong. Please try again.";
        if (err && typeof err === "object" && "response" in err) {
          const resp = (err as { response?: { data?: { error?: string }; status?: number } }).response;
          if (resp?.data?.error) message = resp.data.error;
          else if (resp?.status === 401) message = "Your session expired. Please log in again.";
          else if (resp?.status === 429) message = "Too many requests. Please try again shortly.";
        }
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading]
  );

  const value = useMemo<ChatbotContextValue>(
    () => ({
      isOpen,
      open,
      close,
      toggle,
      messages,
      isLoading,
      error,
      send,
      clear,
    }),
    [isOpen, open, close, toggle, messages, isLoading, error, send, clear]
  );

  return <ChatbotContext.Provider value={value}>{children}</ChatbotContext.Provider>;
}

export function useChatbot() {
  const ctx = useContext(ChatbotContext);
  if (!ctx) throw new Error("useChatbot must be used inside ChatbotProvider");
  return ctx;
}