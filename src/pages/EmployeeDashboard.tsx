import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom"; // ADD
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { toast } from "@/components/ui/sonner";
import AddUserModal from "./AddUserModal";

import {
  getEmployeesPage,
  deleteEmployee,
  activateEmployee,
  deactivateEmployee
} from "@/services/employeeService";

import { Plus, Trash2, Power } from "lucide-react";

// 🔥 RBAC
import { hasPermission } from "@/utils/permission";

const EmployeeDashboard = () => {

  // 🔐 PAGE PROTECTION (FIXED ONLY)
  if (!hasPermission("EMP_READ")) {
    return <Navigate to="/hr" />;
  }

  const [employees, setEmployees] = useState<any[]>([]);
  const [open, setOpen] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState("");
  const [selectedEmp, setSelectedEmp] = useState<any>(null);

  const fetchEmployees = async () => {
    try {
      const res = await getEmployeesPage(0, 10);
      setEmployees(res?.employees || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleDeleteClick = (emp: any) => {
    setSelectedEmp(emp);
    setActionType("DELETE");
    setConfirmOpen(true);
  };

  const handleToggleClick = (emp: any) => {
    setSelectedEmp(emp);
    setActionType(emp.status === "ACTIVE" ? "DEACTIVATE" : "ACTIVATE");
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    try {
      if (actionType === "DELETE") {
        await deleteEmployee(selectedEmp.employeeId);
        toast.success("Deleted successfully");
      }

      if (actionType === "ACTIVATE") {
        await activateEmployee(selectedEmp.employeeId);
        toast.success("Employee activated");
      }

      if (actionType === "DEACTIVATE") {
        await deactivateEmployee(selectedEmp.employeeId);
        toast.success("Employee deactivated");
      }

      setConfirmOpen(false);
      fetchEmployees();
    } catch (err) {
      toast.error("Operation failed");
    }
  };

  return (
    <AppLayout title="Employee Management" subtitle="Manage all employees in your organization">

      <div className="p-6 space-y-4">

        {/* Header */}
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Employees</h2>

          {/* 🔥 CREATE (FIXED ONLY) */}
          {hasPermission("EMP_CREATE") && (
            <Button
              onClick={() => setOpen(true)}
              className="flex items-center gap-2 rounded-lg h-10"
            >
              <Plus className="h-4 w-4" />
              Add Employee
            </Button>
          )}
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl shadow-sm border p-4">

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {employees.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-gray-500">
                    No employees found
                  </TableCell>
                </TableRow>
              ) : (
                employees.map((emp) => (
                  <TableRow key={emp.employeeId}>

                    <TableCell>
                      {emp.firstName} {emp.lastName}
                    </TableCell>

                    <TableCell>{emp.email || "-"}</TableCell>

                    <TableCell className="text-center">
                      {emp.status}
                    </TableCell>

                    <TableCell>
                      <div className="flex justify-center gap-1">

                        {/* 🔥 UPDATE (FIXED ONLY) */}
                        {hasPermission("EMP_UPDATE") && (
                          <button onClick={() => handleToggleClick(emp)}>
                            <Power className="h-4 w-4" />
                          </button>
                        )}

                        {/* 🔥 DELETE (FIXED ONLY) */}
                        {hasPermission("EMP_DELETE") && (
                          <button onClick={() => handleDeleteClick(emp)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </button>
                        )}

                      </div>
                    </TableCell>

                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

        </div>

        {/* MODAL SAME */}
        <AddUserModal
          open={open}
          setOpen={setOpen}
          onSuccess={fetchEmployees}
        />

        {/* CONFIRM MODAL SAME */}
        {confirmOpen && (
          <div className="fixed inset-0 flex items-center justify-center">
            <div className="bg-white p-6 rounded">
              <p>Confirm?</p>
              <Button onClick={handleConfirm}>Yes</Button>
            </div>
          </div>
        )}

      </div>

    </AppLayout>
  );
};

export default EmployeeDashboard;