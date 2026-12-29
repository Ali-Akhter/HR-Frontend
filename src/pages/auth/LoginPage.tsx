// src/pages/auth/LoginPage.tsx
import { useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AxiosError } from "axios";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import BusinessIcon from "@mui/icons-material/Business";
import { useAuthContext } from "../../hooks/AuthContext";

interface LocationState {
  from?: { pathname: string };
}

export default function LoginPage() {
  const { login } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;
  const redirectTo = state?.from?.pathname ?? "/dashboard";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      const detail =
        axiosErr.response?.data?.detail ??
        (axiosErr.response?.status === 401
          ? "Invalid username or password."
          : "Login failed. Please try again.");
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
      <Card
        elevation={6}
        sx={{
          width: "100%",
          maxWidth: 440,
          borderRadius: 3,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={1.5} sx={{ alignItems: "center", mb: 3 }}>
            <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
              <LockOutlinedIcon fontSize="large" />
            </Avatar>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Sign in
            </Typography>
            <Stack spacing={1.5} sx={{ alignItems: "center", mb: 3 }}>
              <BusinessIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                HR Automation — Employee Management
              </Typography>
            </Stack>
          </Stack>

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
                id="username"
                label="Username"
                name="username"
                autoComplete="username"
                autoFocus
                fullWidth
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={submitting}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Avatar
                          sx={{
                            width: 22,
                            height: 22,
                            fontSize: 12,
                            bgcolor: "grey.300",
                            color: "text.primary",
                          }}
                        >
                          {username ? username[0].toUpperCase() : "U"}
                        </Avatar>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                id="password"
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                fullWidth
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword((v) => !v)}
                          edge="end"
                          disabled={submitting}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={submitting}
                startIcon={
                  submitting ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : null
                }
                sx={{
                  mt: 1,
                  py: 1.2,
                  minHeight: 44,
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                {submitting ? "Signing in..." : "Sign in"}
              </Button>

              <Typography
                variant="caption"
                color="text.secondary"
                align="center"
              >
                Forgot password?{" "}
                <Link
                  component="button"
                  type="button"
                  variant="caption"
                  onClick={() => navigate("/forgot-password")}
                  sx={{ textDecoration: "none" }}
                >
                  Reset it here
                </Link>
              </Typography>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}