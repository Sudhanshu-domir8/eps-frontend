"use client";

import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Plus, Pencil, Trash, ToggleLeft } from "lucide-react";

import {
  getEmployeesPage,
  deleteEmployee,
  activateEmployee,
  deactivateEmployee,
} from "@/services/employeeService";

import { getAllDepartments } from "@/services/departmentService";
import { getPositions } from "@/services/positionService";
import API from "@/services/api";

import { toast } from "sonner";

// company service functions (use existing APIs)
import { getCompanies, getCompaniesByOrg } from "@/services/companyService";

// 🔥 RBAC
import { hasPermission } from "@/utils/permission";

const Employees = () => {
  // 🔐 PAGE PROTECTION (FIXED)
  if (!hasPermission("EMP_READ")) {
    return <Navigate to="/hr" />;
  }

  const navigate = useNavigate();

  // ===== STATE =====
  const [employees, setEmployees] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);

  // ===== STATE (companies + selectedCompany) =====
  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<any>("");

  const [departments, setDepartments] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);

  // keep org dropdown visible but do NOT use it to fetch employees
  const [selectedOrg, setSelectedOrg] = useState<any>("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [deleteId, setDeleteId] = useState<number | null>(null);

  /* ================= Helpers ================= */

  const normalizeCompanies = (list: any[]) =>
    (Array.isArray(list) ? list : []).map((c: any) => ({
      ...c,
      companyId: c.companyId ?? c.id ?? c.company_id ?? null,
      companyName: c.companyName ?? c.name ?? c.company_name ?? "",
    }));

  const getCompanyName = (id: number) =>
    companies.find((c) => Number(c.companyId) === Number(id))?.companyName || "-";

  const getDepartmentName = (id: number) =>
    departments.find((d) => d.departmentId === id)?.departmentName || "-";

  const getPositionName = (id: number) =>
    positions.find((p) => p.positionId === id)?.positionTitle || "-";

  const getManagerName = (id: number) => {
    if (!id) return "-";
    const m = employees.find((e) => e.employeeId === id);
    return m ? `${m.firstName || ""} ${m.lastName || ""}` : "-";
  };

  /* ================= LOAD INITIAL DATA ================= */

  const loadInitialData = async () => {
    try {
      // organizations (UI only)
      const orgRes = await API.get("/api/admin/organizations");
      setOrganizations(orgRes.data?.data ?? orgRes.data ?? []);

      // load all employees once
      const empRes = await getEmployeesPage(0, 1000);
      const employeeData = empRes?.employees ?? empRes?.content ?? empRes?.data ?? empRes ?? [];
      setEmployees(Array.isArray(employeeData) ? employeeData : []);

      // load all companies once (use companyService.getCompanies)
      let compData: any[] = [];
      try {
        const res = await getCompanies();
        compData = Array.isArray(res) ? res : res?.data ?? res ?? [];
      } catch (err) {
        // fallback to direct API if companyService.getCompanies fails
        const compRes = await API.get("/api/admin/companies");
        compData = compRes.data?.data ?? compRes.data ?? compRes ?? [];
      }
      setCompanies(normalizeCompanies(compData));

      // other lookups
      const deptRes = await getAllDepartments();
      setDepartments(deptRes || []);

      const posRes = await getPositions();
      setPositions(posRes || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load initial data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================= ORG CHANGE (loads companies for org only) ================= */

  const handleOrgChange = async (value: any) => {
    setSelectedOrg(value);
    setSelectedCompany(""); // reset company selection when org changes

    if (!value) {
      // load all companies
      try {
        let compData: any[] = [];
        try {
          const res = await getCompanies();
          compData = Array.isArray(res) ? res : res?.data ?? res ?? [];
        } catch (err) {
          const compRes = await API.get("/api/admin/companies");
          compData = compRes.data?.data ?? compRes.data ?? compRes ?? [];
        }
        setCompanies(normalizeCompanies(compData));
      } catch (err) {
        console.error("Failed to load companies", err);
        setCompanies([]);
      }
      return;
    }

    // load companies by organization using companyService.getCompaniesByOrg if available
    try {
      let compData: any[] = [];
      try {
        const res = await getCompaniesByOrg(Number(value));
        compData = Array.isArray(res) ? res : res?.data ?? res ?? [];
      } catch (err) {
        // fallback: fetch all companies and filter client-side by organizationId
        const allRes = await getCompanies();
        const all = Array.isArray(allRes) ? allRes : allRes?.data ?? allRes ?? [];
        compData = (all || []).filter(
          (c: any) =>
            Number(c.organizationId ?? c.organization_id ?? c.orgId ?? 0) === Number(value)
        );
      }
      setCompanies(normalizeCompanies(compData));
    } catch (err) {
      console.error("Failed to load companies for organization", err);
      setCompanies([]);
    }
  };

  /* ================= DELETE ================= */

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;

    try {
      await deleteEmployee(deleteId);
      toast.success("Deleted");

      setEmployees((prev) => prev.filter((e) => e.employeeId !== deleteId));
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleteId(null);
    }
  };

  /* ================= TOGGLE ================= */

  const handleToggle = async (emp: any) => {
    try {
      if (emp.status === "ACTIVE") {
        await deactivateEmployee(emp.employeeId);
        toast.success("Deactivated");
        emp.status = "INACTIVE";
      } else {
        await activateEmployee(emp.employeeId);
        toast.success("Activated");
        emp.status = "ACTIVE";
      }

      setEmployees([...employees]);
    } catch {
      toast.error("Failed");
    }
  };

  /* ================= FILTER ================= */

  const filteredEmployees = employees.filter((emp) => {
    // Company filter: if selectedCompany set, only that company's employees
    const empCompanyId = emp.companyId ?? emp.company_id ?? emp.companyId;
    const matchCompany = selectedCompany === ""
      ? true
      : Number(empCompanyId) === Number(selectedCompany);

    // Search filter
    const q = search.toLowerCase();
    const fullName = `${emp.firstName || ""} ${emp.lastName || ""}`.toLowerCase();
    const matchSearch =
      !q ||
      fullName.includes(q) ||
      (emp.email || "").toLowerCase().includes(q) ||
      (emp.employeeCode || "").toLowerCase().includes(q);

    // Status filter
    const matchStatus = statusFilter === "ALL" ? true : emp.status === statusFilter;

    return matchCompany && matchSearch && matchStatus;
  });

  /* ================= UI ================= */

  return (
    <AppLayout title="Employee Management">
      <div className="p-6 space-y-4">
        {/* TOP */}
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <select
              value={selectedOrg}
              onChange={(e) => handleOrgChange(e.target.value === "" ? "" : Number(e.target.value))}
              className="border px-2 rounded"
            >
              <option value="">Select Organization</option>
              {organizations.map((org) => (
                <option key={org.organizationId} value={org.organizationId}>
                  {org.organizationName}
                </option>
              ))}
            </select>

            {/* COMPANY DROPDOWN - shows companies (loaded on page load and updated on org change) */}
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value === "" ? "" : Number(e.target.value))}
              className="border px-2 rounded"
            >
              <option value="">All Companies</option>
              {companies.map((c) => (
                <option key={c.companyId ?? c.id} value={c.companyId ?? c.id}>
                  {c.companyName ?? c.name}
                </option>
              ))}
            </select>

            <Input
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border px-2 rounded"
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          {/* 🔥 CREATE (FIXED) */}
          {hasPermission("EMP_CREATE") && (
            <Button onClick={() => navigate("/hr/add-employee")}>
              <Plus size={16} /> Add Employee
            </Button>
          )}
        </div>

        {/* TABLE */}
        <div className="bg-white p-4 rounded-2xl shadow">
          {loading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredEmployees.map((emp) => (
                  <TableRow key={emp.employeeId}>
                    <TableCell>{emp.employeeCode}</TableCell>
                    <TableCell>{emp.firstName} {emp.lastName}</TableCell>
                    <TableCell>{getCompanyName(emp.companyId ?? emp.company_id)}</TableCell>
                    <TableCell>{getDepartmentName(emp.departmentId)}</TableCell>
                    <TableCell>{getPositionName(emp.positionId)}</TableCell>
                    <TableCell>{getManagerName(emp.reportingManagerId)}</TableCell>

                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs ${
                        emp.status === "ACTIVE"
                          ? "bg-green-100 text-green-600"
                          : "bg-yellow-100 text-yellow-600"
                      }`}>
                        {emp.status}
                      </span>
                    </TableCell>

                    <TableCell className="flex gap-2">
                      {hasPermission("EMP_UPDATE") && (
                        <Button size="icon" variant="ghost"
                          onClick={() => navigate(`/hr/edit-employee/${emp.employeeId}`)}>
                          <Pencil size={16} />
                        </Button>
                      )}

                      {hasPermission("EMP_UPDATE") && (
                        <Button size="icon" variant="ghost"
                          onClick={() => handleToggle(emp)}>
                          <ToggleLeft size={16} />
                        </Button>
                      )}

                      {hasPermission("EMP_DELETE") && (
                        <Button size="icon" variant="ghost"
                          onClick={() => setDeleteId(emp.employeeId)}>
                          <Trash size={16} className="text-red-500" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* DELETE MODAL (UNCHANGED) */}
        {deleteId && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
            <div className="bg-white p-6 rounded-xl">
              <p className="mb-4">Delete this employee?</p>

              <div className="flex gap-2">
                <Button onClick={() => setDeleteId(null)}>Cancel</Button>
                <Button onClick={handleDeleteConfirm}
                  className="bg-red-600 text-white">
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Employees;