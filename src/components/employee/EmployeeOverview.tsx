import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import StatusBadge from "@/components/StatusBadge";
import { useToast } from "@/hooks/use-toast";
import {
  CalendarDays, Clock3, Download, FileText, HeartHandshake,
  Mail, Phone, ReceiptText, ShieldCheck, UserRound,
} from "lucide-react";

import { getEmployeesByCompany } from "@/services/employeeService";

type LeaveStatus = "Pending" | "Approved" | "Rejected";

type LeaveRequest = {
  id: number;
  type: string;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: LeaveStatus;
};

type EmployeeDocument = {
  id: number;
  name: string;
  type: string;
  uploadDate: string;
  status: "ACTIVE" | "PENDING" | "INACTIVE";
};

const leaveBalance = [
  { label: "Casual Leave", remaining: 9, total: 12 },
  { label: "Sick Leave", remaining: 8, total: 10 },
  { label: "Earned Leave", remaining: 10, total: 15 },
  { label: "Comp Off", remaining: 2, total: 3 },
];

const initialLeaveRequests: LeaveRequest[] = [
  { id: 1, type: "Casual", from: "2026-03-08", to: "2026-03-09", days: 2, reason: "Family event", status: "Pending" },
];

const documents: EmployeeDocument[] = [
  { id: 1, name: "Aadhar Card", type: "Identity", uploadDate: "2025-11-02", status: "ACTIVE" },
];

const leaveStatusStyles: Record<LeaveStatus, string> = {
  Pending: "bg-secondary text-secondary-foreground",
  Approved: "bg-primary/10 text-primary",
  Rejected: "bg-destructive/10 text-destructive",
};

const EmployeeOverview = () => {
  const { toast } = useToast();

  // ✅ STATE
  const [employee, setEmployee] = useState<any>(null);
  const [requests, setRequests] = useState(initialLeaveRequests);

  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const [leaveType, setLeaveType] = useState("");
  const [leaveFrom, setLeaveFrom] = useState("");
  const [leaveTo, setLeaveTo] = useState("");
  const [leaveReason, setLeaveReason] = useState("");

  // ✅ API CALL
  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await getEmployees(1); // 👈 change companyId if needed
        const data = res.data?.data || res.data || [];

        console.log("EMPLOYEE API:", data);

        if (data.length > 0) {
          setEmployee(data[0]); // first employee
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchEmployee();
  }, []);

  const pendingRequests = useMemo(
    () => requests.filter((r) => r.status === "Pending").length,
    [requests]
  );

  const activeDocuments = useMemo(
    () => documents.filter((d) => d.status === "ACTIVE").length,
    []
  );

  const totalLeaveRemaining = useMemo(
    () => leaveBalance.reduce((t, i) => t + i.remaining, 0),
    []
  );

  const resetLeaveForm = () => {
    setLeaveType("");
    setLeaveFrom("");
    setLeaveTo("");
    setLeaveReason("");
  };

  const handleApplyLeave = () => {
    if (!leaveType || !leaveFrom || !leaveTo || !leaveReason.trim()) {
      toast({ title: "Missing details", variant: "destructive" });
      return;
    }

    const fromDate = new Date(leaveFrom);
    const toDate = new Date(leaveTo);

    const days =
      Math.floor((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    setRequests((current) => [
      {
        id: current.length + 1,
        type: leaveType,
        from: leaveFrom,
        to: leaveTo,
        days,
        reason: leaveReason,
        status: "Pending",
      },
      ...current,
    ]);

    setIsLeaveDialogOpen(false);
    resetLeaveForm();
  };

  return (
    <>
      <div className="space-y-6">

        {/* ✅ EMPLOYEE CARD */}
        <Card>
          <CardContent className="p-6 flex justify-between">
            <div>
              <h2 className="text-xl font-bold">
                Welcome back, {employee?.name || "Loading..."}
              </h2>
              <p>
                Employee ID: {employee?.employeeCode || "-"}
              </p>
              <p>
                Department: {employee?.departmentName || "-"}
              </p>
            </div>

            <div>
              <p><Mail className="inline w-4" /> {employee?.email}</p>
              <p><Phone className="inline w-4" /> {employee?.phone}</p>
            </div>
          </CardContent>
        </Card>

        {/* ✅ STATS */}
        <div className="grid grid-cols-4 gap-4">
          <Card><CardContent>Leave: {totalLeaveRemaining}</CardContent></Card>
          <Card><CardContent>Docs: {activeDocuments}</CardContent></Card>
          <Card><CardContent>Pending: {pendingRequests}</CardContent></Card>
          <Card><CardContent>Attendance: 96%</CardContent></Card>
        </div>

        {/* ✅ LEAVE TABLE */}
        <Card>
          <CardHeader>
            <CardTitle>Leave Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>To</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {requests.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.type}</TableCell>
                    <TableCell>{r.from}</TableCell>
                    <TableCell>{r.to}</TableCell>
                    <TableCell>{r.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </>
  );
};

export default EmployeeOverview;