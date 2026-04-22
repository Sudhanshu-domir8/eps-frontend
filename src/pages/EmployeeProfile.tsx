import { useParams, Link, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import {
  ArrowLeft, Mail, Phone, MapPin,
  CalendarDays, User
} from "lucide-react";

// 🔥 RBAC
import { hasPermission } from "@/utils/permission";

import { getEmployeesByCompany } from "@/services/employeeService";

const EmployeeProfile = () => {

  // 🔐 PAGE PROTECTION
  if (!hasPermission("EMP_READ")) {
    return <Navigate to="/hr" />;
  }

  const { id } = useParams<{ id: string }>();

  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 🔥 dynamic companyId
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const companyId = user?.companyId || 1;

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await getEmployeesByCompany(companyId);

        const data = res?.data || res || [];

        const found = data.find(
          (emp: any) => String(emp.employeeId) === id
        );

        setEmployee(found);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id, companyId]);

  return (
    <AppLayout
      title="Employee Profile"
      subtitle={`${employee?.firstName || ""} ${employee?.lastName || ""} — ${employee?.employeeCode || ""}`}
    >

      {/* BACK */}
      <div className="mb-4">
        <Link to="/hr/employees">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        </Link>
      </div>

      {/* LOADING */}
      {loading && <p>Loading...</p>}

      {!loading && !employee && <p>Employee not found</p>}

      {!loading && employee && (
        <>
          {/* PROFILE HEADER */}
          <Card className="mb-6">
            <CardContent className="p-6 flex justify-between">
              <div>
                <h2 className="text-xl font-bold">
                  {employee.firstName} {employee.lastName}
                </h2>

                <p className="text-muted-foreground">
                  {employee.positionName} · {employee.departmentName}
                </p>

                <div className="mt-2 text-sm space-y-1">
                  <p><Mail className="inline w-4" /> {employee.email}</p>
                  <p><Phone className="inline w-4" /> {employee.mobile}</p>
                  <p><MapPin className="inline w-4" /> {employee.location || "-"}</p>
                </div>
              </div>

              <div>
                <StatusBadge status={employee.status} />
              </div>
            </CardContent>
          </Card>

          {/* TABS */}
          <Tabs defaultValue="details">

            <TabsList>
              <TabsTrigger value="details">
                <User className="h-4 w-4 mr-1" /> Details
              </TabsTrigger>

              <TabsTrigger value="leaves">
                <CalendarDays className="h-4 w-4 mr-1" /> Leaves
              </TabsTrigger>
            </TabsList>

            {/* DETAILS */}
            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <CardTitle>Employee Details</CardTitle>
                </CardHeader>

                <CardContent className="space-y-2">
                  <p><b>ID:</b> {employee.employeeCode}</p>
                  <p><b>Name:</b> {employee.firstName} {employee.lastName}</p>
                  <p><b>Email:</b> {employee.email}</p>
                  <p><b>Phone:</b> {employee.mobile}</p>
                  <p><b>Department:</b> {employee.departmentName}</p>
                  <p><b>Position:</b> {employee.positionName}</p>
                  <p><b>Joining Date:</b> {employee.joiningDate}</p>
                </CardContent>
              </Card>
            </TabsContent>

            {/* LEAVES */}
            <TabsContent value="leaves">
              <Card>
                <CardHeader>
                  <CardTitle>Leave History</CardTitle>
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
                      <TableRow>
                        <TableCell>Casual</TableCell>
                        <TableCell>2026-01-10</TableCell>
                        <TableCell>2026-01-12</TableCell>
                        <TableCell>Approved</TableCell>
                      </TableRow>
                    </TableBody>

                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

          </Tabs>
        </>
      )}

    </AppLayout>
  );
};

export default EmployeeProfile;