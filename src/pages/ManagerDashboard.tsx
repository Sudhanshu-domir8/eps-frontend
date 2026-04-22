import { useMemo, useState } from "react";
import AppLayout from "@/components/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ManagerApprovals from "@/components/manager/ManagerApprovals";
import ManagerDepartments from "@/components/manager/ManagerDepartments";
import ManagerDepartmentInsights from "@/components/manager/ManagerDepartmentInsights";
import ManagerOverview from "@/components/manager/ManagerOverview";
import ManagerTeamTable from "@/components/manager/ManagerTeamTable";
import { departmentSummaries, documentReviews, leaveRequests, teamMembers } from "@/components/manager/data";

const ManagerDashboard = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMembers = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();

    if (!normalizedQuery) {
      return teamMembers;
    }

    return teamMembers.filter((member) =>
      [member.name, member.role, member.department, member.reportingTo, member.employeeType]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [searchTerm]);

  const directReports = teamMembers.filter((member) => member.employeeType === "Direct report").length;

  return (
    <AppLayout
      title="Manager Dashboard"
      subtitle="Department coverage, team visibility, and manager approvals in one place"
    >
      <div className="space-y-6">
        <ManagerOverview
          teamCount={teamMembers.length}
          departmentCount={departmentSummaries.length}
          pendingApprovals={leaveRequests.length + documentReviews.length}
          directReports={directReports}
        />

        <ManagerDepartments />

        <Tabs defaultValue="team" className="space-y-6">
          <TabsList>
            <TabsTrigger value="team">Team View</TabsTrigger>
            <TabsTrigger value="approvals">Approvals</TabsTrigger>
            <TabsTrigger value="insights">Department Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="team" className="mt-0">
            <ManagerTeamTable
              members={filteredMembers}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
          </TabsContent>

          <TabsContent value="approvals" className="mt-0">
            <ManagerApprovals />
          </TabsContent>

          <TabsContent value="insights" className="mt-0">
            <ManagerDepartmentInsights />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default ManagerDashboard;

