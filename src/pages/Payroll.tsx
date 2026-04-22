import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Filter, Download, DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

const payrollSummary = [
  { label: "Total Payroll", value: "$485,200", icon: DollarSign, change: "+2.4%" },
  { label: "Avg Salary", value: "$3,110", icon: TrendingUp, change: "+1.2%" },
  { label: "Deductions", value: "$42,300", icon: TrendingDown, change: "-0.5%" },
  { label: "Net Payout", value: "$442,900", icon: DollarSign, change: "+2.1%" },
];

const payrollData = [
  { id: "EMP001", name: "Sarah Johnson", department: "Engineering", basic: "$4,500", allowances: "$800", deductions: "$530", net: "$4,770", status: "Processed" },
  { id: "EMP002", name: "Mike Chen", department: "Design", basic: "$4,000", allowances: "$600", deductions: "$460", net: "$4,140", status: "Processed" },
  { id: "EMP003", name: "Emily Davis", department: "Marketing", basic: "$3,800", allowances: "$500", deductions: "$430", net: "$3,870", status: "Pending" },
  { id: "EMP004", name: "James Wilson", department: "Sales", basic: "$3,500", allowances: "$700", deductions: "$420", net: "$3,780", status: "Pending" },
  { id: "EMP005", name: "Lisa Anderson", department: "HR", basic: "$3,600", allowances: "$550", deductions: "$415", net: "$3,735", status: "Processed" },
  { id: "EMP006", name: "Robert Taylor", department: "Engineering", basic: "$4,200", allowances: "$750", deductions: "$495", net: "$4,455", status: "Pending" },
];

const Payroll = () => {
  return (
    <AppLayout title="Payroll" subtitle="Salary and compensation management">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
        {payrollSummary.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                  <p className="mt-1 text-xl font-bold text-foreground">{card.value}</p>
                </div>
                <span className="text-xs text-muted-foreground">{card.change}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Toolbar */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search payroll..." className="pl-9 h-9 bg-card border-border" />
          </div>
          <Button variant="outline" size="sm" className="h-9 gap-1.5">
            <Filter className="h-3.5 w-3.5" /> Filter
          </Button>
        </div>
        <Button variant="outline" size="sm" className="h-9 gap-1.5">
          <Download className="h-3.5 w-3.5" /> Export
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">ID</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Employee</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Department</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Basic</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Allowances</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Deductions</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Net Pay</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payrollData.map((row) => (
              <TableRow key={row.id} className="border-border hover:bg-muted/50">
                <TableCell className="font-mono text-sm text-muted-foreground">{row.id}</TableCell>
                <TableCell className="font-medium text-foreground">{row.name}</TableCell>
                <TableCell className="text-muted-foreground">{row.department}</TableCell>
                <TableCell className="font-mono text-sm">{row.basic}</TableCell>
                <TableCell className="font-mono text-sm text-green-600">{row.allowances}</TableCell>
                <TableCell className="font-mono text-sm text-destructive">{row.deductions}</TableCell>
                <TableCell className="font-mono text-sm font-semibold">{row.net}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${
                    row.status === "Processed"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                  }`}>
                    {row.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4">
        <p className="text-sm text-muted-foreground">Payroll period: February 2026</p>
      </div>
    </AppLayout>
  );
};

export default Payroll;
