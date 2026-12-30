// src/pages/employees/EmployeeCreatePage.tsx
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import {
  departmentsApi,
  designationsApi,
  employeesApi,
} from "../../api/employees";
import type {
  Department,
  Designation,
  EmployeePayload,
  EmployeeStatus,
  EmploymentType,
  Gender,
  MaritalStatus,
} from "../../types/employee";
import {
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  GENDERS,
  MARITAL_STATUSES,
} from "../../types/employee";

const EMPTY_FORM: EmployeePayload = {
  employee_code: "",
  first_name: "",
  middle_name: "",
  last_name: "",
  date_of_birth: null,
  gender: "",
  marital_status: "",
  nationality: "",
  email: "",
  personal_email: "",
  phone: "",
  alternate_phone: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  country: "",
  postal_code: "",
  department: null,
  designation: null,
  job_title: "",
  reporting_manager: null,
  employment_type: "full_time",
  joining_date: new Date().toISOString().slice(0, 10),
  probation_end_date: null,
  confirmation_date: null,
  status: "probation",
  notes: "",
};

type FieldErrors = Record<string, string | string[]>;

export default function EmployeeCreatePage() {
  const navigate = useNavigate();

  const [form, setForm] = useState<EmployeePayload>(EMPTY_FORM);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [managers, setManagers] = useState<
    { id: string; display_name: string }[]
  >([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    departmentsApi.list({ is_active: true }).then(setDepartments).catch(() => {});
    employeesApi
      .list({ page_size: 200 })
      .then((res) =>
        setManagers(
          res.items.map((e) => ({
            id: e.id,
            display_name: e.display_name || `${e.first_name} ${e.last_name}`,
          }))
        )
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.department) {
      setDesignations([]);
      return;
    }
    designationsApi
      .list({ department: form.department, is_active: true })
      .then(setDesignations)
      .catch(() => {});
  }, [form.department]);

  const setField = <K extends keyof EmployeePayload>(
    key: K,
    value: EmployeePayload[K]
  ) => setForm((f) => ({ ...f, [key]: value }));

  const errOf = (key: string): string | undefined => {
    const v = fieldErrors[key];
    if (!v) return undefined;
    return Array.isArray(v) ? v.join(" ") : v;
  };

  const onSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      const created = await employeesApi.create(form);
      navigate(`/employees/${created.id}`);
    } catch (err) {
      const axiosErr = err as AxiosError<FieldErrors | { detail?: string }>;
      const data = axiosErr.response?.data;
      if (data && typeof data === "object") {
        const detail = (data as { detail?: string }).detail;
        if (detail) setError(detail);
        setFieldErrors(data as FieldErrors);
        if (!detail) setError("Please correct the highlighted fields.");
      } else {
        setError("Failed to create employee. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 2 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/employees")}
          sx={{ textTransform: "none" }}
        >
          Back
        </Button>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>
          Add Employee
        </Typography>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <Box component="form" onSubmit={onSubmit} noValidate>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Identity
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{ mb: 3, flexWrap: "wrap" }}
            >
              <TextField
                label="Employee code"
                required
                value={form.employee_code ?? ""}
                onChange={(e) => setField("employee_code", e.target.value)}
                error={Boolean(errOf("employee_code"))}
                helperText={errOf("employee_code")}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="First name"
                required
                value={form.first_name}
                onChange={(e) => setField("first_name", e.target.value)}
                error={Boolean(errOf("first_name"))}
                helperText={errOf("first_name")}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="Middle name"
                value={form.middle_name ?? ""}
                onChange={(e) => setField("middle_name", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="Last name"
                required
                value={form.last_name}
                onChange={(e) => setField("last_name", e.target.value)}
                error={Boolean(errOf("last_name"))}
                helperText={errOf("last_name")}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              />
            </Stack>

            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Personal
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{ mb: 3, flexWrap: "wrap" }}
            >
              <TextField
                label="Date of birth"
                type="date"
                value={form.date_of_birth ?? ""}
                onChange={(e) =>
                  setField("date_of_birth", e.target.value || null)
                }
                disabled={submitting}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ minWidth: 200 }}
              />
              <TextField
                select
                label="Gender"
                value={form.gender ?? ""}
                onChange={(e) => setField("gender", e.target.value as Gender)}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">—</MenuItem>
                {GENDERS.map((g) => (
                  <MenuItem key={g} value={g}>
                    {g.replace(/_/g, " ")}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Marital status"
                value={form.marital_status ?? ""}
                onChange={(e) =>
                  setField("marital_status", e.target.value as MaritalStatus)
                }
                disabled={submitting}
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="">—</MenuItem>
                {MARITAL_STATUSES.map((m) => (
                  <MenuItem key={m} value={m}>
                    {m}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Nationality"
                value={form.nationality ?? ""}
                onChange={(e) => setField("nationality", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              />
            </Stack>

            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Contact
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{ mb: 2, flexWrap: "wrap" }}
            >
              <TextField
                label="Work email"
                type="email"
                value={form.email ?? ""}
                onChange={(e) => setField("email", e.target.value)}
                error={Boolean(errOf("email"))}
                helperText={errOf("email")}
                disabled={submitting}
                sx={{ minWidth: 240 }}
              />
              <TextField
                label="Personal email"
                type="email"
                value={form.personal_email ?? ""}
                onChange={(e) => setField("personal_email", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 240 }}
              />
              <TextField
                label="Phone"
                value={form.phone ?? ""}
                onChange={(e) => setField("phone", e.target.value)}
                error={Boolean(errOf("phone"))}
                helperText={errOf("phone")}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="Alternate phone"
                value={form.alternate_phone ?? ""}
                onChange={(e) => setField("alternate_phone", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 200 }}
              />
            </Stack>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{ mb: 3, flexWrap: "wrap" }}
            >
              <TextField
                label="Address line 1"
                value={form.address_line1 ?? ""}
                onChange={(e) => setField("address_line1", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 280 }}
              />
              <TextField
                label="Address line 2"
                value={form.address_line2 ?? ""}
                onChange={(e) => setField("address_line2", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 280 }}
              />
              <TextField
                label="City"
                value={form.city ?? ""}
                onChange={(e) => setField("city", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 160 }}
              />
              <TextField
                label="State"
                value={form.state ?? ""}
                onChange={(e) => setField("state", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 160 }}
              />
              <TextField
                label="Country"
                value={form.country ?? ""}
                onChange={(e) => setField("country", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 160 }}
              />
              <TextField
                label="Postal code"
                value={form.postal_code ?? ""}
                onChange={(e) => setField("postal_code", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 140 }}
              />
            </Stack>

            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Employment
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{ mb: 2, flexWrap: "wrap" }}
            >
              <TextField
                select
                label="Department"
                value={form.department ?? ""}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    department: e.target.value || null,
                    designation: null,
                  }))
                }
                error={Boolean(errOf("department"))}
                helperText={errOf("department")}
                disabled={submitting}
                sx={{ minWidth: 220 }}
              >
                <MenuItem value="">—</MenuItem>
                {departments.map((d) => (
                  <MenuItem key={d.id} value={d.id}>
                    {d.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                label="Designation"
                value={form.designation ?? ""}
                onChange={(e) =>
                  setField("designation", e.target.value || null)
                }
                error={Boolean(errOf("designation"))}
                helperText={errOf("designation")}
                disabled={submitting || !form.department}
                sx={{ minWidth: 220 }}
              >
                <MenuItem value="">—</MenuItem>
                {designations.map((d) => (
                  <MenuItem key={d.id} value={d.id}>
                    {d.title}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Job title (fallback)"
                value={form.job_title ?? ""}
                onChange={(e) => setField("job_title", e.target.value)}
                disabled={submitting}
                sx={{ minWidth: 220 }}
              />
              <TextField
                select
                label="Reporting manager"
                value={form.reporting_manager ?? ""}
                onChange={(e) =>
                  setField("reporting_manager", e.target.value || null)
                }
                error={Boolean(errOf("reporting_manager"))}
                helperText={errOf("reporting_manager")}
                disabled={submitting}
                sx={{ minWidth: 240 }}
              >
                <MenuItem value="">—</MenuItem>
                {managers.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.display_name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              sx={{ mb: 3, flexWrap: "wrap" }}
            >
              <TextField
                select
                label="Employment type"
                value={form.employment_type ?? "full_time"}
                onChange={(e) =>
                  setField("employment_type", e.target.value as EmploymentType)
                }
                disabled={submitting}
                sx={{ minWidth: 200 }}
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Joining date"
                type="date"
                required
                value={form.joining_date}
                onChange={(e) => setField("joining_date", e.target.value)}
                error={Boolean(errOf("joining_date"))}
                helperText={errOf("joining_date")}
                disabled={submitting}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="Probation end date"
                type="date"
                value={form.probation_end_date ?? ""}
                onChange={(e) =>
                  setField("probation_end_date", e.target.value || null)
                }
                disabled={submitting}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ minWidth: 200 }}
              />
              <TextField
                label="Confirmation date"
                type="date"
                value={form.confirmation_date ?? ""}
                onChange={(e) =>
                  setField("confirmation_date", e.target.value || null)
                }
                disabled={submitting}
                slotProps={{ inputLabel: { shrink: true } }}
                sx={{ minWidth: 200 }}
              />
              <TextField
                select
                label="Status"
                value={form.status ?? "probation"}
                onChange={(e) =>
                  setField("status", e.target.value as EmployeeStatus)
                }
                disabled={submitting}
                sx={{ minWidth: 180 }}
              >
                {EMPLOYEE_STATUSES.map((s) => (
                  <MenuItem key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <TextField
              label="Notes"
              multiline
              minRows={3}
              fullWidth
              value={form.notes ?? ""}
              onChange={(e) => setField("notes", e.target.value)}
              disabled={submitting}
              sx={{ mb: 3 }}
            />

            <Stack direction="row" spacing={1} sx={{ justifyContent: "flex-end" }}>
              <Button
                onClick={() => navigate("/employees")}
                disabled={submitting}
                sx={{ textTransform: "none" }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                startIcon={
                  submitting ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    <SaveIcon />
                  )
                }
                sx={{ textTransform: "none", fontWeight: 600 }}
              >
                {submitting ? "Creating..." : "Create Employee"}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}