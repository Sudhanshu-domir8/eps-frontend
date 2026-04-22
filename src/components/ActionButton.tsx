import { Button } from "@/components/ui/button";

interface ActionButtonProps {
  label: string;
  variant?: "default" | "destructive";
  onClick?: () => void;
}

const ActionButton = ({ label, variant = "default", onClick }: ActionButtonProps) => {
  return (
    <Button
      size="sm"
      variant={variant === "destructive" ? "destructive" : "outline"}
      onClick={onClick}
      className="h-7 px-3 text-xs font-medium"
    >
      {label}
    </Button>
  );
};

export default ActionButton;
