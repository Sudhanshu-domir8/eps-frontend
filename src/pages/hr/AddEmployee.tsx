import React, { useEffect, useState, useRef } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import API from "@/services/api";
import { getOrganizations } from "@/services/organizationService";
import { getCompaniesByOrg } from "@/services/companyService";
import { getLocationsByCompany } from "@/services/locationService";
import { getBranchesByCompany } from "@/services/branchService";
import { toast } from "sonner";
import { getPositions } from "@/services/positionService";

type Option = { [k: string]: any };

export default function AddEmployee(): JSX.Element {
  const [loading, setLoading] = useState(false);

  // Lists
  const [organizations, setOrganizations] = useState<Option[]>([]);
  const [companies, setCompanies] = useState<Option[]>([]);
  const [locations, setLocations] = useState<Option[]>([]);
  const [branches, setBranches] = useState<Option[]>([]);
  const [departments, setDepartments] = useState<Option[]>([]);
  const [positions, setPositions] = useState<Option[]>([]);
  const [managers, setManagers] = useState<Option[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Form state
  const [form, setForm] = useState<any>({
    firstName: "",
    lastName: "",
    employeeCode: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    organizationId: "",
    companyId: "",
    locationId: "",
    branchId: "",
    departmentId: "",
    positionId: "",
    managerId: "",
    joiningDate: "",
    employmentType: "FULL_TIME",
    status: "ACTIVE",
    shift: ""
  });

  const [files, setFiles] = useState<{
    photo?: File | null;
    aadhaar?: File | null;
    pan?: File | null;
    resume?: File | null;
  }>({ photo: null, aadhaar: null, pan: null, resume: null });

  const [errors, setErrors] = useState<Record<string, string>>({});

  /* ---------- Helpers to fetch lists (safe response parsing) ---------- */
  const safeFetch = async (fn: () => Promise<any>) => {
    try {
      const res = await fn();
      console.log("safeFetch raw response:", res);

      // support array directly
      if (Array.isArray(res)) return res;

      // axios like response
      const maybe = res?.data ?? res;
      // prefer nested data/content fields
      const result = maybe?.data ?? maybe?.content ?? maybe;

      // if still not array, try to find an array inside
      if (Array.isArray(result)) return result;
      if (Array.isArray(maybe)) return maybe;

      // fallback to empty array
      return [];
    } catch (err) {
      console.error("safeFetch error", err);
      return [];
    }
  };

  const loadOrganizations = async () => {
    const data = await safeFetch(getOrganizations);
    setOrganizations(Array.isArray(data) ? data : []);
  };

  const loadCompanies = async (orgId?: string | number) => {
    if (!orgId) {
      setCompanies([]);
      return;
    }
    const data = await safeFetch(() => getCompaniesByOrg(orgId));
    setCompanies(Array.isArray(data) ? data : []);
  };

  const loadLocations = async (companyId?: string | number) => {
    if (!companyId) {
      setLocations([]);
      return;
    }
    const data = await safeFetch(() => getLocationsByCompany(companyId));
    setLocations(Array.isArray(data) ? data : []);
  };

  const loadBranches = async (companyId?: string | number) => {
    if (!companyId) {
      setBranches([]);
      return;
    }
    const data = await safeFetch(() => getBranchesByCompany(companyId));
    setBranches(Array.isArray(data) ? data : []);
  };

  const loadDepartments = async () => {
    // API: /api/admin/departments
    const res = await safeFetch(() => API.get("/api/admin/departments"));
    setDepartments(Array.isArray(res) ? res : []);
  };

  const loadAllPositions = async () => {
    const res = await safeFetch(() => getPositions());
    setPositions(Array.isArray(res) ? res : []);
  };

  const loadManagers = async () => {
    // managers: users with isManager flag or role - example endpoint
    const res = await safeFetch(() => API.get("/api/admin/users?role=manager"));
    // fallback to users endpoint if above not present
    if (!res || res.length === 0) {
      const all = await safeFetch(() => API.get("/api/admin/users"));
      setManagers(Array.isArray(all) ? all : []);
    } else {
      setManagers(Array.isArray(res) ? res : []);
    }
  };

  useEffect(() => {
    loadOrganizations();
    loadDepartments();
    loadManagers();
    loadAllPositions();
  }, []);

  useEffect(() => {
    // when organization changes, load companies
    if (form.organizationId) {
      loadCompanies(form.organizationId);
      setForm((f: any) => ({ ...f, companyId: "", locationId: "", branchId: "" }));
      setLocations([]);
      setBranches([]);
    } else {
      setCompanies([]);
      setLocations([]);
      setBranches([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.organizationId]);

  useEffect(() => {
    if (form.companyId) {
      loadLocations(form.companyId);
      loadBranches(form.companyId);
      setForm((f: any) => ({ ...f, locationId: "", branchId: "" }));
    } else {
      setLocations([]);
      setBranches([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.companyId]);

  /* ---------- Validation ---------- */
  const validate = (): boolean => {
    const e: Record<string, string> = {};
    if (!form.firstName?.trim()) e.firstName = "First name is required";
    if (!form.lastName?.trim()) e.lastName = "Last name is required";
    if (!form.employeeCode?.trim()) e.employeeCode = "Employee code is required";
    if (!form.email?.trim()) e.email = "Email is required";
    if (!form.companyId) e.companyId = "Company is required";
    if (!form.departmentId) e.departmentId = "Department is required";
    if (!form.positionId) e.positionId = "Position is required";

    // basic email regex
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Invalid email";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ---------- File handlers ---------- */
  const handleFileChange = (type: keyof typeof files, file?: File | null) => {
    setFiles((f) => ({ ...f, [type]: file ?? null }));
  };

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>, type: keyof typeof files) => {
    const f = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    handleFileChange(type, f);
  };

  /* ---------- Submit ---------- */
  const handleSubmit = async () => {
    if (!validate()) {
      toast.error("Please fix form errors");
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();

      payload.append("firstName", form.firstName);
      payload.append("lastName", form.lastName);
      payload.append("employeeCode", form.employeeCode);
      payload.append("email", form.email);
      if (form.phone) payload.append("phone", form.phone);
      if (form.dob) payload.append("dob", form.dob);
      if (form.gender) payload.append("gender", form.gender);

      payload.append("organizationId", String(form.organizationId || ""));
      payload.append("companyId", String(form.companyId || ""));
      if (form.locationId) payload.append("locationId", String(form.locationId));
      if (form.branchId) payload.append("branchId", String(form.branchId));

      payload.append("departmentId", String(form.departmentId || ""));
      payload.append("positionId", String(form.positionId || ""));
      if (form.managerId) payload.append("managerId", String(form.managerId));

      if (form.joiningDate) payload.append("joiningDate", form.joiningDate);
      payload.append("employmentType", form.employmentType || "FULL_TIME");
      payload.append("status", form.status || "ACTIVE");
      if (form.shift) payload.append("shift", form.shift);

      // append files if present
      if (files.photo) payload.append("photo", files.photo);
      if (files.aadhaar) payload.append("aadhaar", files.aadhaar);
      if (files.pan) payload.append("pan", files.pan);
      if (files.resume) payload.append("resume", files.resume);

      // POST to employee endpoint
      const res = await API.post("/api/admin/employees", payload, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const created = res?.data?.data ?? res?.data ?? res;
      console.log("Employee create response:", created);

      toast.success("Employee added successfully");
      // redirect to employees list
      setTimeout(() => {
        window.location.href = "/employees";
      }, 600);
    } catch (err: any) {
      console.error("Add employee failed", err);
      const message = err?.response?.data?.message || "Failed to add employee";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- UI ---------- */
  return (
    <AppLayout title="Add Employee" subtitle="Create a new employee record">
      <div className="p-6 space-y-6">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">First Name *</label>
                <input
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
                {errors.firstName && <div className="text-xs text-red-500 mt-1">{errors.firstName}</div>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Last Name *</label>
                <input
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
                {errors.lastName && <div className="text-xs text-red-500 mt-1">{errors.lastName}</div>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Employee Code *</label>
                <input
                  value={form.employeeCode}
                  onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
                {errors.employeeCode && <div className="text-xs text-red-500 mt-1">{errors.employeeCode}</div>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Email *</label>
                <input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
                {errors.email && <div className="text-xs text-red-500 mt-1">{errors.email}</div>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                <input
                  type="date"
                  value={form.dob || ""}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Photo</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => onSelectFile(e, "photo")}
                  className="mt-2 w-full text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Organization Details</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Organization</label>
                <select
                  value={form.organizationId}
                  onChange={(e) => setForm({ ...form, organizationId: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select organization</option>
                  {(Array.isArray(organizations) ? organizations : []).map((o) => (
                    <option key={o.organizationId ?? o.id} value={o.organizationId ?? o.id}>
                      {o.organizationName ?? o.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Company *</label>
                <select
                  value={form.companyId}
                  onChange={(e) => setForm({ ...form, companyId: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select company</option>
                  {(Array.isArray(companies) ? companies : []).map((c) => (
                    <option key={c.companyId ?? c.id} value={c.companyId ?? c.id}>
                      {c.companyName ?? c.name}
                    </option>
                  ))}
                </select>
                {errors.companyId && <div className="text-xs text-red-500 mt-1">{errors.companyId}</div>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <select
                  value={form.locationId}
                  onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select location</option>
                  {(Array.isArray(locations) ? locations : []).map((l) => (
                    <option key={l.locationId ?? l.id} value={l.locationId ?? l.id}>
                      {l.locationName ?? l.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Branch</label>
                <select
                  value={form.branchId}
                  onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select branch</option>
                  {(Array.isArray(branches) ? branches : []).map((b) => (
                    <option key={b.branchId ?? b.id} value={b.branchId ?? b.id}>
                      {b.branchName ?? b.branch_name ?? b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Job Details</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Department *</label>
                <select
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select department</option>
                  {(Array.isArray(departments) ? departments : []).map((d) => (
                    <option key={d.departmentId ?? d.id} value={d.departmentId ?? d.id}>
                      {d.departmentName ?? d.name}
                    </option>
                  ))}
                </select>
                {errors.departmentId && <div className="text-xs text-red-500 mt-1">{errors.departmentId}</div>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Position *</label>
                <select
                  value={form.positionId}
                  onChange={(e) => setForm({ ...form, positionId: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select position</option>
                  {(Array.isArray(positions) ? positions : []).length === 0 ? (
                    <option value="">{ "No positions found" }</option>
                  ) : (
                    (Array.isArray(positions) ? positions : []).map((p) => (
                      <option key={p.positionId ?? p.id} value={p.positionId ?? p.id}>
                        {p.positionTitle ?? p.positionName ?? p.name}
                      </option>
                    ))
                  )}
                </select>
                {errors.positionId && <div className="text-xs text-red-500 mt-1">{errors.positionId}</div>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Manager</label>
                <select
                  value={form.managerId}
                  onChange={(e) => setForm({ ...form, managerId: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="">Select manager</option>
                  {(Array.isArray(managers) ? managers : []).map((m) => (
                    <option key={m.userId ?? m.id} value={m.userId ?? m.id}>
                      {m.fullName ?? `${m.firstName ?? ""} ${m.lastName ?? ""}`.trim()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Joining Date</label>
                <input
                  type="date"
                  value={form.joiningDate || ""}
                  onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Employment Type</label>
                <select
                  value={form.employmentType}
                  onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="FULL_TIME">Full Time</option>
                  <option value="PART_TIME">Part Time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="INTERN">Intern</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Shift</label>
                <input
                  value={form.shift}
                  onChange={(e) => setForm({ ...form, shift: e.target.value })}
                  placeholder="e.g. Morning"
                  className="mt-2 w-full rounded-lg border px-3 py-2 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Documents</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Aadhaar</label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => onSelectFile(e, "aadhaar")}
                  className="mt-2 w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">PAN</label>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => onSelectFile(e, "pan")}
                  className="mt-2 w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Resume</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => onSelectFile(e, "resume")}
                  className="mt-2 w-full text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Photo (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => onSelectFile(e, "photo")}
                  className="mt-2 w-full text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button onClick={() => (window.location.href = "/employees")} className="h-10 bg-gray-100 text-gray-700">
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="h-10" disabled={loading}>
            {loading ? "Adding..." : "Add Employee"}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}