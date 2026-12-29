// src/components/common/LoadingSpinner.tsx
import { Box, CircularProgress, Typography } from "@mui/material";

export default function LoadingSpinner({ label = "Loading..." }: { label?: string }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        gap: 2,
      }}
    >
      <CircularProgress />
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
}