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
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  CalendarDays, CheckCircle2, Clock3, ListTodo, MoreHorizontal,
  Users, UserCheck, XCircle,
} from "lucide-react";

type TeamMember = {
  id: string; name: string; role: string; status: "Present" | "Absent" | "On Leave" | "Late";
  tasksCompleted: number; tasksPending: number;
};

type TeamLeaveRequest = {
  id: number; employee: string; type: string; from: string; to: string;
  days: number; reason: string; status: "Pending" | "Approved" | "Rejected";
};

type Task = {
  id: number; title: string; assignee: string; priority: "High" | "Medium" | "Low";
  status: "To Do" | "In Progress" | "Done"; dueDate: string;
};

const teamMembers: TeamMember[] = [
  { id: "EMP002", name: "Rahul Sharma", role: "Support Analyst", status: "Present", tasksCompleted: 12, tasksPending: 3 },
  { id: "EMP003", name: "Priya Patel", role: "Support Executive", status: "Present", tasksCompleted: 9, tasksPending: 5 },
  { id: "EMP004", name: "Amit Kumar", role: "Junior Analyst", status: "On Leave", tasksCompleted: 7, tasksPending: 2 },
  { id: "EMP005", name: "Neha Gupta", role: "Support Executive", status: "Late", tasksCompleted: 11, tasksPending: 4 },
  { id: "EMP006", name: "Vikram Singh", role: "Support Analyst", status: "Present", tasksCompleted: 14, tasksPending: 1 },
];

const initialTeamLeaves: TeamLeaveRequest[] = [
  { id: 1, employee: "Amit Kumar", type: "Casual", from: "2026-03-10", to: "2026-03-12", days: 3, reason: "Personal work", status: "Pending" },
  { id: 2, employee: "Priya Patel", type: "Sick", from: "2026-03-15", to: "2026-03-15", days: 1, reason: "Doctor appointment", status: "Pending" },
  { id: 3, employee: "Rahul Sharma", type: "Earned", from: "2026-02-20", to: "2026-02-24", days: 5, reason: "Family vacation", status: "Approved" },
];

const initialTasks: Task[] = [
  { id: 1, title: "Update Q1 support metrics report", assignee: "Rahul Sharma", priority: "High", status: "In Progress", dueDate: "2026-03-12" },
  { id: 2, title: "Review new ticket templates", assignee: "Priya Patel", priority: "Medium", status: "To Do", dueDate: "2026-03-14" },
  { id: 3, title: "Train on new CRM module", assignee: "Neha Gupta", priority: "High", status: "In Progress", dueDate: "2026-03-11" },
  { id: 4, title: "Prepare monthly attendance summary", assignee: "Vikram Singh", priority: "Low", status: "Done", dueDate: "2026-03-08" },
  { id: 5, title: "Document escalation procedures", assignee: "Amit Kumar", priority: "Medium", status: "To Do", dueDate: "2026-03-18" },
];

const statusStyles: Record<string, string> = {
  Present: "bg-primary/10 text-primary",
  Absent: "bg-destructive/10 text-destructive",
  "On Leave": "bg-secondary text-secondary-foreground",
  Late: "bg-accent text-accent-foreground",
  Pending: "bg-secondary text-secondary-foreground",
  Approved: "bg-primary/10 text-primary",
  Rejected: "bg-destructive/10 text-destructive",
  "To Do": "bg-secondary text-secondary-foreground",
  "In Progress": "bg-accent text-accent-foreground",
  Done: "bg-primary/10 text-primary",
  High: "bg-destructive/10 text-destructive",
  Medium: "bg-secondary text-secondary-foreground",
  Low: "bg-muted text-muted-foreground",
};

const TeamLeaderTab = () => {
  const { toast } = useToast();
  const [teamLeaves, setTeamLeaves] = useState(initialTeamLeaves);
  const [tasks, setTasks] = useState(initialTasks);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskPriority, setTaskPriority] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskDescription, setTaskDescription] = useState("");

  const presentCount = teamMembers.filter((m) => m.status === "Present").length;
  const onLeaveCount = teamMembers.filter((m) => m.status === "On Leave").length;
  const pendingLeaves = teamLeaves.filter((l) => l.status === "Pending").length;

  const handleLeaveAction = (id: number, action: "Approved" | "Rejected") => {
    setTeamLeaves((prev) => prev.map((l) => l.id === id ? { ...l, status: action } : l));
    toast({ title: `Leave ${action.toLowerCase()}`, description: `The leave request has been ${action.toLowerCase()}.` });
  };

  const handleAssignTask = () => {
    if (!taskTitle || !taskAssignee || !taskPriority || !taskDueDate) {
      toast({ title: "Missing details", description: "Please fill all task fields.", variant: "destructive" });
      return;
    }
    setTasks((prev) => [
      { id: prev.length + 1, title: taskTitle, assignee: taskAssignee, priority: taskPriority as Task["priority"], status: "To Do", dueDate: taskDueDate },
      ...prev,
    ]);
    setIsTaskDialogOpen(false);
    setTaskTitle(""); setTaskAssignee(""); setTaskPriority(""); setTaskDueDate(""); setTaskDescription("");
    toast({ title: "Task assigned", description: "New task has been added successfully." });
  };

  return (
    <>
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Team Size", value: teamMembers.length, note: "Active members", icon: Users },
            { label: "Present Today", value: presentCount, note: `${onLeaveCount} on leave`, icon: UserCheck },
            { label: "Pending Approvals", value: pendingLeaves, note: "Leave requests", icon: Clock3 },
            { label: "Open Tasks", value: tasks.filter((t) => t.status !== "Done").length, note: "Across team", icon: ListTodo },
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
            <CardHeader>
              <CardTitle className="text-lg">Team Members</CardTitle>
              <p className="text-sm text-muted-foreground">Current attendance and task overview.</p>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead>
                      <TableHead>Tasks Done</TableHead><TableHead>Pending</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teamMembers.map((m) => (
                      <TableRow key={m.id} className="border-border hover:bg-muted/50">
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{m.name}</p>
                            <p className="text-xs text-muted-foreground">{m.id}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{m.role}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[m.status]}`}>{m.status}</span>
                        </TableCell>
                        <TableCell className="text-foreground">{m.tasksCompleted}</TableCell>
                        <TableCell className="text-foreground">{m.tasksPending}</TableCell>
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
                <CardTitle className="text-lg">Team Leave Requests</CardTitle>
                <p className="text-sm text-muted-foreground">Approve or reject leave applications.</p>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Employee</TableHead><TableHead>Type</TableHead><TableHead>Dates</TableHead>
                      <TableHead>Days</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teamLeaves.map((l) => (
                      <TableRow key={l.id} className="border-border hover:bg-muted/50">
                        <TableCell className="font-medium text-foreground">{l.employee}</TableCell>
                        <TableCell className="text-muted-foreground">{l.type}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">{l.from} → {l.to}</TableCell>
                        <TableCell className="text-foreground">{l.days}</TableCell>
                        <TableCell>
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[l.status]}`}>{l.status}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          {l.status === "Pending" ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleLeaveAction(l.id, "Approved")}>
                                  <CheckCircle2 className="mr-2 h-4 w-4 text-primary" /> Approve
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleLeaveAction(l.id, "Rejected")}>
                                  <XCircle className="mr-2 h-4 w-4 text-destructive" /> Reject
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
            <div>
              <CardTitle className="text-lg">Task Board</CardTitle>
              <p className="text-sm text-muted-foreground">Assign and track tasks for your team.</p>
            </div>
            <Button onClick={() => setIsTaskDialogOpen(true)} className="gap-2">
              <ListTodo className="h-4 w-4" /> Assign Task
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Task</TableHead><TableHead>Assignee</TableHead><TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead><TableHead>Due Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((t) => (
                    <TableRow key={t.id} className="border-border hover:bg-muted/50">
                      <TableCell className="font-medium text-foreground max-w-[280px] truncate">{t.title}</TableCell>
                      <TableCell className="text-muted-foreground">{t.assignee}</TableCell>
                      <TableCell>
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[t.priority]}`}>{t.priority}</span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[t.status]}`}>{t.status}</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{t.dueDate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Assign new task</DialogTitle>
            <DialogDescription>Create a task and assign it to a team member.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Task title</Label>
              <Input placeholder="Enter task title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Assignee</Label>
                <Select value={taskAssignee} onValueChange={setTaskAssignee}>
                  <SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger>
                  <SelectContent>
                    {teamMembers.map((m) => (
                      <SelectItem key={m.id} value={m.name}>{m.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={taskPriority} onValueChange={setTaskPriority}>
                  <SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Due date</Label>
              <Input type="date" value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description (optional)</Label>
              <Textarea placeholder="Add details about this task" value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTaskDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAssignTask}>Assign Task</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TeamLeaderTab;
