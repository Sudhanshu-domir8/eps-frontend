import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { hasPermission } from "@/utils/permission";
import { Navigate } from "react-router-dom";
import {
  getPendingLeaves,
  managerApproveLeave,
  managerRejectLeave,
  getAllUsers,
  getLeavesByUser,
  getLeaveBalance,
  getLeaveTypes,
  getAllLeaves,
  createLeaveBalance,
  updateLeaveBalance,
  deleteLeaveBalance,
  LeaveItem,
  LeaveBalance,
  LeaveType,
} from "@/services/leaveService";

const safeDate = (d?: string) => {
  if (!d) return "-";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return d;
  return dt.toLocaleDateString();
};

const statusClass = (s?: string) => {
  const st = String(s || "").toUpperCase();
  if (st === "APPROVED") return "bg-green-100 text-green-700";
  if (st === "REJECTED") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
};

const HRLeaves: React.FC = () => {
  if (!hasPermission("HR_LEAVE_READ")) {
    return <Navigate to="/hr" />;
  }

  const { toast } = useToast();

  const [pending, setPending] = useState<LeaveItem[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState<string>("");

  // Modal + selected employee state
  const [selectedEmployee, setSelectedEmployee] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedEmployeeLeaves, setSelectedEmployeeLeaves] = useState<LeaveItem[]>([]);
  const [selectedEmployeeBalance, setSelectedEmployeeBalance] = useState<LeaveBalance[]>([]);
  const [selectedLoading, setSelectedLoading] = useState(false);

  const [types, setTypes] = useState<LeaveType[]>([]);
  const [allLeavesCount, setAllLeavesCount] = useState<number>(0);

  const [balanceEditState, setBalanceEditState] = useState<Record<string, { totalDays: number; usedDays: number }>>({});
  const [addBalanceOpen, setAddBalanceOpen] = useState(false);
  const [newBalanceType, setNewBalanceType] = useState<string>("");
  const [newTotalDays, setNewTotalDays] = useState<number>(0);
  const [newUsedDays, setNewUsedDays] = useState<number>(0);
  const [newYear, setNewYear] = useState<number>(new Date().getFullYear());

  const [statsLoading, setStatsLoading] = useState(false);
  const [totalEmployees, setTotalEmployees] = useState<number>(0);

  const [activeTab, setActiveTab] = useState<"overview" | "history" | "manage">("overview");

  const fetchPending = async () => {
    setPendingLoading(true);
    try {
      const data = await getPendingLeaves();
      const arr = Array.isArray(data) ? data : [];
      const pendingOnly = arr.filter((l: LeaveItem) => String(l.status || "").toUpperCase() === "PENDING");
      setPending(pendingOnly);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed to load pending leaves", variant: "destructive" });
      setPending([]);
    } finally {
      setPendingLoading(false);
    }
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const data = await getAllUsers();
      const arr = Array.isArray(data) ? data : [];
      setUsers(arr);
      setTotalEmployees(arr.length);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed to load users", variant: "destructive" });
      setUsers([]);
      setTotalEmployees(0);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchTypes = async () => {
    try {
      const t = await getLeaveTypes();
      setTypes(Array.isArray(t) ? t : []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllLeavesCount = async () => {
    setStatsLoading(true);
    try {
      const all = await getAllLeaves();
      setAllLeavesCount(Array.isArray(all) ? all.length : 0);
    } catch (err) {
      console.error(err);
      setAllLeavesCount(0);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
    fetchUsers();
    fetchTypes();
    fetchAllLeavesCount();
  }, []);

  // load selected employee details (leaves + balances)
  const refreshSelectedEmployee = async (emp: any) => {
    if (!emp) return;
    setSelectedLoading(true);
    try {
      const uid = emp.id ?? emp.userId ?? emp.employeeId ?? "";
      const [leaves, balance] = await Promise.all([getLeavesByUser(uid), getLeaveBalance(uid)]);
      setSelectedEmployeeLeaves(Array.isArray(leaves) ? leaves : []);
      const balances = Array.isArray(balance) ? balance : [];
      setSelectedEmployeeBalance(balances);
      const editState: Record<string, { totalDays: number; usedDays: number }> = {};
      balances.forEach((b) => {
        const id = String(b.balanceId ?? b.id ?? b.leaveTypeId ?? Math.random());
        editState[id] = {
          totalDays: Number(b.total ?? b.totalDays ?? 0),
          usedDays: Number(b.used ?? b.usedDays ?? 0),
        };
      });
      setBalanceEditState(editState);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed to load employee details", variant: "destructive" });
      setSelectedEmployeeLeaves([]);
      setSelectedEmployeeBalance([]);
      setBalanceEditState({});
    } finally {
      setSelectedLoading(false);
    }
  };

  // open modal with employee
  const handleSelectEmployee = (emp: any) => {
    setSelectedEmployee(emp);
    setActiveTab("overview");
    setIsModalOpen(true);
    refreshSelectedEmployee(emp);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
    setSelectedEmployeeLeaves([]);
    setSelectedEmployeeBalance([]);
    setBalanceEditState({});
  };

  // ESC key to close modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isModalOpen) closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isModalOpen]);

  const handleApprove = async (leaveId: number) => {
    try {
      setPendingLoading(true);
      await managerApproveLeave(leaveId);
      toast({ title: "Leave approved" });
      await fetchPending();
      if (selectedEmployee) await refreshSelectedEmployee(selectedEmployee);
      await fetchAllLeavesCount();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Approve failed", variant: "destructive" });
    } finally {
      setPendingLoading(false);
    }
  };

  const handleReject = async (leaveId: number) => {
    try {
      setPendingLoading(true);
      await managerRejectLeave(leaveId);
      toast({ title: "Leave rejected" });
      await fetchPending();
      if (selectedEmployee) await refreshSelectedEmployee(selectedEmployee);
      await fetchAllLeavesCount();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Reject failed", variant: "destructive" });
    } finally {
      setPendingLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const name = `${u.firstName ?? ""} ${u.lastName ?? ""}`.toLowerCase();
      const code = String(u.employeeCode ?? u.code ?? "").toLowerCase();
      return name.includes(q) || code.includes(q) || (u.email ?? "").toLowerCase().includes(q);
    });
  }, [users, userSearch]);

  const handleBalanceChange = (id: string, field: "totalDays" | "usedDays", value: number) => {
    setBalanceEditState((s) => ({
      ...s,
      [id]: {
        ...s[id],
        [field]: value,
      },
    }));
  };

  const handleSaveBalance = async (b: LeaveBalance) => {
    const id = String(b.balanceId ?? b.id ?? b.leaveTypeId ?? "");
    const state = balanceEditState[id];
    if (!state) return;
    try {
      await updateLeaveBalance(b.balanceId ?? b.id ?? b.leaveTypeId ?? "", {
        totalDays: state.totalDays,
        usedDays: state.usedDays,
      });
      toast({ title: "Balance updated" });
      if (selectedEmployee) await refreshSelectedEmployee(selectedEmployee);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const handleDeleteBalance = async (b: LeaveBalance) => {
    const id = b.balanceId ?? b.id ?? b.leaveTypeId ?? "";
    if (!id) {
      toast({ title: "Cannot delete: invalid id", variant: "destructive" });
      return;
    }
    if (!confirm("Delete this leave balance?")) return;
    try {
      await deleteLeaveBalance(id);
      toast({ title: "Balance deleted" });
      if (selectedEmployee) await refreshSelectedEmployee(selectedEmployee);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  const handleCreateBalance = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedEmployee) {
      toast({ title: "Select an employee first", variant: "destructive" });
      return;
    }
    if (!newBalanceType || !newTotalDays) {
      toast({ title: "Fill required fields", variant: "destructive" });
      return;
    }
    try {
      await createLeaveBalance({
        userId: selectedEmployee.id ?? selectedEmployee.userId ?? selectedEmployee.employeeId ?? "",
        leaveTypeId: newBalanceType,
        totalDays: newTotalDays,
        usedDays: newUsedDays ?? 0,
        year: newYear,
      });
      toast({ title: "Balance created" });
      setAddBalanceOpen(false);
      setNewBalanceType("");
      setNewTotalDays(0);
      setNewUsedDays(0);
      setNewYear(new Date().getFullYear());
      await refreshSelectedEmployee(selectedEmployee);
    } catch (err: any) {
      console.error(err);
      toast({ title: "Create failed", variant: "destructive" });
    }
  };

  return (
    <AppLayout title="HR Admin - Leaves">
      <div className="min-w-0 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 min-w-0">
          <div className="col-span-12 lg:col-span-3 min-w-0">
            <Card className="p-4">
              <CardContent>
                <div className="text-sm text-muted-foreground">Total Employees</div>
                <div className="text-2xl font-bold">{usersLoading ? "..." : totalEmployees}</div>
              </CardContent>
            </Card>
          </div>
          <div className="col-span-12 lg:col-span-3 min-w-0">
            <Card className="p-4">
              <CardContent>
                <div className="text-sm text-muted-foreground">Pending Leaves</div>
                <div className="text-2xl font-bold">{pendingLoading ? "..." : pending.length}</div>
              </CardContent>
            </Card>
          </div>
          <div className="col-span-12 lg:col-span-3 min-w-0">
            <Card className="p-4">
              <CardContent>
                <div className="text-sm text-muted-foreground">Total Leave Records</div>
                <div className="text-2xl font-bold">{statsLoading ? "..." : allLeavesCount}</div>
              </CardContent>
            </Card>
          </div>
          <div className="col-span-12 lg:col-span-3 min-w-0">
            <Card className="p-4">
              <CardContent>
                <div className="text-sm text-muted-foreground">Selected Balances</div>
                <div className="text-2xl font-bold">{selectedEmployeeBalance.length}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 min-w-0">
          <div className="w-full lg:w-1/3 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Pending Requests</h3>
              <div className="text-sm text-muted-foreground">{pending.length}</div>
            </div>

            <div className="space-y-3 min-w-0">
              {pendingLoading && <div className="py-6 text-center">Loading pending...</div>}
              {!pendingLoading && pending.length === 0 && <div className="py-6 text-center text-muted-foreground">No pending leaves</div>}
              {!pendingLoading &&
                pending.map((p) => (
                  <Card key={p.leaveId} className="border hover:shadow-sm min-w-0">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between min-w-0">
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{p.employeeName ?? "-"}</div>
                          <div className="text-xs text-muted-foreground truncate">{p.leaveType ?? p.type ?? "-"}</div>
                          <div className="mt-2 text-sm">
                            <span className="font-semibold">{safeDate(p.fromDate)}</span> &nbsp; - &nbsp;
                            <span className="font-semibold">{safeDate(p.toDate)}</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">Days: {p.totalDays ?? "-"}</div>
                          <div className="text-xs mt-2 text-muted-foreground truncate">{p.reason ?? "-"}</div>
                        </div>
                        <div className="flex flex-col gap-2 ml-4">
                          <Button size="sm" onClick={() => handleApprove(p.leaveId)}>Approve</Button>
                          <Button variant="destructive" size="sm" onClick={() => handleReject(p.leaveId)}>Reject</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>

          <div className="w-full lg:w-2/3 min-w-0">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Employees</h3>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Search by name, code or email"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-80 min-w-0"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-2 min-w-0">
              {usersLoading && <div className="col-span-full py-6 text-center">Loading users...</div>}
              {!usersLoading && filteredUsers.length === 0 && <div className="col-span-full py-6 text-center text-muted-foreground">No employees found</div>}
              {!usersLoading &&
                filteredUsers.map((u) => {
                  const uid = u.id ?? u.userId ?? u.employeeId ?? Math.random();
                  return (
                    <Card
                      key={uid}
                      className={`p-3 cursor-pointer hover:shadow-sm min-w-0`}
                      onClick={() => handleSelectEmployee(u)}
                    >
                      <CardContent className="p-2 min-w-0">
                        <div className="flex items-center justify-between min-w-0">
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{(u.firstName ?? "") + (u.lastName ? ` ${u.lastName}` : "") || (u.fullName ?? "-")}</div>
                            <div className="text-xs text-muted-foreground truncate">{u.employeeCode ?? u.code ?? "-"}</div>
                            <div className="text-xs text-muted-foreground truncate break-all min-w-0">{u.email ?? "-"}</div>
                          </div>
                          <div className="text-xs text-muted-foreground">{u.status ?? "-"}</div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>

            {/* Inline details removed — moved to centered modal */}
          </div>
        </div>
      </div>

      {/* Employee Details Modal (new clean implementation) */}
      {isModalOpen && selectedEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onMouseDown={closeModal}
          role="dialog"
          aria-modal="true"
        >
          {/* overlay behind modal */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-black/50" />
          </div>

          {/* modal box */}
          <div
            className="relative z-10 w-full max-w-5xl bg-white rounded-2xl shadow-2xl border max-h-[90vh] flex flex-col overflow-hidden"
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="min-w-0 flex items-center gap-3">
                <h3 className="text-lg font-semibold truncate">
                  {(selectedEmployee.firstName ?? selectedEmployee.fullName ?? "-") + (selectedEmployee.lastName ? ` ${selectedEmployee.lastName}` : "")}
                </h3>

                {(() => {
                  const st = String(selectedEmployee.status ?? "").toUpperCase();
                  const badgeClass =
                    st === "ACTIVE"
                      ? "bg-green-100 text-green-700"
                      : st === "INACTIVE"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700";
                  return (
                    <span
                      className={`inline-flex items-center ${badgeClass} rounded-full px-3 py-1 text-sm font-medium`}
                    >
                      {st || "-"}
                    </span>
                  );
                })()}
              </div>

              <div className="flex items-start gap-2">
                <button
                  aria-label="Close"
                  onClick={closeModal}
                  className="ml-4 text-muted-foreground hover:text-foreground p-2 rounded-md"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* tabs bar */}
            <div className="p-4 border-b bg-white">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTab("overview")}
                  className={`px-4 py-2 rounded-lg text-sm ${activeTab === "overview" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"}`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={`px-4 py-2 rounded-lg text-sm ${activeTab === "history" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"}`}
                >
                  Leave History
                </button>
                <button
                  onClick={() => setActiveTab("manage")}
                  className={`px-4 py-2 rounded-lg text-sm ${activeTab === "manage" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"}`}
                >
                  Manage Balances
                </button>
              </div>
            </div>

            {/* content */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === "overview" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded bg-white min-w-0">
                    <div className="text-xs text-muted-foreground">Name</div>
                    <div className="font-medium truncate">{(selectedEmployee.firstName ?? selectedEmployee.fullName ?? "-") + (selectedEmployee.lastName ? ` ${selectedEmployee.lastName}` : "")}</div>
                  </div>
                  <div className="p-4 border rounded bg-white min-w-0">
                    <div className="text-xs text-muted-foreground">Code</div>
                    <div className="font-medium truncate">{selectedEmployee.employeeCode ?? selectedEmployee.code ?? "-"}</div>
                  </div>
                  <div className="p-4 border rounded bg-white min-w-0">
                    <div className="text-xs text-muted-foreground">Email</div>
                    <div className="font-medium truncate break-all min-w-0">{selectedEmployee.email ?? "-"}</div>
                  </div>
                </div>
              )}

              {activeTab === "history" && (
                <div className="min-w-0">
                  <div className="overflow-x-auto">
                    <Table className="w-full table-fixed">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>From</TableHead>
                          <TableHead>To</TableHead>
                          <TableHead>Days</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedLoading && (
                          <TableRow>
                            <TableCell colSpan={5}>Loading...</TableCell>
                          </TableRow>
                        )}
                        {!selectedLoading && selectedEmployeeLeaves.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">No history found</TableCell>
                          </TableRow>
                        )}
                        {!selectedLoading && selectedEmployeeLeaves.map((lv) => (
                          <TableRow key={lv.leaveId}>
                            <TableCell className="break-words">{lv.leaveType ?? lv.type ?? "-"}</TableCell>
                            <TableCell className="break-words">{safeDate(lv.fromDate)}</TableCell>
                            <TableCell className="break-words">{safeDate(lv.toDate)}</TableCell>
                            <TableCell className="break-words">{lv.totalDays ?? "-"}</TableCell>
                            <TableCell className="break-words">
                              <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${statusClass(lv.status)}`}>
                                {String(lv.status ?? "PENDING").toUpperCase()}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {activeTab === "manage" && (
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <h5 className="text-sm font-semibold">Leave Balances</h5>
                    <div>
                      <Button size="sm" onClick={() => setAddBalanceOpen(true)}>+ Add Leave Balance</Button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {selectedLoading && <div className="py-4 text-center">Loading balances...</div>}
                    {!selectedLoading && selectedEmployeeBalance.length === 0 && <div className="py-4 text-center text-muted-foreground">No balances found</div>}
                    {!selectedLoading && selectedEmployeeBalance.map((b) => {
                      const id = String(b.balanceId ?? b.id ?? b.leaveTypeId ?? Math.random());
                      const edit = balanceEditState[id] ?? { totalDays: Number(b.total ?? b.totalDays ?? 0), usedDays: Number(b.used ?? b.usedDays ?? 0) };
                      const balanceVal = (edit.totalDays ?? 0) - (edit.usedDays ?? 0);
                      return (
                        <div key={id} className="flex items-center gap-3 p-3 border rounded-md min-w-0">
                          <div className="w-1/3 min-w-0">
                            <div className="text-sm font-medium truncate">{b.leaveTypeName ?? b.label ?? b.type ?? "-"}</div>
                            <div className="text-xs text-muted-foreground">Year: {b.year ?? "-"}</div>
                          </div>
                          <div className="flex-1 grid grid-cols-3 gap-2 items-center min-w-0">
                            <div>
                              <div className="text-xs text-muted-foreground">Total Days</div>
                              <Input type="number" value={String(edit.totalDays ?? 0)} onChange={(e) => handleBalanceChange(id, "totalDays", Number(e.target.value || 0))} />
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Used Days</div>
                              <Input type="number" value={String(edit.usedDays ?? 0)} onChange={(e) => handleBalanceChange(id, "usedDays", Number(e.target.value || 0))} />
                            </div>
                            <div>
                              <div className="text-xs text-muted-foreground">Balance</div>
                              <div className="text-sm font-medium">{balanceVal}</div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button size="sm" onClick={() => handleSaveBalance(b)}>Save</Button>
                            <Button variant="destructive" size="sm" onClick={() => handleDeleteBalance(b)}>Delete</Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Balance Dialog (kept as existing dialog) */}
      <Dialog open={addBalanceOpen} onOpenChange={setAddBalanceOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Leave Balance</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateBalance} className="space-y-3">
            <div>
              <div className="text-xs mb-1">Leave Type</div>
              <select value={newBalanceType} onChange={(e) => setNewBalanceType(e.target.value)} className="w-full border rounded px-2 py-1">
                <option value="">Select type</option>
                {types.map((t) => (
                  <option key={t.id} value={String(t.id)}>{t.name}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <div className="text-xs mb-1">Total Days</div>
                <Input type="number" value={String(newTotalDays)} onChange={(e) => setNewTotalDays(Number(e.target.value || 0))} />
              </div>
              <div>
                <div className="text-xs mb-1">Used Days</div>
                <Input type="number" value={String(newUsedDays)} onChange={(e) => setNewUsedDays(Number(e.target.value || 0))} />
              </div>
              <div>
                <div className="text-xs mb-1">Year</div>
                <Input type="number" value={String(newYear)} onChange={(e) => setNewYear(Number(e.target.value || new Date().getFullYear()))} />
              </div>
            </div>

            <DialogFooter>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default HRLeaves;