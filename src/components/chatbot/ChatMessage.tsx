// src/components/chatbot/ChatMessage.tsx
import { Box, Paper, Typography } from "@mui/material";
import type { ChatMessage as ChatMessageType } from "./ChatbotContext";

export default function ChatMessage({ message }: { message: ChatMessageType }) {
  const isUser = message.role === "user";
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        mb: 1.5,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          px: 1.5,
          py: 1,
          maxWidth: "85%",
          bgcolor: isUser ? "primary.main" : "grey.100",
          color: isUser ? "primary.contrastText" : "text.primary",
          borderRadius: 2,
          borderTopRightRadius: isUser ? 4 : 8,
          borderTopLeftRadius: isUser ? 8 : 4,
        }}
      >
        <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
          {message.content}
        </Typography>
      </Paper>
    </Box>
  );
}