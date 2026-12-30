// src/pages/employees/EmployeeDetailPage.tsx
import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, SubmitEvent } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AxiosError } from "axios";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import {
  contactsApi,
  departmentsApi,
  designationsApi,
  documentsApi,
  employeesApi,
  historyApi,
} from "../../api/employees";
import type {
  Department,
  Designation,
  Employee,
  EmployeeContact,
  EmployeeContactPayload,
  EmployeeDocument,
  EmployeePayload,
  EmploymentHistory,
  EmployeeStatus,
  EmploymentType,
  Gender,
  MaritalStatus,
  RelationshipType,
} from "../../types/employee";
import {
  DOCUMENT_TYPES,
  EMPLOYEE_STATUSES,
  EMPLOYMENT_TYPES,
  GENDERS,
  MARITAL_STATUSES,
  RELATIONSHIP_TYPES,
} from "../../types/employee";
import LoadingSpinner from "../../components/common/LoadingSpinner";

const STATUS_LABEL: Record<EmployeeStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  terminated: "Terminated",
  on_leave: "On Leave",
  probation: "Probation",
};
const STATUS_COLORS: Record<
  EmployeeStatus,
  "success" | "default" | "error" | "warning" | "info"
> = {
  active: "success",
  inactive: "default",
  terminated: "error",
  on_leave: "warning",
  probation: "info",
};

type TabKey = "profile" | "contacts" | "documents" | "history";

/* ---------- helpers ---------- */
function errOf(errs: Record<string, string | string[] | undefined>, key: string) {
  const v = errs[key];
  if (!v) return undefined;
  return Array.isArray(v) ? v.join(" ") : v;
}

function toPayload(emp: Employee): EmployeePayload {
  return {
    employee_code: emp.employee_code,
    user: emp.user,
    first_name: emp.first_name,
    middle_name: emp.middle_name,
    last_name: emp.last_name,
    date_of_birth: emp.date_of_birth,
    gender: emp.gender,
    marital_status: emp.marital_status,
    nationality: emp.nationality,
    email: emp.email,
    personal_email: emp.personal_email,
    phone: emp.phone,
    alternate_phone: emp.alternate_phone,
    address_line1: emp.address_line1,
    address_line2: emp.address_line2,
    city: emp.city,
    state: emp.state,
    country: emp.country,
    postal_code: emp.postal_code,
    department: emp.department,
    designation: emp.designation,
    job_title: emp.job_title,
    reporting_manager: emp.reporting_manager,
    employment_type: emp.employment_type,
    joining_date: emp.joining_date,
    probation_end_date: emp.probation_end_date,
    confirmation_date: emp.confirmation_date,
    exit_date: emp.exit_date,
    status: emp.status,
    termination_reason: emp.termination_reason,
    notes: emp.notes,
  };
}

const EMPTY_CONTACT = (employeeId: string): EmployeeContactPayload => ({
  employee: employeeId,
  name: "",
  relationship: "other",
  phone: "",
  alternate_phone: "",
  email: "",
  address: "",
  is_primary: false,
  is_emergency: false,
});

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [contacts, setContacts] = useState<EmployeeContact[]>([]);
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [history, setHistory] = useState<EmploymentHistory[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabKey>("profile");

  const [editing, setEditing] = useState(params.get("edit") === "1");
  const [form, setForm] = useState<EmployeePayload | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string | string[] | undefined>
  >({});

  const loadAll = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [emp, deps, conts, docs, hist] = await Promise.all([
        employeesApi.get(id),
        departmentsApi.list({ is_active: true }).catch(() => []),
        contactsApi.list({ employee: id }).catch(() => []),
        documentsApi.list({ employee: id }).catch(() => []),
        historyApi.list({ employee: id }).catch(() => []),
      ]);
      setEmployee(emp);
      setDepartments(deps);
      setContacts(conts);
      setDocuments(docs);
      setHistory(hist);
      if (emp.department) {
        const des = await designationsApi
          .list({ department: emp.department, is_active: true })
          .catch(() => []);
        setDesignations(des);
      } else {
        setDesignations([]);
      }
      setForm(toPayload(emp));
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      setError(
        axiosErr.response?.data?.detail ?? "Failed to load employee details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  /* ---------- Profile edit ---------- */
  const startEdit = () => {
    if (employee) setForm(toPayload(employee));
    setEditing(true);
    setSaveError(null);
    setParams({ edit: "1" }, { replace: true });
  };

  const cancelEdit = () => {
    setEditing(false);
    setSaveError(null);
    setFieldErrors({});
    setParams({}, { replace: true });
  };

  const onSaveProfile = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id || !form) return;
    setSaving(true);
    setSaveError(null);
    setFieldErrors({});
    try {
      const updated = await employeesApi.update(id, form);
      setEmployee(updated);
      setEditing(false);
      setParams({}, { replace: true });
    } catch (err) {
      const axiosErr = err as AxiosError<
        Record<string, string | string[]> & { detail?: string }
      >;
      const data = axiosErr.response?.data;
      if (data && typeof data === "object") {
        setFieldErrors(data);
        setSaveError(data.detail ?? "Please correct the highlighted fields.");
      } else {
        setSaveError("Failed to save changes.");
      }
    } finally {
      setSaving(false);
    }
  };

  const onDeptChange = async (deptId: string) => {
    setForm((f) =>
      f ? { ...f, department: deptId || null, designation: null } : f
    );
    if (deptId) {
      const des = await designationsApi
        .list({ department: deptId, is_active: true })
        .catch(() => []);
      setDesignations(des);
    } else {
      setDesignations([]);
    }
  };

  /* ---------- Contacts ---------- */
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactEditing, setContactEditing] = useState<EmployeeContact | null>(
    null
  );
  const [contactForm, setContactForm] = useState<EmployeeContactPayload | null>(
    null
  );
  const [contactSaving, setContactSaving] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);

  const openNewContact = () => {
    if (!id) return;
    setContactEditing(null);
    setContactForm(EMPTY_CONTACT(id));
    setContactError(null);
    setContactDialogOpen(true);
  };

  const openEditContact = (c: EmployeeContact) => {
    setContactEditing(c);
    setContactForm({
      employee: c.employee,
      name: c.name,
      relationship: c.relationship,
      phone: c.phone,
      alternate_phone: c.alternate_phone,
      email: c.email,
      address: c.address,
      is_primary: c.is_primary,
      is_emergency: c.is_emergency,
    });
    setContactError(null);
    setContactDialogOpen(true);
  };

  const saveContact = async () => {
    if (!contactForm) return;
    setContactSaving(true);
    setContactError(null);
    try {
      if (contactEditing) {
        const updated = await contactsApi.update(contactEditing.id, contactForm);
        setContacts((prev) =>
          prev.map((c) => (c.id === contactEditing.id ? updated : c))
        );
      } else {
        const created = await contactsApi.create(contactForm);
        setContacts((prev) => [...prev, created]);
      }
      setContactDialogOpen(false);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      setContactError(
        axiosErr.response?.data?.detail ?? "Failed to save contact."
      );
    } finally {
      setContactSaving(false);
    }
  };

  const deleteContact = async (c: EmployeeContact) => {
    try {
      await contactsApi.remove(c.id);
      setContacts((prev) => prev.filter((x) => x.id !== c.id));
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      setError(axiosErr.response?.data?.detail ?? "Failed to delete contact.");
    }
  };

  /* ---------- Documents ---------- */
  const [docDialogOpen, setDocDialogOpen] = useState(false);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<(typeof DOCUMENT_TYPES)[number]>("other");
  const [docTitle, setDocTitle] = useState("");
  const [docNumber, setDocNumber] = useState("");
  const [docSaving, setDocSaving] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);

  const openDocDialog = () => {
    setDocFile(null);
    setDocType("other");
    setDocTitle("");
    setDocNumber("");
    setDocError(null);
    setDocDialogOpen(true);
  };

  const saveDoc = async () => {
    if (!id || !docFile) {
      setDocError("Please select a file.");
      return;
    }
    setDocSaving(true);
    setDocError(null);
    try {
      const created = await documentsApi.create({
        employee: id,
        document_type: docType,
        title: docTitle || undefined,
        document_number: docNumber || undefined,
        file: docFile,
      });
      setDocuments((prev) => [created, ...prev]);
      setDocDialogOpen(false);
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      setDocError(
        axiosErr.response?.data?.detail ?? "Failed to upload document."
      );
    } finally {
      setDocSaving(false);
    }
  };

  const deleteDoc = async (d: EmployeeDocument) => {
    try {
      await documentsApi.remove(d.id);
      setDocuments((prev) => prev.filter((x) => x.id !== d.id));
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string }>;
      setError(
        axiosErr.response?.data?.detail ?? "Failed to delete document."
      );
    }
  };

  if (!id) {
    return <Alert severity="error">Invalid employee id.</Alert>;
  }
  if (loading) return <LoadingSpinner label="Loading employee..." />;
  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/employees")}>
          Back to list
        </Button>
      </Box>
    );
  }
  if (!employee || !form) return null;

  return (
    <Box>
      <Stack
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate("/employees")}
            sx={{ textTransform: "none" }}
          >
            Back
          </Button>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            {employee.display_name ||
              `${employee.first_name} ${employee.last_name}`}
          </Typography>
          <Chip
            size="small"
            label={STATUS_LABEL[employee.status] ?? employee.status}
            color={STATUS_COLORS[employee.status] ?? "default"}
          />
        </Stack>
        {!editing ? (
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={startEdit}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Edit
          </Button>
        ) : (
          <Button onClick={cancelEdit} sx={{ textTransform: "none" }}>
            Cancel edit
          </Button>
        )}
      </Stack>

      <Tabs value={tab} onChange={(_e, v: TabKey) => setTab(v)} sx={{ mb: 2 }}>
        <Tab value="profile" label="Profile" />
        <Tab value="contacts" label={`Contacts (${contacts.length})`} />
        <Tab value="documents" label={`Documents (${documents.length})`} />
        <Tab value="history" label={`History (${history.length})`} />
      </Tabs>

      {/* ---------- PROFILE ---------- */}
      {tab === "profile" && (
        <Card>
          <CardContent>
            {saveError && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                onClose={() => setSaveError(null)}
              >
                {saveError}
              </Alert>
            )}
            <Box component="form" onSubmit={onSaveProfile} noValidate>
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
                  value={form.employee_code ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, employee_code: e.target.value })
                  }
                  disabled={!editing || saving}
                  error={Boolean(errOf(fieldErrors, "employee_code"))}
                  helperText={errOf(fieldErrors, "employee_code")}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  label="First name"
                  value={form.first_name}
                  onChange={(e) =>
                    setForm({ ...form, first_name: e.target.value })
                  }
                  disabled={!editing || saving}
                  error={Boolean(errOf(fieldErrors, "first_name"))}
                  helperText={errOf(fieldErrors, "first_name")}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  label="Middle name"
                  value={form.middle_name ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, middle_name: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  label="Last name"
                  value={form.last_name}
                  onChange={(e) =>
                    setForm({ ...form, last_name: e.target.value })
                  }
                  disabled={!editing || saving}
                  error={Boolean(errOf(fieldErrors, "last_name"))}
                  helperText={errOf(fieldErrors, "last_name")}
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
                    setForm({
                      ...form,
                      date_of_birth: e.target.value || null,
                    })
                  }
                  disabled={!editing || saving}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  select
                  label="Gender"
                  value={form.gender ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, gender: e.target.value as Gender })
                  }
                  disabled={!editing || saving}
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
                    setForm({
                      ...form,
                      marital_status: e.target.value as MaritalStatus,
                    })
                  }
                  disabled={!editing || saving}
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
                  onChange={(e) =>
                    setForm({ ...form, nationality: e.target.value })
                  }
                  disabled={!editing || saving}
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
                  value={form.email ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 240 }}
                />
                <TextField
                  label="Personal email"
                  value={form.personal_email ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, personal_email: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 240 }}
                />
                <TextField
                  label="Phone"
                  value={form.phone ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  label="Alternate phone"
                  value={form.alternate_phone ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, alternate_phone: e.target.value })
                  }
                  disabled={!editing || saving}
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
                  onChange={(e) =>
                    setForm({ ...form, address_line1: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 280 }}
                />
                <TextField
                  label="Address line 2"
                  value={form.address_line2 ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, address_line2: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 280 }}
                />
                <TextField
                  label="City"
                  value={form.city ?? ""}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  disabled={!editing || saving}
                  sx={{ minWidth: 160 }}
                />
                <TextField
                  label="State"
                  value={form.state ?? ""}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  disabled={!editing || saving}
                  sx={{ minWidth: 160 }}
                />
                <TextField
                  label="Country"
                  value={form.country ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, country: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 160 }}
                />
                <TextField
                  label="Postal code"
                  value={form.postal_code ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, postal_code: e.target.value })
                  }
                  disabled={!editing || saving}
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
                  onChange={(e) => onDeptChange(e.target.value)}
                  disabled={!editing || saving}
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
                    setForm({
                      ...form,
                      designation: e.target.value || null,
                    })
                  }
                  disabled={!editing || saving || !form.department}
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
                  onChange={(e) =>
                    setForm({ ...form, job_title: e.target.value })
                  }
                  disabled={!editing || saving}
                  sx={{ minWidth: 220 }}
                />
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
                    setForm({
                      ...form,
                      employment_type: e.target.value as EmploymentType,
                    })
                  }
                  disabled={!editing || saving}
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
                  value={form.joining_date}
                  onChange={(e) =>
                    setForm({ ...form, joining_date: e.target.value })
                  }
                  disabled={!editing || saving}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  label="Probation end date"
                  type="date"
                  value={form.probation_end_date ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      probation_end_date: e.target.value || null,
                    })
                  }
                  disabled={!editing || saving}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  label="Confirmation date"
                  type="date"
                  value={form.confirmation_date ?? ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      confirmation_date: e.target.value || null,
                    })
                  }
                  disabled={!editing || saving}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  label="Exit date"
                  type="date"
                  value={form.exit_date ?? ""}
                  onChange={(e) =>
                    setForm({ ...form, exit_date: e.target.value || null })
                  }
                  disabled={!editing || saving}
                  slotProps={{ inputLabel: { shrink: true } }}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  select
                  label="Status"
                  value={form.status ?? "probation"}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as EmployeeStatus,
                    })
                  }
                  disabled={!editing || saving}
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
                label="Termination reason"
                fullWidth
                value={form.termination_reason ?? ""}
                onChange={(e) =>
                  setForm({ ...form, termination_reason: e.target.value })
                }
                disabled={!editing || saving}
                sx={{ mb: 2 }}
              />
              <TextField
                label="Notes"
                multiline
                minRows={3}
                fullWidth
                value={form.notes ?? ""}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                disabled={!editing || saving}
                sx={{ mb: 2 }}
              />

              {editing && (
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ justifyContent: "flex-end" }}
                >
                  <Button
                    onClick={cancelEdit}
                    disabled={saving}
                    sx={{ textTransform: "none" }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                    startIcon={
                      saving ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : (
                        <SaveIcon />
                      )
                    }
                    sx={{ textTransform: "none", fontWeight: 600 }}
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </Button>
                </Stack>
              )}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* ---------- CONTACTS ---------- */}
      {tab === "contacts" && (
        <Card>
          <CardContent>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center", mb: 1 }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Contacts
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openNewContact}
                sx={{ textTransform: "none" }}
              >
                Add contact
              </Button>
            </Stack>
            <Divider sx={{ mb: 2 }} />
            {contacts.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No contacts yet.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {contacts.map((c) => (
                  <Box
                    key={c.id}
                    sx={{
                      p: 1.5,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2,
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{ justifyContent: "space-between", alignItems: "start" }}
                    >
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {c.name} — {c.relationship.replace(/_/g, " ")}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {c.phone}
                          {c.email ? ` • ${c.email}` : ""}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                          {c.is_primary && (
                            <Chip size="small" label="Primary" color="primary" />
                          )}
                          {c.is_emergency && (
                            <Chip size="small" label="Emergency" color="error" />
                          )}
                        </Stack>
                      </Box>
                      <Stack direction="row" spacing={0.5}>
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => openEditContact(c)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => deleteContact(c)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      )}

      {/* ---------- DOCUMENTS ---------- */}
      {tab === "documents" && (
        <Card>
          <CardContent>
            <Stack
              direction="row"
              sx={{ justifyContent: "space-between", alignItems: "center", mb: 1 }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Documents
              </Typography>
              <Button
                variant="contained"
                startIcon={<UploadFileIcon />}
                onClick={openDocDialog}
                sx={{ textTransform: "none" }}
              >
                Upload
              </Button>
            </Stack>
            <Divider sx={{ mb: 2 }} />
            {documents.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No documents yet.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {documents.map((d) => (
                  <Box
                    key={d.id}
                    sx={{
                      p: 1.5,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2,
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{ justifyContent: "space-between", alignItems: "start" }}
                    >
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {d.title || d.document_type.replace(/_/g, " ")}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {d.is_verified ? "Verified" : "Pending verification"}
                        </Typography>
                      </Box>
                      <Stack direction="row" spacing={0.5}>
                        {d.file && (
                          <Button
                            size="small"
                            component="a"
                            href={d.file}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ textTransform: "none" }}
                          >
                            View
                          </Button>
                        )}
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => deleteDoc(d)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      )}

      {/* ---------- HISTORY ---------- */}
      {tab === "history" && (
        <Card>
          <CardContent>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
              Employment history
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {history.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No history entries yet.
              </Typography>
            ) : (
              <Stack spacing={1}>
                {history.map((h) => (
                  <Box
                    key={h.id}
                    sx={{
                      p: 1.5,
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2,
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {h.event_type.replace(/_/g, " ")} — {h.effective_date}
                    </Typography>
                    {h.reason && (
                      <Typography variant="body2" color="text.secondary">
                        {h.reason}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      )}

      {/* ---------- CONTACT DIALOG ---------- */}
      <Dialog
        open={contactDialogOpen}
        onClose={() => setContactDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {contactEditing ? "Edit contact" : "Add contact"}
        </DialogTitle>
        <DialogContent>
          {contactError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {contactError}
            </Alert>
          )}
          {contactForm && (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Name"
                value={contactForm.name}
                onChange={(e) =>
                  setContactForm({ ...contactForm, name: e.target.value })
                }
                disabled={contactSaving}
                fullWidth
              />
              <TextField
                select
                label="Relationship"
                value={contactForm.relationship}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    relationship: e.target.value as RelationshipType,
                  })
                }
                disabled={contactSaving}
                fullWidth
              >
                {RELATIONSHIP_TYPES.map((r) => (
                  <MenuItem key={r} value={r}>
                    {r.replace(/_/g, " ")}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Phone"
                value={contactForm.phone}
                onChange={(e) =>
                  setContactForm({ ...contactForm, phone: e.target.value })
                }
                disabled={contactSaving}
                fullWidth
              />
              <TextField
                label="Email"
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm({ ...contactForm, email: e.target.value })
                }
                disabled={contactSaving}
                fullWidth
              />
              <TextField
                label="Address"
                value={contactForm.address}
                onChange={(e) =>
                  setContactForm({ ...contactForm, address: e.target.value })
                }
                disabled={contactSaving}
                fullWidth
              />
              <Stack direction="row" spacing={2}>
                <TextField
                  select
                  label="Primary"
                  value={contactForm.is_primary ? "yes" : "no"}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      is_primary: e.target.value === "yes",
                    })
                  }
                  disabled={contactSaving}
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="no">No</MenuItem>
                  <MenuItem value="yes">Yes</MenuItem>
                </TextField>
                <TextField
                  select
                  label="Emergency"
                  value={contactForm.is_emergency ? "yes" : "no"}
                  onChange={(e) =>
                    setContactForm({
                      ...contactForm,
                      is_emergency: e.target.value === "yes",
                    })
                  }
                  disabled={contactSaving}
                  sx={{ minWidth: 140 }}
                >
                  <MenuItem value="no">No</MenuItem>
                  <MenuItem value="yes">Yes</MenuItem>
                </TextField>
              </Stack>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setContactDialogOpen(false)}
            disabled={contactSaving}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={saveContact}
            disabled={contactSaving}
            sx={{ textTransform: "none" }}
          >
            {contactSaving ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---------- DOCUMENT DIALOG ---------- */}
      <Dialog
        open={docDialogOpen}
        onClose={() => setDocDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Upload document</DialogTitle>
        <DialogContent>
          {docError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {docError}
            </Alert>
          )}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadFileIcon />}
              sx={{ textTransform: "none", alignSelf: "flex-start" }}
            >
              {docFile ? docFile.name : "Select file"}
              <input
                type="file"
                hidden
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setDocFile(e.target.files?.[0] ?? null)
                }
              />
            </Button>
            <TextField
              select
              label="Document type"
              value={docType}
              onChange={(e) =>
                setDocType(
                  e.target.value as (typeof DOCUMENT_TYPES)[number]
                )
              }
              fullWidth
            >
              {DOCUMENT_TYPES.map((t) => (
                <MenuItem key={t} value={t}>
                  {t.replace(/_/g, " ")}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Title"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              fullWidth
            />
            <TextField
              label="Document number"
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDocDialogOpen(false)}
            disabled={docSaving}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={saveDoc}
            disabled={docSaving}
            sx={{ textTransform: "none" }}
          >
            {docSaving ? "Uploading..." : "Upload"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}