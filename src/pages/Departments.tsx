"use client";

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom"; // 🔥 ADD
import AppLayout from "@/components/AppLayout";
import { toast } from "sonner";

import {
  getAllDepartments,
  assignDepartmentToCompany,
  createDepartment
} from "@/services/departmentService";

import { getOrganizations } from "@/services/organizationService";
import { getCompaniesByOrg } from "@/services/companyService";

// 🔥 RBAC
import { hasPermission } from "@/utils/permission";

interface Department {
  departmentId: number;
  departmentName: string;
  costCenterCode: string;
  status: "ACTIVE" | "INACTIVE";
}

export default function AssignDepartments() {

  // 🔐 PAGE PROTECTION
  // Keep permission names consistent with route guards (`App.tsx` uses `DEPT_READ`)
  if (!hasPermission("DEPT_READ")) {
    return <Navigate to="/hr" />;
  }

  const [departments, setDepartments] = useState<Department[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<any[]>([]);

  const [selectedOrgId, setSelectedOrgId] = useState<number>(0);
  const [companyId, setCompanyId] = useState<number>(0);
  const [selectedDepartments, setSelectedDepartments] = useState<number[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingOrgs, setLoadingOrgs] = useState(true);
  const [assigning, setAssigning] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [formData, setFormData] = useState({
    departmentName: "",
    costCenterCode: ""
  });

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    await Promise.all([fetchDepartments(), fetchOrgAndCompanies()]);
  };

  const fetchDepartments = async () => {
    try {
      const res = await getAllDepartments();
      setDepartments(res || []);
    } catch {
      toast.error("Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrgAndCompanies = async () => {
    try {
      setLoadingOrgs(true);
      const orgs = await getOrganizations();
      setOrganizations(orgs || []);

      const companyRes = await Promise.all(
        (orgs || []).map((o: any) => getCompaniesByOrg(o.organizationId))
      );

      // `getCompaniesByOrg` returns an array (service-level normalized)
      const allCompanies = companyRes.flatMap((res: any) =>
        Array.isArray(res) ? res : (res?.data || res || [])
      );

      setCompanies(allCompanies);
    } catch {
      toast.error("Failed to load organizations/companies");
      setOrganizations([]);
      setCompanies([]);
    } finally {
      setLoadingOrgs(false);
    }
  };

  useEffect(() => {
    const filtered = companies.filter(
      (c) => Number(c.organizationId) === Number(selectedOrgId)
    );
    setFilteredCompanies(filtered);
  }, [selectedOrgId, companies]);

  const handleSelect = (id: number) => {
    setSelectedDepartments((prev) =>
      prev.includes(id)
        ? prev.filter((d) => d !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedDepartments.length === departments.length) {
      setSelectedDepartments([]);
    } else {
      setSelectedDepartments(departments.map((d) => d.departmentId));
    }
  };

  const handleAssign = async () => {
    if (!companyId || selectedDepartments.length === 0) {
      toast.error("Select company & departments");
      return;
    }

    try {
      setAssigning(true);
      await Promise.all(
        selectedDepartments.map((deptId) =>
          assignDepartmentToCompany({
            departmentId: deptId,
            companyId
          })
        )
      );

      toast.success("Departments assigned successfully");
      setSelectedDepartments([]);
    } catch {
      toast.error("Assign failed");
    } finally {
      setAssigning(false);
    }
  };

  const handleCreateDepartment = async () => {
    if (!formData.departmentName) {
      toast.error("Name required");
      return;
    }

    try {
      await createDepartment(formData);
      toast.success("Department created");

      setOpenModal(false);
      setFormData({ departmentName: "", costCenterCode: "" });

      fetchDepartments();
    } catch {
      toast.error("Create failed");
    }
  };

  return (
    <AppLayout title="Assign Department to Company" subtitle="Manage Mapping">

      <div className="grid grid-cols-3 gap-6 p-6">

        {/* LEFT */}
        <div className="col-span-2 bg-white rounded-2xl shadow p-5">

          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Departments</h2>

            {/* 🔥 CREATE */}
            {hasPermission("DEPT_CREATE") && (
              <button
                onClick={() => setOpenModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                + Add Department
              </button>
            )}
          </div>

          {loading ? "Loading..." : (
            <div className="border rounded overflow-hidden">

              <div className="p-2 border-b bg-gray-50 flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedDepartments.length === departments.length}
                  onChange={handleSelectAll}
                />
                <span>Select All</span>
              </div>

              {departments.map((d) => (
                <div key={d.departmentId} className="flex items-center gap-3 p-2 border-b">
                  <input
                    type="checkbox"
                    checked={selectedDepartments.includes(d.departmentId)}
                    onChange={() => handleSelect(d.departmentId)}
                  />

                  <div className="flex-1">
                    <p>{d.departmentName}</p>
                    <p className="text-xs text-gray-500">{d.costCenterCode}</p>
                  </div>

                  <span>{d.status}</span>
                </div>
              ))}

            </div>
          )}
        </div>

        {/* RIGHT */}
        <div className="bg-white rounded-2xl shadow p-5">

          <h2 className="text-lg font-semibold mb-4">Assign</h2>

          <select
            value={selectedOrgId}
            onChange={(e) => setSelectedOrgId(Number(e.target.value))}
            disabled={loadingOrgs}
          >
            <option value={0}>Select Org</option>
            {organizations.map((o) => (
              <option key={o.organizationId} value={o.organizationId}>
                {o.organizationName}
              </option>
            ))}
          </select>

          <select
            value={companyId}
            onChange={(e) => setCompanyId(Number(e.target.value))}
            disabled={loadingOrgs || !selectedOrgId}
          >
            <option value={0}>Select Company</option>
            {filteredCompanies.map((c) => (
              <option key={c.companyId} value={c.companyId}>
                {c.companyName}
              </option>
            ))}
          </select>

          {/* 🔥 UPDATE */}
          {hasPermission("DEPT_UPDATE") && (
            <button
              onClick={handleAssign}
              disabled={assigning || loadingOrgs}
              className="bg-blue-600 disabled:opacity-60 text-white w-full py-2 mt-4 rounded"
            >
              {assigning ? "Assigning..." : "Assign Departments"}
            </button>
          )}

        </div>

      </div>

    </AppLayout>
  );
}