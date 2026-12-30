// src/pages/settings/SettingsPage.tsx
import { useState } from "react";
import type { SubmitEvent } from "react";
import { AxiosError } from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { authApi } from "../../api/auth";
import { useAuthContext } from "../../hooks/AuthContext";

interface ChangePwErrors {
  old_password?: string[];
  new_password?: string[];
  confirm_password?: string[];
  detail?: string;
}

export default function SettingsPage() {
  const { user } = useAuthContext();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ChangePwErrors>({});

  const resetForm = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFieldErrors({});
  };

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    if (newPassword !== confirmPassword) {
      setFieldErrors({ confirm_password: ["Passwords do not match."] });
      return;
    }

    setSubmitting(true);
    try {
      await authApi.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setSuccess("Password changed successfully.");
      resetForm();
    } catch (err) {
      const axiosErr = err as AxiosError<ChangePwErrors>;
      const data = axiosErr.response?.data;
      if (data && typeof data === "object") {
        setFieldErrors(data);
        if (data.detail) setError(data.detail);
        else if (!data.old_password && !data.new_password && !data.confirm_password) {
          setError("Could not change password. Please try again.");
        }
      } else {
        setError("Could not change password. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 720, mx: "auto" }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Settings
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Profile
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Stack spacing={1}>
            <Typography variant="body2" color="text.secondary">
              Username: <strong>{user?.username ?? "—"}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Email: <strong>{user?.email || "—"}</strong>
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Name:{" "}
              <strong>
                {[user?.first_name, user?.last_name].filter(Boolean).join(" ") || "—"}
              </strong>
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Change password
          </Typography>
          <Divider sx={{ mb: 2 }} />

          {success && (
            <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
              {success}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={onSubmit} noValidate>
            <Stack spacing={2}>
              <TextField
                id="old_password"
                label="Current password"
                name="old_password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                fullWidth
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                disabled={submitting}
                error={Boolean(fieldErrors.old_password?.length)}
                helperText={fieldErrors.old_password?.join(" ")}
              />

              <TextField
                id="new_password"
                label="New password"
                name="new_password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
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

              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : null}
                sx={{ alignSelf: "flex-start", textTransform: "none", fontWeight: 600 }}
              >
                {submitting ? "Updating..." : "Update password"}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}