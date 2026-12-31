// src/components/chatbot/ChatbotDrawer.tsx
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { useChatbot } from "./ChatbotContext";
import ChatMessage from "./ChatMessage";

const DRAWER_WIDTH = 420;

export default function ChatbotDrawer() {
  const { isOpen, close, messages, isLoading, error, send, clear } = useChatbot();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    await send(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={close}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", sm: DRAWER_WIDTH },
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <SmartToyIcon color="primary" />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            HR Assistant
          </Typography>
        </Box>
        <Box>
          <IconButton
            size="small"
            aria-label="clear conversation"
            onClick={clear}
            disabled={messages.length === 0 || isLoading}
          >
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" aria-label="close chatbot" onClick={close}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Toolbar>
      <Divider />

      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          overflowY: "auto",
          p: 2,
          bgcolor: "grey.50",
        }}
      >
        {messages.length === 0 && !isLoading && (
          <Box sx={{ textAlign: "center", color: "text.secondary", mt: 4 }}>
            <SmartToyIcon sx={{ fontSize: 48, opacity: 0.4 }} />
            <Typography variant="body2" sx={{ mt: 1 }}>
              Ask me about employees. For example:
            </Typography>
            <Typography variant="caption" sx={{ display: "block", mt: 1 }}>
              "Show employee 1234"
            </Typography>
            <Typography variant="caption" sx={{ display: "block" }}>
              "Change employee 1234 phone to 03001234567"
            </Typography>
            <Typography variant="caption" sx={{ display: "block" }}>
              "Find Ahmed"
            </Typography>
          </Box>
        )}

        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} />
        ))}

        {isLoading && (
          <Box sx={{ display: "flex", justifyContent: "flex-start", mb: 1.5 }}>
            <CircularProgress size={20} />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {error}
          </Alert>
        )}
      </Box>

      <Divider />
      <Box sx={{ p: 1.5, display: "flex", gap: 1, alignItems: "flex-end" }}>
        <TextField
          fullWidth
          multiline
          maxRows={4}
          size="small"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
        />
        <Button
          variant="contained"
          onClick={() => void handleSend()}
          disabled={isLoading || !input.trim()}
          sx={{ minWidth: 0, px: 2, height: 40 }}
        >
          <SendIcon fontSize="small" />
        </Button>
      </Box>
    </Drawer>
  );
}