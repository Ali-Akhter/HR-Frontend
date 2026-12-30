// src/types/employee.ts

/* ---------- Shared ---------- */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export type ListResponse<T> = PaginatedResponse<T> | T[];

/* ---------- Enums (match Django TextChoices) ---------- */
export const EMPLOYEE_STATUSES = [
  "active",
  "inactive",
  "terminated",
  "on_leave",
  "probation",
] as const;
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number];

export const EMPLOYMENT_TYPES = [
  "full_time",
  "part_time",
  "contract",
  "intern",
  "consultant",
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const GENDERS = ["male", "female", "other", "prefer_not_to_say"] as const;
export type Gender = (typeof GENDERS)[number];

export const MARITAL_STATUSES = [
  "single",
  "married",
  "divorced",
  "widowed",
] as const;
export type MaritalStatus = (typeof MARITAL_STATUSES)[number];

export const DOCUMENT_TYPES = [
  "cnic",
  "passport",
  "driving_license",
  "degree",
  "experience_letter",
  "offer_letter",
  "contract",
  "medical",
  "other",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const RELATIONSHIP_TYPES = [
  "spouse",
  "parent",
  "sibling",
  "child",
  "guardian",
  "friend",
  "other",
] as const;
export type RelationshipType = (typeof RELATIONSHIP_TYPES)[number];

export const EVENT_TYPES = [
  "hired",
  "promoted",
  "transferred",
  "designation_changed",
  "department_changed",
  "branch_changed",
  "deactivated",
  "activated",
  "terminated",
  "other",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/* ---------- Department ---------- */
export interface Department {
  id: string;
  branch: string;
  name: string;
  code: string;
  description: string;
  head: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type DepartmentPayload = Partial<
  Pick<Department, "name" | "code" | "description" | "head" | "is_active">
>;

/* ---------- Designation ---------- */
export interface Designation {
  id: string;
  branch: string;
  department: string | null;
  title: string;
  code: string;
  description: string;
  grade: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type DesignationPayload = Partial<
  Pick<
    Designation,
    "department" | "title" | "code" | "description" | "grade" | "is_active"
  >
>;

/* ---------- Employee Contact ---------- */
export interface EmployeeContact {
  id: string;
  employee: string;
  name: string;
  relationship: RelationshipType;
  phone: string;
  alternate_phone: string;
  email: string;
  address: string;
  is_primary: boolean;
  is_emergency: boolean;
  created_at: string;
  updated_at: string;
}

export type EmployeeContactPayload = Pick<
  EmployeeContact,
  | "employee"
  | "name"
  | "relationship"
  | "phone"
  | "alternate_phone"
  | "email"
  | "address"
  | "is_primary"
  | "is_emergency"
>;

/* ---------- Employee Document ---------- */
export interface EmployeeDocument {
  id: string;
  employee: string;
  document_type: DocumentType;
  title: string;
  file: string;
  issue_date: string | null;
  expiry_date: string | null;
  document_number: string;
  notes: string;
  uploaded_by: number | null;
  is_verified: boolean;
  verified_by: number | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export type EmployeeDocumentPayload = Omit<
  Partial<EmployeeDocument>,
  | "id"
  | "uploaded_by"
  | "verified_by"
  | "verified_at"
  | "created_at"
  | "updated_at"
>;

/** Payload for multipart POST — `file` is a browser File. */
export interface EmployeeDocumentCreatePayload {
  employee: string;
  document_type: DocumentType;
  title?: string;
  file: File;
  issue_date?: string | null;
  expiry_date?: string | null;
  document_number?: string;
  notes?: string;
  is_verified?: boolean;
}

/* ---------- Employment History ---------- */
export interface EmploymentHistory {
  id: string;
  employee: string;
  event_type: EventType;
  effective_date: string;
  from_value: Record<string, unknown>;
  to_value: Record<string, unknown>;
  reason: string;
  performed_by: number | null;
  created_at: string;
  updated_at: string;
}

/* ---------- Employee ---------- */
export interface Employee {
  id: string;
  employee_code: string;
  user: number | null;

  first_name: string;
  middle_name: string;
  last_name: string;
  display_name: string;

  date_of_birth: string | null;
  gender: Gender | "";
  marital_status: MaritalStatus | "";
  nationality: string;
  photo: string | null;

  email: string;
  personal_email: string;
  phone: string;
  alternate_phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;

  branch: string;
  department: string | null;
  designation: string | null;
  job_title: string;
  reporting_manager: string | null;
  employment_type: EmploymentType;

  joining_date: string;
  probation_end_date: string | null;
  confirmation_date: string | null;
  exit_date: string | null;

  status: EmployeeStatus;
  is_active: boolean;
  termination_reason: string;
  notes: string;

  contacts: EmployeeContact[];
  documents: EmployeeDocument[];

  created_at: string;
  updated_at: string;
}

/** Payload accepted by POST/PUT/PATCH on /employees/. */
export interface EmployeePayload {
  employee_code?: string;
  user?: number | null;

  first_name: string;
  middle_name?: string;
  last_name: string;

  date_of_birth?: string | null;
  gender?: Gender | "";
  marital_status?: MaritalStatus | "";
  nationality?: string;
  photo?: string | null;

  email?: string;
  personal_email?: string;
  phone?: string;
  alternate_phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;

  department?: string | null;
  designation?: string | null;
  job_title?: string;
  reporting_manager?: string | null;
  employment_type?: EmploymentType;

  joining_date: string;
  probation_end_date?: string | null;
  confirmation_date?: string | null;
  exit_date?: string | null;

  status?: EmployeeStatus;
  termination_reason?: string;
  notes?: string;
}

/* ---------- List query params ---------- */
export interface EmployeeListParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  status?: EmployeeStatus | "";
  department?: string;
  employment_type?: EmploymentType | "";
}