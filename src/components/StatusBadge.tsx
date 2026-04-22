import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: "ACTIVE" | "INACTIVE" | "PENDING";
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const styles = {
    ACTIVE: "bg-success/15 text-success border-success/20 hover:bg-success/20",
    INACTIVE: "bg-destructive/15 text-destructive border-destructive/20 hover:bg-destructive/20",
    PENDING: "bg-warning/15 text-warning border-warning/20 hover:bg-warning/20",
  };

  return (
    <Badge variant="outline" className={`text-xs font-medium ${styles[status]}`}>
      {status}
    </Badge>
  );
};

export default StatusBadge;
