export type TodayStatus = "Present" | "On Leave" | "WFH" | "In Training" | "Escalation Desk";

export interface DepartmentSummary {
  id: string;
  name: string;
  manager: string;
  headcount: number;
  presentToday: number;
  pendingLeaves: number;
  pendingDocuments: number;
  focus: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  reportingTo: string;
  employeeType: string;
  status: "ACTIVE" | "INACTIVE";
  todayStatus: TodayStatus;
  shift: string;
  workload: string;
}

export interface LeaveRequest {
  id: number;
  employee: string;
  empId: string;
  department: string;
  reportingManager: string;
  type: string;
  from: string;
  to: string;
  days: number;
  reason: string;
}

export interface DocumentReview {
  id: number;
  employee: string;
  empId: string;
  department: string;
  document: string;
  type: string;
  uploadedOn: string;
  reportingManager: string;
}

export interface DepartmentInsight {
  department: string;
  headline: string;
  metrics: Array<{
    label: string;
    value: string;
    note: string;
  }>;
}

export interface ManagerChecklistItem {
  title: string;
  owner: string;
  department: string;
  due: string;
  priority: string;
}

export const departmentSummaries: DepartmentSummary[] = [
  {
    id: "support",
    name: "Support",
    manager: "Priya Nair",
    headcount: 9,
    presentToday: 8,
    pendingLeaves: 2,
    pendingDocuments: 1,
    focus: "Resolve premium tickets within 20 minutes and coach two new agents.",
  },
  {
    id: "engineering",
    name: "Engineering",
    manager: "David Ross",
    headcount: 12,
    presentToday: 10,
    pendingLeaves: 1,
    pendingDocuments: 2,
    focus: "Stabilize sprint 14 release and coordinate cross-team bug triage.",
  },
  {
    id: "sales",
    name: "Sales",
    manager: "Monica Reed",
    headcount: 7,
    presentToday: 6,
    pendingLeaves: 1,
    pendingDocuments: 0,
    focus: "Prepare quarter-close handoff and refresh enterprise pipeline coverage.",
  },
];

export const teamMembers: TeamMember[] = [
  {
    id: "EMP001",
    name: "Sarah Johnson",
    role: "Senior Support Executive",
    department: "Support",
    reportingTo: "Priya Nair",
    employeeType: "Direct report",
    status: "ACTIVE",
    todayStatus: "Present",
    shift: "Morning",
    workload: "12 open tickets",
  },
  {
    id: "EMP002",
    name: "Mike Chen",
    role: "Technical Support Analyst",
    department: "Support",
    reportingTo: "Priya Nair",
    employeeType: "Direct report",
    status: "ACTIVE",
    todayStatus: "Escalation Desk",
    shift: "General",
    workload: "Priority queue",
  },
  {
    id: "EMP003",
    name: "Emily Davis",
    role: "QA Engineer",
    department: "Engineering",
    reportingTo: "David Ross",
    employeeType: "Cross-team visibility",
    status: "ACTIVE",
    todayStatus: "WFH",
    shift: "General",
    workload: "Regression cycle",
  },
  {
    id: "EMP004",
    name: "James Wilson",
    role: "Sales Executive",
    department: "Sales",
    reportingTo: "Monica Reed",
    employeeType: "Cross-team visibility",
    status: "INACTIVE",
    todayStatus: "On Leave",
    shift: "Field",
    workload: "Client travel",
  },
  {
    id: "EMP005",
    name: "Lisa Anderson",
    role: "Customer Success Lead",
    department: "Support",
    reportingTo: "Priya Nair",
    employeeType: "Direct report",
    status: "ACTIVE",
    todayStatus: "Present",
    shift: "Evening",
    workload: "Renewal callbacks",
  },
  {
    id: "EMP006",
    name: "Robert Taylor",
    role: "Backend Developer",
    department: "Engineering",
    reportingTo: "David Ross",
    employeeType: "Cross-team visibility",
    status: "ACTIVE",
    todayStatus: "Present",
    shift: "General",
    workload: "API release",
  },
  {
    id: "EMP007",
    name: "Asha Verma",
    role: "Support Trainer",
    department: "Support",
    reportingTo: "Priya Nair",
    employeeType: "Direct report",
    status: "ACTIVE",
    todayStatus: "In Training",
    shift: "Morning",
    workload: "New joiner batch",
  },
  {
    id: "EMP008",
    name: "Noah Patel",
    role: "Sales Operations Analyst",
    department: "Sales",
    reportingTo: "Monica Reed",
    employeeType: "Cross-team visibility",
    status: "ACTIVE",
    todayStatus: "Present",
    shift: "General",
    workload: "Forecast cleanup",
  },
];

export const leaveRequests: LeaveRequest[] = [
  {
    id: 1,
    employee: "Sarah Johnson",
    empId: "EMP001",
    department: "Support",
    reportingManager: "Priya Nair",
    type: "Casual",
    from: "2026-03-08",
    to: "2026-03-09",
    days: 2,
    reason: "Family event",
  },
  {
    id: 2,
    employee: "Emily Davis",
    empId: "EMP003",
    department: "Engineering",
    reportingManager: "David Ross",
    type: "Earned",
    from: "2026-03-12",
    to: "2026-03-14",
    days: 3,
    reason: "Vacation",
  },
  {
    id: 3,
    employee: "James Wilson",
    empId: "EMP004",
    department: "Sales",
    reportingManager: "Monica Reed",
    type: "Sick",
    from: "2026-03-06",
    to: "2026-03-06",
    days: 1,
    reason: "Medical checkup",
  },
];

export const documentReviews: DocumentReview[] = [
  {
    id: 1,
    employee: "Lisa Anderson",
    empId: "EMP005",
    department: "Support",
    document: "Shift Allowance Form",
    type: "Allowance",
    uploadedOn: "2026-03-02",
    reportingManager: "Priya Nair",
  },
  {
    id: 2,
    employee: "Robert Taylor",
    empId: "EMP006",
    department: "Engineering",
    document: "Security Training Certificate",
    type: "Compliance",
    uploadedOn: "2026-03-01",
    reportingManager: "David Ross",
  },
];

export const departmentInsights: DepartmentInsight[] = [
  {
    department: "Support",
    headline: "Coverage is healthy, but evening queue response time is slipping.",
    metrics: [
      { label: "SLA hit rate", value: "94%", note: "Down 2% from last week" },
      { label: "Average handling", value: "08m", note: "Within department target" },
      { label: "Escalations", value: "11", note: "Mostly payment-related" },
    ],
  },
  {
    department: "Engineering",
    headline: "Release readiness improved after mid-sprint bug triage.",
    metrics: [
      { label: "Sprint progress", value: "78%", note: "6 stories remain" },
      { label: "Production bugs", value: "3", note: "All assigned" },
      { label: "Code review aging", value: "1.2d", note: "Below threshold" },
    ],
  },
  {
    department: "Sales",
    headline: "Pipeline is strong, but territory follow-ups need manager attention.",
    metrics: [
      { label: "Quarter quota", value: "86%", note: "4 deals near close" },
      { label: "Active demos", value: "19", note: "7 enterprise" },
      { label: "Renewal risk", value: "5", note: "Needs support sync" },
    ],
  },
];

export const managerChecklist: ManagerChecklistItem[] = [
  {
    title: "Finalize support weekend roster",
    owner: "Priya Nair",
    department: "Support",
    due: "Today",
    priority: "High",
  },
  {
    title: "Approve sprint exception requests",
    owner: "David Ross",
    department: "Engineering",
    due: "Tomorrow",
    priority: "Medium",
  },
  {
    title: "Review enterprise handoff coverage",
    owner: "Monica Reed",
    department: "Sales",
    due: "This week",
    priority: "High",
  },
];
