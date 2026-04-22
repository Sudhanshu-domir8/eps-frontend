import React, { useEffect, useMemo, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  const [pendingLoading, setPendingLoading] = useState<boolean>(false);

  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [userLeaves, setUserLeaves] = useState<LeaveItem[]>([]);
  const [userBalances, setUserBalances] = useState<LeaveBalance[]>([]);
  const [selectedLoading, setSelectedLoading] = useState<boolean>(false);

  const [types, setTypes] = useState<LeaveType[]>([]);

  const [balanceEditState, setBalanceEditState] = useState<Record<string, { totalDays: number; usedDays: number }>>({});
  const [addBalanceOpen, setAddBalanceOpen] = useState<boolean>(false);
  const [newLeaveTypeId, setNewLeaveTypeId] = useState<string>("");
  const [newTotalDays, setNewTotalDays] = useState<number>(0);
  const [newUsedDays, setNewUsedDays] = useState<number>(0);
  const [newYear, setNewYear] = useState<number>(new Date().getFullYear());

  const [statsLoading, setStatsLoading] = useState<boolean>(false);
  const [totalEmployees, setTotalEmployees] = useState<number>(0);
  const [totalLeaveRecords, setTotalLeaveRecords] = useState<number>(0);

  const loadPending = async () => {
    setPendingLoading(true);
    try {
      const res = await getPendingLeaves();
      const arr = Array.isArray(res) ? res : [];
      const pendingOnly = arr.filter((l: LeaveItem) => String(l.status || "").toUpperCase() === "PENDING");
      setPending(pendingOnly);
    } catch (err: any) {
      console.error("loadPending error:", err);
      toast({ title: "Failed to load pending leaves", variant: "destructive" });
      setPending([]);
    } finally {
      setPendingLoading(false);
    }
  };

  const loadUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await getAllUsers();
      const arr = Array.isArray(res) ? res : [];
      setUsers(arr);
      setTotalEmployees(arr.length);
    } catch (err: any) {
      console.error("loadUsers error:", err);
      toast({ title: "Failed to load users", variant: "destructive" });
      setUsers([]);
      setTotalEmployees(0);
    } finally {
      setUsersLoading(false);
    }
  };

  const loadTypes = async () => {
    try {
      const res = await getLeaveTypes();
      setTypes(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("loadTypes error:", err);
    }
  };

  const loadTotalLeavesCount = async () => {
    setStatsLoading(true);
    try {
      const res = await getLeavesByUser(""); // fallback will return safely; services may support all leaves
      const arr = Array.isArray(res) ? res : [];
      setTotalLeaveRecords(arr.length);
    } catch (err) {
      console.error("loadTotalLeavesCount error:", err);
      setTotalLeaveRecords(0);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    loadPending();
    loadUsers();
    loadTypes();
    loadTotalLeavesCount();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const name = `${u.firstName ?? ""} ${u.lastName ?? ""}`.toLowerCase();
      const code = String(u.employeeCode ?? u.code ?? "").toLowerCase();
      const email = String(u.email ?? "").toLowerCase();
      return name.includes(q) || code.includes(q) || email.includes(q);
    });
  }, [users, searchQuery]);

  const selectUser = async (user: any) => {
    setSelectedUser(user);
    setSelectedLoading(true);
    try {
      const uid = user.id ?? user.userId ?? user.employeeId ?? "";
      const [leaves, balances] = await Promise.all([
        getLeavesByUser(uid),
        getLeaveBalance(uid),
      ]);
      setUserLeaves(Array.isArray(leaves) ? leaves : []);
      const balArr = Array.isArray(balances) ? balances : [];
      setUserBalances(balArr);

      const editState: Record<string, { totalDays: number; usedDays: number }> = {};
      balArr.forEach((b) => {
        const id = String(b.balanceId ?? b.id ?? b.leaveTypeId ?? Math.random());
        editState[id] = {
          totalDays: Number(b.total ?? b.totalDays ?? 0),
          usedDays: Number(b.used ?? b.usedDays ?? 0),
        };
      });
      setBalanceEditState(editState);
    } catch (err: any) {
      console.error("selectUser error:", err);
      toast({ title: "Failed to load user details", variant: "destructive" });
      setUserLeaves([]);
      setUserBalances([]);
      setBalanceEditState({});
    } finally {
      setSelectedLoading(false);
    }
  };

  const doApprove = async (leaveId: number) => {
    try {
      setPendingLoading(true);
      await managerApproveLeave(leaveId);
      toast({ title: "Approved" });
      await loadPending();
      if (selectedUser) await selectUser(selectedUser);
      await loadTotalLeavesCount();
    } catch (err: any) {
      console.error("doApprove error:", err);
      toast({ title: "Approve failed", variant: "destructive" });
    } finally {
      setPendingLoading(false);
    }
  };

  const doReject = async (leaveId: number) => {
    try {
      setPendingLoading(true);
      await managerRejectLeave(leaveId);
      toast({ title: "Rejected" });
      await loadPending();
      if (selectedUser) await selectUser(selectedUser);
      await loadTotalLeavesCount();
    } catch (err: any) {
      console.error("doReject error:", err);
      toast({ title: "Reject failed", variant: "destructive" });
    } finally {
      setPendingLoading(false);
    }
  };

  const handleBalanceFieldChange = (id: string, field: "totalDays" | "usedDays", value: number) => {
    setBalanceEditState((s) => ({
      ...s,
      [id]: {
        ...(s[id] || { totalDays: 0, usedDays: 0 }),
        [field]: value,
      },
    }));
  };

  const saveBalance = async (b: LeaveBalance) => {
    const id = b.balanceId ?? b.id ?? b.leaveTypeId ?? "";
    const state = balanceEditState[String(id)];
    if (!state) {
      toast({ title: "Nothing to save", variant: "destructive" });
      return;
    }
    try {
      await updateLeaveBalance(id, { totalDays: state.totalDays, usedDays: state.usedDays });
      toast({ title: "Balance updated" });
      if (selectedUser) await selectUser(selectedUser);
    } catch (err: any) {
      console.error("saveBalance error:", err);
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const removeBalance = async (b: LeaveBalance) => {
    const id = b.balanceId ?? b.id ?? b.leaveTypeId ?? "";
    if (!id) {
      toast({ title: "Invalid balance id", variant: "destructive" });
      return;
    }
    if (!confirm("Delete this leave balance?")) return;
    try {
      await deleteLeaveBalance(id);
      toast({ title: "Balance deleted" });
      if (selectedUser) await selectUser(selectedUser);
    } catch (err: any) {
      console.error("removeBalance error:", err);
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  const createBalance = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!selectedUser) {
      toast({ title: "Select an employee first", variant: "destructive" });
      return;
    }
    if (!newLeaveTypeId || !newTotalDays) {
      toast({ title: "Fill required fields", variant: "destructive" });
      return;
    }
    try {
      await createLeaveBalance({
        userId: selectedUser.id ?? selectedUser.userId ?? selectedUser.employeeId ?? "",
        leaveTypeId: newLeaveTypeId,
        totalDays: newTotalDays,
        usedDays: newUsedDays ?? 0,
        year: newYear,
      });
      toast({ title: "Balance created" });
      setAddBalanceOpen(false);
      setNewLeaveTypeId("");
      setNewTotalDays(0);
      setNewUsedDays(0);
      setNewYear(new Date().getFullYear());
      if (selectedUser) await selectUser(selectedUser);
    } catch (err: any) {
      console.error("createBalance error:", err);
      toast({ title: "Create failed", variant: "destructive" });
    }
  };

  return (
    <AppLayout title="HR - Leave Administration">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="col-span-12 lg:col-span-3">
          <Card className="p-4">
            <CardContent>
              <div className="text-sm text-muted-foreground">Total Employees</div>
              <div className="text-2xl font-bold">{usersLoading ? "..." : totalEmployees}</div>
            </CardContent>
          </Card>
        </div>
        <div className="col-span-12 lg:col-span-3">
          <Card className="p-4">
            <CardContent>
              <div className="text-sm text-muted-foreground">Pending Leaves</div>
              <div className="text-2xl font-bold">{pendingLoading ? "..." : pending.length}</div>
            </CardContent>
          </Card>
        </div>
        <div className="col-span-12 lg:col-span-3">
          <Card className="p-4">
            <CardContent>
              <div className="text-sm text-muted-foreground">Total Leave Records</div>
              <div className="text-2xl font-bold">{statsLoading ? "..." : totalLeaveRecords}</div>
            </CardContent>
          </Card>
        </div>
        <div className="col-span-12 lg:col-span-3">
          <Card className="p-4">
            <CardContent>
              <div className="text-sm text-muted-foreground">Selected Balances</div>
              <div className="text-2xl font-bold">{userBalances.length}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="w-full lg:w-1/3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Pending Requests</h3>
            <div className="text-sm text-muted-foreground">{pending.length}</div>
          </div>

          <div className="space-y-3 h-[70vh] overflow-auto pr-2">
            {pendingLoading && <div className="py-6 text-center">Loading...</div>}
            {!pendingLoading && pending.length === 0 && <div className="py-6 text-center text-muted-foreground">No pending leaves</div>}
            {!pendingLoading &&
              pending.map((p) => (
                <Card key={p.leaveId} className="border hover:shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-medium">{p.employeeName ?? "-"}</div>
                        <div className="text-xs text-muted-foreground">{p.leaveType ?? p.type ?? "-"}</div>
                        <div className="mt-2 text-sm">
                          <span className="font-semibold">{safeDate(p.fromDate)}</span> &nbsp; - &nbsp;
                          <span className="font-semibold">{safeDate(p.toDate)}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Days: {p.totalDays ?? "-"}</div>
                        <div className="text-xs mt-2 text-muted-foreground max-w-md truncate">{p.reason ?? "-"}</div>
                      </div>
                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" onClick={() => doApprove(p.leaveId)}>Approve</Button>
                        <Button variant="destructive" size="sm" onClick={() => doReject(p.leaveId)}>Reject</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>

        <div className="w-full lg:w-2/3">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Employee Directory</h3>
            <div>
              <Input placeholder="Search by name, code or email" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-80" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[34vh] overflow-auto pr-2 mb-4">
            {usersLoading && <div className="col-span-full py-6 text-center">Loading users...</div>}
            {!usersLoading && filteredUsers.length === 0 && <div className="col-span-full py-6 text-center text-muted-foreground">No employees found</div>}
            {!usersLoading &&
              filteredUsers.map((u) => {
                const uid = u.id ?? u.userId ?? u.employeeId ?? Math.random();
                const selected = selectedUser && (selectedUser.id ?? selectedUser.userId ?? selectedUser.employeeId) === uid;
                return (
                  <Card
                    key={uid}
                    className={`p-3 cursor-pointer hover:shadow-sm ${selected ? "ring-2 ring-primary" : ""}`}
                    onClick={() => selectUser(u)}
                  >
                    <CardContent className="p-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium">{(u.firstName ?? "") + (u.lastName ? ` ${u.lastName}` : "") || (u.fullName ?? "-")}</div>
                          <div className="text-xs text-muted-foreground">{u.employeeCode ?? u.code ?? "-"}</div>
                          <div className="text-xs text-muted-foreground">{u.email ?? "-"}</div>
                        </div>
                        <div className="text-xs text-muted-foreground">{u.status ?? "-"}</div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
          </div>

          <div className="border rounded-lg p-4 bg-card">
            {!selectedUser && <div className="text-center text-muted-foreground">Select an employee to view details</div>}

            {selectedUser && (
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h4 className="text-lg font-semibold">{selectedUser.firstName ?? selectedUser.fullName ?? "-" } {selectedUser.lastName ?? ""}</h4>
                    <div className="text-sm text-muted-foreground">{selectedUser.employeeCode ?? selectedUser.code ?? "-"}</div>
                    <div className="text-sm text-muted-foreground">{selectedUser.email ?? "-"}</div>
                  </div>
                  <div>{selectedLoading ? <div className="text-sm">Loading...</div> : <div className="text-sm text-muted-foreground">Details loaded</div>}</div>
                </div>

                <Tabs defaultValue="overview">
                  <TabsList className="mb-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="history">Leave History</TabsTrigger>
                    <TabsTrigger value="manage">Manage Balances</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-4 border rounded bg-white">
                        <div className="text-xs text-muted-foreground">Name</div>
                        <div className="font-medium">{(selectedUser.firstName ?? selectedUser.fullName ?? "-") + (selectedUser.lastName ? ` ${selectedUser.lastName}` : "")}</div>
                      </div>
                      <div className="p-4 border rounded bg-white">
                        <div className="text-xs text-muted-foreground">Code</div>
                        <div className="font-medium">{selectedUser.employeeCode ?? selectedUser.code ?? "-"}</div>
                      </div>
                      <div className="p-4 border rounded bg-white">
                        <div className="text-xs text-muted-foreground">Email</div>
                        <div className="font-medium">{selectedUser.email ?? "-"}</div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="history">
                    <div className="overflow-x-auto">
                      <Table>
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
                          {!selectedLoading && userLeaves.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center text-muted-foreground">No history found</TableCell>
                            </TableRow>
                          )}
                          {!selectedLoading && userLeaves.map((lv) => (
                            <TableRow key={lv.leaveId}>
                              <TableCell>{lv.leaveType ?? lv.type ?? "-"}</TableCell>
                              <TableCell>{safeDate(lv.fromDate)}</TableCell>
                              <TableCell>{safeDate(lv.toDate)}</TableCell>
                              <TableCell>{lv.totalDays ?? "-"}</TableCell>
                              <TableCell>
                                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${statusClass(lv.status)}`}>
                                  {String(lv.status ?? "PENDING").toUpperCase()}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </TabsContent>

                  <TabsContent value="manage">
                    <div className="mb-4 flex items-center justify-between">
                      <h5 className="text-sm font-semibold">Leave Balances</h5>
                      <div>
                        <Button size="sm" onClick={() => setAddBalanceOpen(true)}>+ Add Leave Balance</Button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {selectedLoading && <div className="py-4 text-center">Loading balances...</div>}
                      {!selectedLoading && userBalances.length === 0 && <div className="py-4 text-center text-muted-foreground">No balances found</div>}
                      {!selectedLoading && userBalances.map((b) => {
                        const id = String(b.balanceId ?? b.id ?? b.leaveTypeId ?? Math.random());
                        const state = balanceEditState[id] ?? { totalDays: Number(b.total ?? b.totalDays ?? 0), usedDays: Number(b.used ?? b.usedDays ?? 0) };
                        const balanceVal = (state.totalDays ?? 0) - (state.usedDays ?? 0);
                        return (
                          <div key={id} className="flex items-center gap-3 p-3 border rounded-md">
                            <div className="w-1/3">
                              <div className="text-sm font-medium">{b.leaveTypeName ?? b.label ?? b.type ?? "-"}</div>
                              <div className="text-xs text-muted-foreground">Year: {b.year ?? "-"}</div>
                            </div>
                            <div className="flex-1 grid grid-cols-3 gap-2 items-center">
                              <div>
                                <div className="text-xs text-muted-foreground">Total Days</div>
                                <Input type="number" value={String(state.totalDays ?? 0)} onChange={(e) => handleBalanceFieldChange(id, "totalDays", Number(e.target.value || 0))} />
                              </div>
                              <div>
                                <div className="text-xs text-muted-foreground">Used Days</div>
                                <Input type="number" value={String(state.usedDays ?? 0)} onChange={(e) => handleBalanceFieldChange(id, "usedDays", Number(e.target.value || 0))} />
                              </div>
                              <div>
                                <div className="text-xs text-muted-foreground">Balance</div>
                                <div className="text-sm font-medium">{balanceVal}</div>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              <Button size="sm" onClick={() => saveBalance(b)}>Save</Button>
                              <Button variant="destructive" size="sm" onClick={() => removeBalance(b)}>Delete</Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={addBalanceOpen} onOpenChange={setAddBalanceOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Leave Balance</DialogTitle>
          </DialogHeader>

          <form onSubmit={createBalance} className="space-y-3">
            <div>
              <div className="text-xs mb-1">Leave Type</div>
              <select value={newLeaveTypeId} onChange={(e) => setNewLeaveTypeId(e.target.value)} className="w-full border rounded px-2 py-1">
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
