import { useState } from "react";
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
import { useToast } from "@/hooks/use-toast";
import {
  Banknote, CreditCard, Download, FileText, IndianRupee,
  PiggyBank, Receipt, TrendingUp, Wallet,
} from "lucide-react";

type Payslip = {
  id: number; month: string; grossPay: string; deductions: string; netPay: string; status: "Available" | "Processing";
};

type ExpenseClaim = {
  id: number; title: string; amount: string; category: string; date: string; status: "Pending" | "Approved" | "Rejected" | "Reimbursed";
};

type TaxDeclaration = {
  id: number; section: string; description: string; declared: string; approved: string; status: "Verified" | "Pending" | "Rejected";
};

type LoanRequest = {
  id: number; type: string; amount: string; emi: string; tenure: string; status: "Active" | "Pending" | "Completed" | "Rejected";
};

const payslips: Payslip[] = [
  { id: 1, month: "February 2026", grossPay: "₹85,000", deductions: "₹12,500", netPay: "₹72,500", status: "Available" },
  { id: 2, month: "January 2026", grossPay: "₹85,000", deductions: "₹12,500", netPay: "₹72,500", status: "Available" },
  { id: 3, month: "December 2025", grossPay: "₹83,000", deductions: "₹12,000", netPay: "₹71,000", status: "Available" },
  { id: 4, month: "March 2026", grossPay: "₹85,000", deductions: "₹12,500", netPay: "—", status: "Processing" },
];

const initialExpenses: ExpenseClaim[] = [
  { id: 1, title: "Client dinner meeting", amount: "₹3,200", category: "Meals", date: "2026-03-02", status: "Pending" },
  { id: 2, title: "Taxi to office event", amount: "₹850", category: "Travel", date: "2026-02-25", status: "Approved" },
  { id: 3, title: "Software license renewal", amount: "₹12,000", category: "Software", date: "2026-02-10", status: "Reimbursed" },
  { id: 4, title: "Team building supplies", amount: "₹2,500", category: "Miscellaneous", date: "2026-01-28", status: "Rejected" },
];

const taxDeclarations: TaxDeclaration[] = [
  { id: 1, section: "80C", description: "PPF + ELSS + LIC", declared: "₹1,50,000", approved: "₹1,50,000", status: "Verified" },
  { id: 2, section: "80D", description: "Health Insurance Premium", declared: "₹25,000", approved: "₹25,000", status: "Verified" },
  { id: 3, section: "HRA", description: "House Rent Allowance", declared: "₹2,40,000", approved: "—", status: "Pending" },
  { id: 4, section: "80E", description: "Education Loan Interest", declared: "₹45,000", approved: "—", status: "Pending" },
];

const initialLoans: LoanRequest[] = [
  { id: 1, type: "Salary Advance", amount: "₹50,000", emi: "₹12,500", tenure: "4 months", status: "Active" },
  { id: 2, type: "Emergency Loan", amount: "₹1,00,000", emi: "₹10,000", tenure: "10 months", status: "Completed" },
];

const statusStyles: Record<string, string> = {
  Available: "bg-primary/10 text-primary",
  Processing: "bg-secondary text-secondary-foreground",
  Pending: "bg-secondary text-secondary-foreground",
  Approved: "bg-primary/10 text-primary",
  Rejected: "bg-destructive/10 text-destructive",
  Reimbursed: "bg-primary/10 text-primary",
  Verified: "bg-primary/10 text-primary",
  Active: "bg-accent text-accent-foreground",
  Completed: "bg-muted text-muted-foreground",
};

const FinanceTab = () => {
  const { toast } = useToast();
  const [expenses, setExpenses] = useState(initialExpenses);
  const [loans, setLoans] = useState(initialLoans);
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [isLoanDialogOpen, setIsLoanDialogOpen] = useState(false);
  const [expenseTitle, setExpenseTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("");
  const [expenseNotes, setExpenseNotes] = useState("");
  const [loanType, setLoanType] = useState("");
  const [loanAmount, setLoanAmount] = useState("");
  const [loanReason, setLoanReason] = useState("");

  const handleSubmitExpense = () => {
    if (!expenseTitle || !expenseAmount || !expenseCategory) {
      toast({ title: "Missing details", description: "Please fill all expense fields.", variant: "destructive" });
      return;
    }
    setExpenses((prev) => [
      { id: prev.length + 1, title: expenseTitle, amount: `₹${expenseAmount}`, category: expenseCategory, date: new Date().toISOString().split("T")[0], status: "Pending" },
      ...prev,
    ]);
    setIsExpenseDialogOpen(false);
    setExpenseTitle(""); setExpenseAmount(""); setExpenseCategory(""); setExpenseNotes("");
    toast({ title: "Expense submitted", description: "Your claim is pending approval." });
  };

  const handleSubmitLoan = () => {
    if (!loanType || !loanAmount) {
      toast({ title: "Missing details", description: "Please fill all loan fields.", variant: "destructive" });
      return;
    }
    setLoans((prev) => [
      { id: prev.length + 1, type: loanType, amount: `₹${loanAmount}`, emi: "—", tenure: "—", status: "Pending" },
      ...prev,
    ]);
    setIsLoanDialogOpen(false);
    setLoanType(""); setLoanAmount(""); setLoanReason("");
    toast({ title: "Request submitted", description: "Your loan/advance request is being reviewed." });
  };

  return (
    <>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Net Salary (Feb)", value: "₹72,500", note: "Credited on 28th Feb", icon: Wallet },
            { label: "Pending Claims", value: `₹${expenses.filter((e) => e.status === "Pending").reduce((_, e) => _ + parseInt(e.amount.replace(/[₹,]/g, "")), 0).toLocaleString("en-IN")}`, note: `${expenses.filter((e) => e.status === "Pending").length} claims pending`, icon: Receipt },
            { label: "Tax Saved (FY)", value: "₹52,500", note: "Based on declarations", icon: PiggyBank },
            { label: "Active Loans", value: loans.filter((l) => l.status === "Active").length.toString(), note: "Ongoing EMIs", icon: CreditCard },
          ].map((item) => (
            <Card key={item.label} className="border-border">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-foreground">{item.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.note}</p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-2.5 text-primary"><item.icon className="h-5 w-5" /></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <CardTitle className="text-lg">Payslips & Salary</CardTitle>
                <p className="text-sm text-muted-foreground">View and download monthly payslips.</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Month</TableHead><TableHead>Gross</TableHead><TableHead>Deductions</TableHead>
                      <TableHead>Net Pay</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Download</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payslips.map((p) => (
                      <TableRow key={p.id} className="border-border hover:bg-muted/50">
                        <TableCell className="font-medium text-foreground">{p.month}</TableCell>
                        <TableCell className="text-muted-foreground">{p.grossPay}</TableCell>
                        <TableCell className="text-muted-foreground">{p.deductions}</TableCell>
                        <TableCell className="font-medium text-foreground">{p.netPay}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[p.status]}`}>{p.status}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          {p.status === "Available" && (
                            <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <CardTitle className="text-lg">Expense Claims</CardTitle>
                <p className="text-sm text-muted-foreground">Submit and track reimbursements.</p>
              </div>
              <Button onClick={() => setIsExpenseDialogOpen(true)} className="gap-2">
                <Receipt className="h-4 w-4" /> New Claim
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Title</TableHead><TableHead>Amount</TableHead><TableHead>Category</TableHead>
                      <TableHead>Date</TableHead><TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((e) => (
                      <TableRow key={e.id} className="border-border hover:bg-muted/50">
                        <TableCell className="font-medium text-foreground max-w-[200px] truncate">{e.title}</TableCell>
                        <TableCell className="text-foreground">{e.amount}</TableCell>
                        <TableCell className="text-muted-foreground">{e.category}</TableCell>
                        <TableCell className="text-muted-foreground">{e.date}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[e.status]}`}>{e.status}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Tax Declarations</CardTitle>
              <p className="text-sm text-muted-foreground">Manage tax-saving declarations and proofs.</p>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Section</TableHead><TableHead>Description</TableHead><TableHead>Declared</TableHead>
                      <TableHead>Approved</TableHead><TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {taxDeclarations.map((t) => (
                      <TableRow key={t.id} className="border-border hover:bg-muted/50">
                        <TableCell className="font-medium text-foreground">{t.section}</TableCell>
                        <TableCell className="text-muted-foreground">{t.description}</TableCell>
                        <TableCell className="text-foreground">{t.declared}</TableCell>
                        <TableCell className="text-muted-foreground">{t.approved}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[t.status]}`}>{t.status}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
              <div>
                <CardTitle className="text-lg">Loans & Advances</CardTitle>
                <p className="text-sm text-muted-foreground">Request salary advances or company loans.</p>
              </div>
              <Button onClick={() => setIsLoanDialogOpen(true)} variant="outline" className="gap-2">
                <Banknote className="h-4 w-4" /> Request
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>EMI</TableHead>
                      <TableHead>Tenure</TableHead><TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loans.map((l) => (
                      <TableRow key={l.id} className="border-border hover:bg-muted/50">
                        <TableCell className="font-medium text-foreground">{l.type}</TableCell>
                        <TableCell className="text-foreground">{l.amount}</TableCell>
                        <TableCell className="text-muted-foreground">{l.emi}</TableCell>
                        <TableCell className="text-muted-foreground">{l.tenure}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[l.status]}`}>{l.status}</span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit expense claim</DialogTitle>
            <DialogDescription>Add details about your expense for reimbursement.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input placeholder="e.g. Client dinner" value={expenseTitle} onChange={(e) => setExpenseTitle(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Amount (₹)</Label>
                <Input type="number" placeholder="0" value={expenseAmount} onChange={(e) => setExpenseAmount(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={expenseCategory} onValueChange={setExpenseCategory}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Travel">Travel</SelectItem>
                    <SelectItem value="Meals">Meals</SelectItem>
                    <SelectItem value="Software">Software</SelectItem>
                    <SelectItem value="Equipment">Equipment</SelectItem>
                    <SelectItem value="Miscellaneous">Miscellaneous</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <Textarea placeholder="Additional details" value={expenseNotes} onChange={(e) => setExpenseNotes(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExpenseDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitExpense}>Submit Claim</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isLoanDialogOpen} onOpenChange={setIsLoanDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Request loan or advance</DialogTitle>
            <DialogDescription>Submit your request for review by the finance team.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={loanType} onValueChange={setLoanType}>
                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Salary Advance">Salary Advance</SelectItem>
                  <SelectItem value="Emergency Loan">Emergency Loan</SelectItem>
                  <SelectItem value="Personal Loan">Personal Loan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Amount (₹)</Label>
              <Input type="number" placeholder="0" value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Textarea placeholder="Why do you need this?" value={loanReason} onChange={(e) => setLoanReason(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLoanDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmitLoan}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FinanceTab;
