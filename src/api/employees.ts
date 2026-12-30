// src/api/employees.ts
import api from "./client";
import type {
  Department,
  DepartmentPayload,
  Designation,
  DesignationPayload,
  Employee,
  EmployeeContact,
  EmployeeContactPayload,
  EmployeeDocument,
  EmployeeDocumentCreatePayload,
  EmployeeDocumentPayload,
  EmployeeListParams,
  EmployeePayload,
  EmploymentHistory,
  ListResponse,
} from "../types/employee";

const BASE = "/api/employee-manage";

/* ---------- Helpers ---------- */
function buildQuery(params: object = {}): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    sp.set(k, String(v));
  }
  const q = sp.toString();
  return q ? `?${q}` : "";
}

/** Normalise DRF paginated or plain-array responses. */
function normaliseList<T>(data: ListResponse<T>): {
  items: T[];
  count: number;
  isPaginated: boolean;
} {
  if (Array.isArray(data)) {
    return { items: data, count: data.length, isPaginated: false };
  }
  return { items: data.results, count: data.count, isPaginated: true };
}

/* ---------- Employees ---------- */
export const employeesApi = {
  async list(params: EmployeeListParams = {}): Promise<{
    items: Employee[];
    count: number;
    isPaginated: boolean;
  }> {
    const { data } = await api.get<ListResponse<Employee>>(
      `${BASE}/employees/${buildQuery(params)}`
    );
    return normaliseList(data);
  },

  async get(id: string): Promise<Employee> {
    const { data } = await api.get<Employee>(`${BASE}/employees/${id}/`);
    return data;
  },

  async create(payload: EmployeePayload): Promise<Employee> {
    const { data } = await api.post<Employee>(`${BASE}/employees/`, payload);
    return data;
  },

  async update(id: string, payload: Partial<EmployeePayload>): Promise<Employee> {
    const { data } = await api.patch<Employee>(
      `${BASE}/employees/${id}/`,
      payload
    );
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/employees/${id}/`);
  },
};

/* ---------- Departments ---------- */
export const departmentsApi = {
  async list(params: { is_active?: boolean } = {}): Promise<Department[]> {
    const { data } = await api.get<ListResponse<Department>>(
      `${BASE}/departments/${buildQuery(params)}`
    );
    return normaliseList(data).items;
  },
  async create(payload: DepartmentPayload): Promise<Department> {
    const { data } = await api.post<Department>(`${BASE}/departments/`, payload);
    return data;
  },
  async update(id: string, payload: DepartmentPayload): Promise<Department> {
    const { data } = await api.patch<Department>(
      `${BASE}/departments/${id}/`,
      payload
    );
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/departments/${id}/`);
  },
};

/* ---------- Designations ---------- */
export const designationsApi = {
  async list(params: { department?: string; is_active?: boolean } = {}): Promise<
    Designation[]
  > {
    const { data } = await api.get<ListResponse<Designation>>(
      `${BASE}/designations/${buildQuery(params)}`
    );
    return normaliseList(data).items;
  },
  async create(payload: DesignationPayload): Promise<Designation> {
    const { data } = await api.post<Designation>(
      `${BASE}/designations/`,
      payload
    );
    return data;
  },
  async update(id: string, payload: DesignationPayload): Promise<Designation> {
    const { data } = await api.patch<Designation>(
      `${BASE}/designations/${id}/`,
      payload
    );
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/designations/${id}/`);
  },
};

/* ---------- Employee Contacts ---------- */
export const contactsApi = {
  async list(params: { employee?: string } = {}): Promise<EmployeeContact[]> {
    const { data } = await api.get<ListResponse<EmployeeContact>>(
      `${BASE}/employee-contacts/${buildQuery(params)}`
    );
    return normaliseList(data).items;
  },
  async create(payload: EmployeeContactPayload): Promise<EmployeeContact> {
    const { data } = await api.post<EmployeeContact>(
      `${BASE}/employee-contacts/`,
      payload
    );
    return data;
  },
  async update(
    id: string,
    payload: Partial<EmployeeContactPayload>
  ): Promise<EmployeeContact> {
    const { data } = await api.patch<EmployeeContact>(
      `${BASE}/employee-contacts/${id}/`,
      payload
    );
    return data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/employee-contacts/${id}/`);
  },
};

/* ---------- Employee Documents ---------- */
export const documentsApi = {
  async list(params: { employee?: string } = {}): Promise<EmployeeDocument[]> {
    const { data } = await api.get<ListResponse<EmployeeDocument>>(
      `${BASE}/employee-documents/${buildQuery(params)}`
    );
    return normaliseList(data).items;
  },

  async create(payload: EmployeeDocumentCreatePayload): Promise<EmployeeDocument> {
    const fd = new FormData();
    const entries = payload as unknown as Record<string, unknown>;
    for (const [k, v] of Object.entries(entries)) {
      if (v === undefined || v === null) continue;
      if (v instanceof File) fd.append(k, v);
      else if (typeof v === "boolean") fd.append(k, String(v));
      else fd.append(k, String(v));
    }
    const { data } = await api.post<EmployeeDocument>(
      `${BASE}/employee-documents/`,
      fd,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data;
  },

  async update(
    id: string,
    payload: Partial<EmployeeDocumentPayload>
  ): Promise<EmployeeDocument> {
    const { data } = await api.patch<EmployeeDocument>(
      `${BASE}/employee-documents/${id}/`,
      payload
    );
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`${BASE}/employee-documents/${id}/`);
  },
};

/* ---------- Employment History ---------- */
export const historyApi = {
  async list(params: { employee?: string } = {}): Promise<EmploymentHistory[]> {
    const { data } = await api.get<ListResponse<EmploymentHistory>>(
      `${BASE}/employment-history/${buildQuery(params)}`
    );
    return normaliseList(data).items;
  },
};