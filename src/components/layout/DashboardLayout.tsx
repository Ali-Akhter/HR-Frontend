// src/components/layout/DashboardLayout.tsx
import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { ChatbotProvider } from "../chatbot/ChatbotContext";
import ChatbotDrawer from "../chatbot/ChatbotDrawer";

export default function DashboardLayout() {
  return (
    <ChatbotProvider>
      <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "grey.50" }}>
        <Sidebar />
        <Box sx={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <Navbar />
          <Box component="main" sx={{ flex: 1, p: 3 }}>
            <Outlet />
          </Box>
        </Box>
        <ChatbotDrawer />
      </Box>
    </ChatbotProvider>
  );
}