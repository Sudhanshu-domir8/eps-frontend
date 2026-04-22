import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// ✅ SERVICES
import { getCompaniesByOrganization } from "@/services/orgCompanyService";
import { getDepartmentsByCompany } from "@/services/departmentService";
import { getPositions } from "@/services/positionService"; // ✅ FIXED
import { getEmployeesPage, createEmployee } from "@/services/employeeService";

const AddUserModal = ({ open, setOpen, onSuccess }: any) => {
  const [companies, setCompanies] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [positions, setPositions] = useState<any[]>([]);
  const [managers, setManagers] = useState<any[]>([]);

  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedPosition, setSelectedPosition] = useState("");
  const [selectedManager, setSelectedManager] = useState("");

  const [form, setForm] = useState({
    employeeCode: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfJoining: "",
  });

  const organizationId = localStorage.getItem("organizationId");

  /* ================= LOAD COMPANIES ================= */
  useEffect(() => {
    const fetchCompanies = async () => {
      if (!organizationId) return;

      const data = await getCompaniesByOrganization(Number(organizationId));
      console.log("🏢 Companies:", data);

      setCompanies(data || []);
    };

    fetchCompanies();
  }, [organizationId]);

  /* ================= LOAD DEPARTMENTS ================= */
  useEffect(() => {
    if (!selectedCompany) return;

    const fetchDepartments = async () => {
      const data = await getDepartmentsByCompany(Number(selectedCompany));
      console.log("🏬 Departments:", data);

      setDepartments(data || []);
    };

    fetchDepartments();
  }, [selectedCompany]);

  /* ================= LOAD POSITIONS ================= */
 useEffect(() => {
  const fetchPositions = async () => {
    if (!selectedDepartment) {
      setPositions([]);
      return;
    }

    try {
      const data = await getPositions();

      console.log("💼 Raw Positions:", data);

      const list = Array.isArray(data) ? data : data?.data || [];

      const filtered = list.filter((p: any) => {
        const deptId =
          p.departmentId ??
          p.department_id ??
          p.department?.departmentId ??
          p.department?.id;

        return Number(deptId) === Number(selectedDepartment);
      });

      setPositions(filtered);
    } catch (error) {
      console.error("❌ Position Load Error:", error);
      setPositions([]);
    }
  };

  fetchPositions();
}, [selectedDepartment]);

  /* ================= LOAD MANAGERS ================= */
  useEffect(() => {
    const fetchManagers = async () => {
      const res = await getEmployeesPage(0, 100);

      console.log("👨‍💼 Managers:", res);

      setManagers(res?.content || res?.employees || []); // ✅ SAFE
    };

    fetchManagers();
  }, []);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!selectedCompany || !selectedDepartment || !selectedPosition) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const payload = {
        ...form,
        companyId: Number(selectedCompany),
        departmentId: Number(selectedDepartment),
        positionId: Number(selectedPosition),
        reportingUserId: selectedManager
          ? Number(selectedManager)
          : null,
      };

      console.log("📤 FINAL PAYLOAD:", payload);

      await createEmployee(payload);

      setOpen(false);
      onSuccess && onSuccess();
    } catch (error) {
      console.error("❌ SAVE ERROR:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Employee</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3">

          <Input placeholder="Employee Code"
            value={form.employeeCode}
            onChange={(e) =>
              setForm({ ...form, employeeCode: e.target.value })
            }
          />

          <Input placeholder="First Name"
            value={form.firstName}
            onChange={(e) =>
              setForm({ ...form, firstName: e.target.value })
            }
          />

          <Input placeholder="Last Name"
            value={form.lastName}
            onChange={(e) =>
              setForm({ ...form, lastName: e.target.value })
            }
          />

          <Input placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <Input placeholder="Phone"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
          />

          <Input type="date"
            value={form.dateOfJoining}
            onChange={(e) =>
              setForm({ ...form, dateOfJoining: e.target.value })
            }
          />

          {/* COMPANY */}
          <Select onValueChange={setSelectedCompany}>
            <SelectTrigger>
              <SelectValue placeholder="Select Company" />
            </SelectTrigger>
            <SelectContent>
              {companies.map((c) => (
                <SelectItem key={c.companyId} value={c.companyId.toString()}>
                  {c.companyName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* DEPARTMENT */}
          <Select onValueChange={setSelectedDepartment}>
            <SelectTrigger>
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((d) => (
                <SelectItem key={d.departmentId} value={d.departmentId.toString()}>
                  {d.departmentName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* POSITION */}
{/* POSITION */}
<Select
  value={selectedPosition}
  onValueChange={setSelectedPosition}
>
  <SelectTrigger className="w-full">
    <SelectValue placeholder="Select position" />
  </SelectTrigger>

  <SelectContent className="bg-white z-50 max-h-60 overflow-y-auto">
    {positions.length === 0 ? (
      <div className="p-2 text-sm text-gray-500">
        No positions found
      </div>
    ) : (
      positions.map((p: any, index: number) => {
        const id =
          p.positionId ??
          p.position_id ??
          p.id ??
          index;

        const title =
          p.positionTitle ??
          p.position_title ??
          p.positionTitle?.trim?.() ??
          p.name ??
          p.title ??
          "Unnamed Position";

        return (
          <SelectItem
            key={String(id)}
            value={String(id)}
            className="cursor-pointer text-black"
          >
            {title}
          </SelectItem>
        );
      })
    )}
  </SelectContent>
</Select>

          {/* MANAGER */}
          <Select onValueChange={setSelectedManager}>
            <SelectTrigger>
              <SelectValue placeholder="Select Manager" />
            </SelectTrigger>
            <SelectContent>
              {managers.map((m) => (
                <SelectItem key={m.userId || m.employeeId} value={(m.userId || m.employeeId).toString()}>
                  {m.firstName} {m.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddUserModal;