// src/api/chatbot.ts
import api from "./client";

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  reply: string;
}

export async function sendChatMessage(message: string): Promise<string> {
  const { data } = await api.post<ChatResponse>("/api/v1/chatbot/chat/", {
    message,
  });
  return data.reply;
}