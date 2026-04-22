import AppLayout from "@/components/AppLayout";
import { useEffect, useState } from "react";
import API from "@/services/api";
import { Navigate } from "react-router-dom";
import { hasPermission } from "@/utils/permission";

interface Employee {
  employeeId: number | string;
  fullName: string;
}

interface Department {
  departmentId: number | string;
  departmentName: string;
}

interface Position {
  positionId: number | string;
  positionTitle: string;
}

const EmployeeTransfer = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);

  const [selectedEmp, setSelectedEmp] = useState<string>("");
  const [departmentId, setDepartmentId] = useState<string>("");
  const [positionId, setPositionId] = useState<string>("");
  const [reportingUserId, setReportingUserId] = useState<string>("");
  const [effectiveDate, setEffectiveDate] = useState<string>("");
  const [remarks, setRemarks] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  if (!hasPermission("EMP_TRANSFER")) {
    return <Navigate to="/unauthorized" replace />;
  }

  const resolveCurrentUser = (): any => {
    try {
      const raw = localStorage.getItem("auth");
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed?.user ?? parsed;
      }
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  };

  const getLoggedInUserId = (): number | null => {
    const user = resolveCurrentUser();
    const idVal = user?.userId ?? user?.id ?? user?.user_id;
    const n = Number(idVal);
    return Number.isFinite(n) ? n : null;
  };

  useEffect(() => {
    fetchDropdowns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchDropdowns = async () => {
    setLoading(true);
    setError("");
    try {
      const [empRes, deptRes, posRes] = await Promise.all([
        API.get("/api/admin/employees/list"),
        API.get("/api/admin/employees/departments"),
        API.get("/api/admin/employees/positions"),
      ]);

      const empData = empRes.data?.data ?? empRes.data ?? [];
      const deptData = deptRes.data?.data ?? deptRes.data ?? [];
      const posData = posRes.data?.data ?? posRes.data ?? [];

      const mappedEmployees: Employee[] = Array.isArray(empData)
        ? empData.map((e: any) => ({
            employeeId: e.employeeId ?? e.id ?? e.userId,
            fullName: `${(e.firstName || "").trim()} ${(e.lastName || "").trim()}`.trim() || e.employeeCode || "Unknown",
          }))
        : [];

      const mappedDepartments: Department[] = Array.isArray(deptData)
        ? deptData.map((d: any) => ({
            departmentId: d.departmentId ?? d.id,
            departmentName: d.departmentName ?? d.name ?? "",
          }))
        : [];

      const mappedPositions: Position[] = Array.isArray(posData)
        ? posData.map((p: any) => ({
            positionId: p.positionId ?? p.id,
            positionTitle: p.positionTitle ?? p.title ?? "",
          }))
        : [];

      setEmployees(mappedEmployees);
      setDepartments(mappedDepartments);
      setPositions(mappedPositions);
    } catch (err: any) {
      console.error("fetchDropdowns error:", err?.response?.data ?? err?.message ?? err);
      setError(err?.response?.data?.message ?? "Failed to load dropdown data");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedEmp("");
    setDepartmentId("");
    setPositionId("");
    setReportingUserId("");
    setEffectiveDate("");
    setRemarks("");
  };

  const handleSubmit = async () => {
    if (!selectedEmp || !departmentId || !positionId) {
      alert("Please select employee, department and position.");
      return;
    }

    const requestedByUserId = getLoggedInUserId();
    if (!requestedByUserId) {
      alert("Session expired. Please login again.");
      return;
    }

    setSubmitting(true);
    try {
      const url = `/api/admin/employees/${encodeURIComponent(selectedEmp)}/transfer`;

      const payload: any = {
        requestedByUserId,
        departmentId: Number(departmentId),
        positionId: Number(positionId),
      };

      if (reportingUserId) payload.reportingUserId = Number(reportingUserId);
      if (effectiveDate) payload.effectiveDate = effectiveDate;
      if (remarks) payload.remarks = remarks;

      const res = await API.post(url, payload);

      const msg = res.data?.message ?? "Employee transfer request submitted successfully.";
      alert(msg);

      resetForm();
      fetchDropdowns();
    } catch (err: any) {
      console.error("transfer error:", err?.response?.data ?? err?.message ?? err);
      const msg = err?.response?.data?.message ?? "Transfer request failed.";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout title="Employee Transfer" subtitle="Transfer employee with approval workflow">
      <div className="max-w-3xl mx-auto bg-white shadow rounded-xl p-6">
        {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}

        {!loading && error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Employee */}
            <div>
              <label className="block text-sm font-medium mb-1">Employee</label>
              <select value={selectedEmp} onChange={(e) => setSelectedEmp(e.target.value)} className="w-full border rounded px-3 py-2">
                <option value="">Select Employee</option>
                {employees.map((emp) => (
                  <option key={String(emp.employeeId)} value={String(emp.employeeId)}>
                    {emp.fullName}
                  </option>
                ))}
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="block text-sm font-medium mb-1">Department</label>
              <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className="w-full border rounded px-3 py-2">
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={String(dept.departmentId)} value={String(dept.departmentId)}>
                    {dept.departmentName}
                  </option>
                ))}
              </select>
            </div>

            {/* Position */}
            <div>
              <label className="block text-sm font-medium mb-1">Position</label>
              <select value={positionId} onChange={(e) => setPositionId(e.target.value)} className="w-full border rounded px-3 py-2">
                <option value="">Select Position</option>
                {positions.map((pos) => (
                  <option key={String(pos.positionId)} value={String(pos.positionId)}>
                    {pos.positionTitle}
                  </option>
                ))}
              </select>
            </div>

            {/* Reporting Manager */}
            <div>
              <label className="block text-sm font-medium mb-1">Reporting Manager</label>
              <select value={reportingUserId} onChange={(e) => setReportingUserId(e.target.value)} className="w-full border rounded px-3 py-2">
                <option value="">Select Manager</option>
                {employees.map((emp) => (
                  <option key={String(emp.employeeId)} value={String(emp.employeeId)}>
                    {emp.fullName}
                  </option>
                ))}
              </select>
            </div>

            {/* Effective Date */}
            <div>
              <label className="block text-sm font-medium mb-1">Effective Date</label>
              <input type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} className="w-full border rounded px-3 py-2" />
            </div>

            {/* Remarks */}
            <div>
              <label className="block text-sm font-medium mb-1">Remarks</label>
              <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional remarks" className="w-full border rounded px-3 py-2" />
            </div>

            {/* Button */}
            <div className="md:col-span-2 pt-2">
              <button onClick={handleSubmit} disabled={submitting} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded disabled:opacity-50">
                {submitting ? "Submitting..." : "Submit Transfer Request"}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default EmployeeTransfer;