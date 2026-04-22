import { Check, Eye, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { documentReviews, leaveRequests } from "./data";

const ManagerApprovals = () => {
  return (
    <div className="grid grid-cols-1 gap-6 2xl:grid-cols-2">
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-xl text-foreground">Leave approvals by department</CardTitle>
          <p className="text-sm text-muted-foreground">
            Review requests by employee, department, and reporting manager.
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Leave</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaveRequests.map((request) => (
                  <TableRow key={request.id} className="hover:bg-muted/40">
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{request.employee}</p>
                        <p className="text-xs text-muted-foreground">{request.empId}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{request.department}</TableCell>
                    <TableCell>
                      <div>
                        <p className="text-foreground">{request.type}</p>
                        <p className="text-xs text-muted-foreground">{request.from} to {request.to}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-foreground">{request.days}</TableCell>
                    <TableCell className="text-muted-foreground">{request.reportingManager}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <X className="h-4 w-4" />
                        </Button>
                        <Link to={`/hr/employees/${request.empId}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-xl text-foreground">Department document queue</CardTitle>
          <p className="text-sm text-muted-foreground">
            Track verification documents that need a manager review.
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Employee</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documentReviews.map((document) => (
                  <TableRow key={document.id} className="hover:bg-muted/40">
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{document.employee}</p>
                        <p className="text-xs text-muted-foreground">{document.empId}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{document.department}</TableCell>
                    <TableCell>
                      <div>
                        <p className="text-foreground">{document.document}</p>
                        <p className="text-xs text-muted-foreground">{document.type} · {document.uploadedOn}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{document.reportingManager}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <X className="h-4 w-4" />
                        </Button>
                        <Link to={`/hr/employees/${document.empId}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManagerApprovals;
