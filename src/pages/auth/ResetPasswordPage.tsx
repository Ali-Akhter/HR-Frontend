// src/pages/auth/ResetPasswordPage.tsx
import { useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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
import LockResetIcon from "@mui/icons-material/LockReset";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { authApi } from "../../api/auth";

interface FieldErrors {
  uid?: string;
  token?: string;
  new_password?: string[];
  confirm_password?: string[];
  detail?: string;
}

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const uid = params.get("uid") ?? "";
  const token = params.get("token") ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const linkMissing = !uid || !token;

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      await authApi.confirmPasswordReset({
        uid,
        token,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setDone(true);
    } catch (err) {
      const axiosErr = err as AxiosError<FieldErrors>;
      const data = axiosErr.response?.data;
      if (data && typeof data === "object") {
        setFieldErrors(data);
        if (data.detail) setError(data.detail);
        else if (!data.uid && !data.token && !data.new_password && !data.confirm_password) {
          setError("Password reset failed. The link may be invalid or expired.");
        }
      } else {
        setError("Password reset failed. The link may be invalid or expired.");
      }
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
              Reset password
            </Typography>
          </Stack>

          {linkMissing ? (
            <Stack spacing={2}>
              <Alert severity="error">
                This reset link is incomplete. Please request a new one.
              </Alert>
              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate("/forgot-password")}
                sx={{ textTransform: "none", fontWeight: 600, py: 1.2 }}
              >
                Request new link
              </Button>
            </Stack>
          ) : done ? (
            <Stack spacing={2}>
              <Alert severity="success" aria-live="polite">
                Password has been reset successfully. You can now sign in.
              </Alert>
              <Button
                variant="contained"
                fullWidth
                onClick={() => navigate("/login", { replace: true })}
                sx={{ textTransform: "none", fontWeight: 600, py: 1.2 }}
              >
                Go to sign in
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
                    id="new_password"
                    label="New password"
                    name="new_password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    autoFocus
                    fullWidth
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={submitting}
                    error={Boolean(fieldErrors.new_password?.length)}
                    helperText={fieldErrors.new_password?.join(" ")}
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

                  <TextField
                    id="confirm_password"
                    label="Confirm new password"
                    name="confirm_password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    fullWidth
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={submitting}
                    error={Boolean(fieldErrors.confirm_password?.length)}
                    helperText={fieldErrors.confirm_password?.join(" ")}
                  />

                  {(fieldErrors.uid || fieldErrors.token) && (
                    <Alert severity="warning">
                      {fieldErrors.uid ?? fieldErrors.token}
                    </Alert>
                  )}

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
                    {submitting ? "Resetting..." : "Reset password"}
                  </Button>

                  <Typography variant="caption" color="text.secondary" align="center">
                    Link expired?{" "}
                    <Link
                      component="button"
                      type="button"
                      variant="caption"
                      onClick={() => navigate("/forgot-password")}
                      sx={{ textDecoration: "none" }}
                    >
                      Request a new one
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