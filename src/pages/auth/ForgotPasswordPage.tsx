// src/pages/auth/ForgotPasswordPage.tsx
import { useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import LockResetIcon from "@mui/icons-material/LockReset";
import { authApi } from "../../api/auth";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.requestPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string; email?: string[] }>;
      const detail =
        axiosErr.response?.data?.detail ??
        axiosErr.response?.data?.email?.[0] ??
        "Could not send reset email. Please try again.";
      setError(detail);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #e3f2fd 0%, #f5f5f5 100%)",
        p: 2,
      }}
    >
      <Card elevation={6} sx={{ width: "100%", maxWidth: 440, borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={1.5} sx={{ alignItems: "center", mb: 3 }}>
            <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
              <LockResetIcon fontSize="large" />
            </Avatar>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Forgot password
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center">
              Enter your email and we'll send you a reset link.
            </Typography>
          </Stack>

          {sent ? (
            <Stack spacing={2}>
              <Alert severity="success" aria-live="polite">
                If an account with that email exists, a reset link has been sent.
                Check your inbox.
              </Alert>
              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate("/login")}
                sx={{ textTransform: "none", fontWeight: 600, py: 1.2 }}
              >
                Back to sign in
              </Button>
            </Stack>
          ) : (
            <>
              {error && (
                <Alert
                  severity="error"
                  sx={{ mb: 2 }}
                  onClose={() => setError(null)}
                  aria-live="polite"
                >
                  {error}
                </Alert>
              )}
              <Box component="form" onSubmit={onSubmit} noValidate>
                <Stack spacing={2}>
                  <TextField
                    id="email"
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    fullWidth
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={submitting}
                    startIcon={
                      submitting ? <CircularProgress size={18} color="inherit" /> : null
                    }
                    sx={{ mt: 1, py: 1.2, minHeight: 44, textTransform: "none", fontWeight: 600 }}
                  >
                    {submitting ? "Sending..." : "Send reset link"}
                  </Button>
                  <Typography variant="caption" color="text.secondary" align="center">
                    Remembered it?{" "}
                    <Link
                      component="button"
                      type="button"
                      variant="caption"
                      onClick={() => navigate("/login")}
                      sx={{ textDecoration: "none" }}
                    >
                      Back to sign in
                    </Link>
                  </Typography>
                </Stack>
              </Box>
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}