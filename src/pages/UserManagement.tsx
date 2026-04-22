import { useState, useEffect } from "react";
import AppLayout from "@/components/AppLayout";
import {
  Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";

import { Plus, Trash2, Power } from "lucide-react";
import { toast } from "@/components/ui/sonner";

// ✅ FIXED IMPORTS
import {
  getUsers,
  updateUserStatus,
  createUser
} from "../services/userService";

import { getOrganizations } from "../services/organizationService";
import { getCompaniesByOrg } from "../services/companyService";

const UserManagement = () => {

  const [users, setUsers] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);

  const [openModal, setOpenModal] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [actionType, setActionType] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    companyId: ""
  });

  /* ================= FETCH ================= */

  const fetchUsers = async () => {
    try {
      console.log("📥 Fetch Users");
      const res = await getUsers();
      console.log("✅ Users:", res);
      setUsers(res || []);
    } catch (err) {
      console.error("❌ Users Error:", err);
      toast.error("Failed to load users");
    }
  };

  const fetchAllCompanies = async () => {
    try {
      console.log("📥 Fetch Organizations");
      const orgs = await getOrganizations();

      const companyRes = await Promise.all(
        (orgs || []).map((o: any) => getCompaniesByOrg(o.organizationId))
      );

      const allCompanies = companyRes.flatMap(
        (r: any) => Array.isArray(r) ? r : r?.data || []
      );

      console.log("✅ Companies:", allCompanies);

      setCompanies(allCompanies || []);
    } catch (err) {
      console.error("❌ Companies Error:", err);
      toast.error("Failed to load companies");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchAllCompanies();
  }, []);

  /* ================= STATS ================= */

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === "ACTIVE").length,
    inactive: users.filter(u => u.status === "INACTIVE").length
  };

  /* ================= HELPERS ================= */

  const getCompanyName = (user: any) => {
    if (!user?.organizationId) return "-";

    const company = companies.find(
      (c) => c.organizationId === user.organizationId
    );

    return company?.companyName || `Org-${user.organizationId}`;
  };

  /* ================= ACTION ================= */

  const handleToggleClick = (user: any) => {
    console.log("🔁 Toggle Click:", user);

    setSelectedUser(user);
    setActionType(user.status === "ACTIVE" ? "DEACTIVATE" : "ACTIVATE");
    setConfirmOpen(true);
  };

  const handleDeleteClick = (user: any) => {
    console.log("🗑 Delete Click:", user);

    setSelectedUser(user);
    setActionType("DELETE");
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    try {
      if (!selectedUser) return;

      console.log("⚙️ Confirm Action:", actionType, selectedUser);

      if (actionType === "ACTIVATE" || actionType === "DEACTIVATE") {
        const newStatus =
          actionType === "ACTIVATE" ? "ACTIVE" : "INACTIVE";

        setUsers(prev =>
          prev.map(u =>
            u.userId === selectedUser.userId
              ? { ...u, status: newStatus }
              : u
          )
        );

        await updateUserStatus(selectedUser.userId, newStatus);

        toast.success(
          `User ${newStatus === "ACTIVE" ? "Activated" : "Deactivated"}`
        );
      }

      if (actionType === "DELETE") {
        setUsers(prev =>
          prev.filter(u => u.userId !== selectedUser.userId)
        );

        toast.success("User deleted");
      }

      setConfirmOpen(false);

    } catch (err) {
      console.error("❌ Action Error:", err);
      toast.error("Operation failed");
      fetchUsers();
    }
  };

  /* ================= CREATE ================= */

  const handleSave = async () => {
    if (!form.firstName || !form.email || !form.companyId) {
      toast.error("All fields required");
      return;
    }

    try {
      console.log("📤 Create User:", form);

      await createUser({
        ...form,
        companyId: Number(form.companyId)
      });

      toast.success("User created");

      setOpenModal(false);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        companyId: ""
      });

      fetchUsers();

    } catch (err: any) {
      console.error("❌ Create Error:", err);
      toast.error(err?.response?.data?.message || "Create failed");
    }
  };

  /* ================= UI ================= */

  return (
    <AppLayout title="User Management" subtitle="Manage users">

      <div className="space-y-6">

        {/* STATS */}
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4">
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className="text-xs">Total</p>
          </CardContent></Card>

          <Card><CardContent className="p-4">
            <p className="text-2xl font-bold">{stats.active}</p>
            <p className="text-xs">Active</p>
          </CardContent></Card>

          <Card><CardContent className="p-4">
            <p className="text-2xl font-bold">{stats.inactive}</p>
            <p className="text-xs">Inactive</p>
          </CardContent></Card>
        </div>

        {/* TABLE */}
        <Card>
          <CardHeader className="flex justify-between items-center">
            <CardTitle>All Users</CardTitle>

            <Button onClick={() => setOpenModal(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </CardHeader>

          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-6">
                      No users found
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map(user => (
                    <TableRow key={user.userId}>
                      <TableCell>
                        {user.fullName || `${user.firstName || ""} ${user.lastName || ""}`}
                      </TableCell>

                      <TableCell>{user.email}</TableCell>

                      <TableCell>{getCompanyName(user)}</TableCell>

                      <TableCell>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          user.status === "ACTIVE"
                            ? "bg-green-100 text-green-600"
                            : "bg-gray-100 text-gray-500"
                        }`}>
                          {user.status}
                        </span>
                      </TableCell>

                      <TableCell>
                        <div className="flex justify-center gap-2">

                          <button onClick={() => handleToggleClick(user)}>
                            <Power className="h-4 w-4 text-blue-600" />
                          </button>

                          <button onClick={() => handleDeleteClick(user)}>
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </button>

                        </div>
                      </TableCell>

                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* ADD MODAL */}
        {openModal && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl w-[400px] space-y-4 shadow-lg">

              <h2 className="text-lg font-semibold">Add User</h2>

              <input
                className="border p-2 w-full rounded"
                placeholder="First Name"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />

              <input
                className="border p-2 w-full rounded"
                placeholder="Last Name"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />

              <input
                className="border p-2 w-full rounded"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />

              <select
                className="border p-2 w-full rounded"
                value={form.companyId}
                onChange={(e) => setForm({ ...form, companyId: e.target.value })}
              >
                <option value="">Select Company</option>
                {companies.map(c => (
                  <option key={c.companyId} value={c.companyId}>
                    {c.companyName}
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2 pt-3">
                <Button variant="secondary" onClick={() => setOpenModal(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  Create
                </Button>
              </div>

            </div>
          </div>
        )}

      </div>

    </AppLayout>
  );
};

export default UserManagement;