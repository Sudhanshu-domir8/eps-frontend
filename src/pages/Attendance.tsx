import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatusBadge from "@/components/StatusBadge";
import { Search, RefreshCw } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Navigate } from "react-router-dom";
import { useEffect, useMemo, useState, useRef } from "react";
import API from "@/services/api";
import { toast } from "sonner";
import { hasPermission } from "@/utils/permission";

type AttendanceRecord = {
  attendanceId: number;
  employeeId: number;
  employeeName: string;
  attendanceDate?: string;
  checkIn?: string | null;
  checkOut?: string | null;
  status?: string | null;
  remarks?: string | null;
};

const STATUS_OPTIONS = [
  "PRESENT",
  "ABSENT",
  "HALF_DAY",
  "ON_LEAVE",
  "LATE",
] as const;

type StatusOption = typeof STATUS_OPTIONS[number];

function formatTime(value?: string | null) {
  if (!value) return "—";

  try {
    const dt = value.includes("T")
      ? new Date(value)
      : new Date(`1970-01-01T${value}`);

    return dt.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

function formatDate(value?: string) {
  if (!value) return "—";

  try {
    const dt = value.includes("T")
      ? new Date(value)
      : new Date(`${value}T00:00:00`);

    return dt.toLocaleDateString();
  } catch {
    return value;
  }
}

function computeHours(
  checkIn?: string | null,
  checkOut?: string | null
) {
  if (!checkIn || !checkOut) return "—";

  try {
    const inDate = checkIn.includes("T")
      ? new Date(checkIn)
      : new Date(`1970-01-01T${checkIn}`);

    const outDate = checkOut.includes("T")
      ? new Date(checkOut)
      : new Date(`1970-01-01T${checkOut}`);

    let diff = (outDate.getTime() - inDate.getTime()) / 1000;
    if (diff < 0) diff = 0;

    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);

    return `${hours}h ${minutes}m`;
  } catch {
    return "—";
  }
}

const Attendance = (): JSX.Element => {
  if (!hasPermission("HR_ATTENDANCE_READ")) {
    return <Navigate to="/unauthorized" replace />;
  }

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [query, setQuery] = useState("");
  const [modifiedIds, setModifiedIds] = useState<Set<number>>(new Set());

  const originalRef = useRef<Map<number, AttendanceRecord>>(new Map());

  const canUpdate = hasPermission("ATTENDANCE_UPDATE");

  const fetchAttendance = async () => {
    setLoading(true);

    try {
      const res = await API.get("/api/attendance/today");

      console.log("Attendance API:", res.data);

      const raw = res?.data?.data ?? res?.data ?? [];
      const arr = Array.isArray(raw) ? raw : [];

      const mapped: AttendanceRecord[] = arr.map((r: any) => ({
        attendanceId: Number(
          r.attendanceId ?? r.id ?? 0
        ),

        employeeId: Number(
          r.employeeId ?? r.userId ?? 0
        ),

        employeeName:
          r.employeeName ??
          r.employee_name ??
          r.name ??
          `Employee ${r.employeeId ?? r.userId ?? ""}`,

        attendanceDate:
          r.attendanceDate ??
          r.attendance_date ??
          r.date ??
          "",

        checkIn:
          r.checkIn ??
          r.check_in ??
          null,

        checkOut:
          r.checkOut ??
          r.check_out ??
          null,

        status:
          r.status ??
          null,

        remarks:
          r.remarks ??
          null,
      }));

      setRecords(mapped);

      const map = new Map<number, AttendanceRecord>();
      mapped.forEach((row) => {
        map.set(row.employeeId, { ...row });
      });

      originalRef.current = map;
      setModifiedIds(new Set());
    } catch (err: any) {
      console.error(err);
      toast.error(
        err?.response?.data?.message ??
          "Failed to load attendance"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAttendance();
  }, []);

  const handleMarkAllPresent = async () => {
    if (!canUpdate) {
      toast.error("No update permission");
      return;
    }

    setSubmitting(true);

    try {
      await API.post("/api/attendance/mark-all-present");
      toast.success("All employees marked present");
      await fetchAttendance();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ??
          "Failed to mark all present"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onRowChange = (
    employeeId: number,
    changes: Partial<AttendanceRecord>
  ) => {
    setRecords((prev) =>
      prev.map((row) =>
        row.employeeId === employeeId
          ? { ...row, ...changes }
          : row
      )
    );

    const original = originalRef.current.get(employeeId);
    const current =
      records.find((r) => r.employeeId === employeeId) ??
      original;

    const updated = {
      ...current,
      ...changes,
    } as AttendanceRecord;

    const changed =
      !original ||
      String(original.status ?? "") !==
        String(updated.status ?? "") ||
      String(original.remarks ?? "") !==
        String(updated.remarks ?? "");

    setModifiedIds((prev) => {
      const next = new Set(prev);

      if (changed) next.add(employeeId);
      else next.delete(employeeId);

      return next;
    });
  };

  const revertRow = (employeeId: number) => {
    const original = originalRef.current.get(employeeId);
    if (!original) return;

    setRecords((prev) =>
      prev.map((row) =>
        row.employeeId === employeeId
          ? { ...original }
          : row
      )
    );

    setModifiedIds((prev) => {
      const next = new Set(prev);
      next.delete(employeeId);
      return next;
    });
  };

  const saveChanges = async () => {
    if (!canUpdate) {
      toast.error("No update permission");
      return;
    }

    if (modifiedIds.size === 0) {
      toast.info("No changes to save");
      return;
    }

    setSubmitting(true);

    try {
      const payloads = records.filter((row) =>
        modifiedIds.has(row.employeeId)
      );

      await Promise.all(
        payloads.map((row) =>
          API.put("/api/attendance/mark-status", {
            employeeId: row.employeeId,
            status: row.status,
            remarks: row.remarks,
          })
        )
      );

      toast.success("Attendance updated");
      await fetchAttendance();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ??
          "Failed to save changes"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return records;

    return records.filter((row) => {
      return (
        row.employeeName.toLowerCase().includes(q) ||
        String(row.employeeId).includes(q)
      );
    });
  }, [records, query]);

  const summary = useMemo(() => {
    const present = records.filter(
      (r) => r.status === "PRESENT"
    ).length;

    const absent = records.filter(
      (r) => r.status === "ABSENT"
    ).length;

    const late = records.filter(
      (r) => r.status === "LATE"
    ).length;

    const onLeave = records.filter(
      (r) => r.status === "ON_LEAVE"
    ).length;

    return {
      present,
      absent,
      late,
      onLeave,
    };
  }, [records]);

  return (
    <AppLayout
      title="Attendance"
      subtitle="Manual attendance management"
    >
      {/* SUMMARY */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Present
            </p>
            <p className="text-2xl font-bold text-green-600">
              {summary.present}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Absent
            </p>
            <p className="text-2xl font-bold text-red-600">
              {summary.absent}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Late
            </p>
            <p className="text-2xl font-bold text-yellow-600">
              {summary.late}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              On Leave
            </p>
            <p className="text-2xl font-bold text-blue-600">
              {summary.onLeave}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ACTIONS */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button
            variant="outline"
            disabled={!canUpdate || submitting}
            onClick={() => void handleMarkAllPresent()}
          >
            Mark All Present
          </Button>

          <Button
            variant="ghost"
            disabled={loading || submitting}
            onClick={() => void fetchAttendance()}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>

          <Button
            disabled={
              !canUpdate ||
              modifiedIds.size === 0 ||
              submitting
            }
            onClick={() => void saveChanges()}
          >
            Save Changes
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            className="pl-9 w-64"
            placeholder="Search employee..."
            value={query}
            onChange={(e) =>
              setQuery(e.target.value)
            }
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-lg border bg-card overflow-auto">
        {loading ? (
          <div className="p-10 text-center">
            Loading attendance...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            No attendance records found.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Check In</TableHead>
                <TableHead>Check Out</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Remarks</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filtered.map((row) => {
                const changed = modifiedIds.has(
                  row.employeeId
                );

                return (
                  <TableRow
                    key={
                      row.attendanceId ||
                      row.employeeId
                    }
                  >
                    <TableCell>
                      {row.employeeId}
                    </TableCell>

                    <TableCell>
                      {row.employeeName}
                    </TableCell>

                    <TableCell>
                      {formatDate(
                        row.attendanceDate
                      )}
                    </TableCell>

                    <TableCell>
                      {formatTime(row.checkIn)}
                    </TableCell>

                    <TableCell>
                      {formatTime(row.checkOut)}
                    </TableCell>

                    <TableCell>
                      {computeHours(
                        row.checkIn,
                        row.checkOut
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <select
                          className="border rounded px-2 py-1"
                          value={
                            row.status ?? ""
                          }
                          disabled={!canUpdate}
                          onChange={(e) =>
                            onRowChange(
                              row.employeeId,
                              {
                                status:
                                  e.target
                                    .value as StatusOption,
                              }
                            )
                          }
                        >
                          <option value="">
                            --
                          </option>

                          {STATUS_OPTIONS.map(
                            (s) => (
                              <option
                                key={s}
                                value={s}
                              >
                                {s}
                              </option>
                            )
                          )}
                        </select>

                        <StatusBadge
                          status={
                            row.status ?? ""
                          }
                        />
                      </div>
                    </TableCell>

                    <TableCell>
                      <input
                        className="border rounded px-2 py-1 w-full"
                        value={
                          row.remarks ?? ""
                        }
                        disabled={!canUpdate}
                        placeholder="Remarks"
                        onChange={(e) =>
                          onRowChange(
                            row.employeeId,
                            {
                              remarks:
                                e.target.value,
                            }
                          )
                        }
                      />
                    </TableCell>

                    <TableCell>
                      <Button
                        size="sm"
                        variant={
                          changed
                            ? "secondary"
                            : "ghost"
                        }
                        disabled={!changed}
                        onClick={() =>
                          revertRow(
                            row.employeeId
                          )
                        }
                      >
                        Revert
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="mt-4 text-sm text-muted-foreground">
        Showing {filtered.length} records
      </div>
    </AppLayout>
  );
};

export default Attendance;