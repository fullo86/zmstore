import { cn } from "@/lib/utils";

export function FormAlert({ message, variant = "error", className }: { message?: string | null; variant?: "error" | "success" | "info"; className?: string }) {
  if (!message) return null;
  const styles = {
    error: "border-danger/20 bg-danger/5 text-danger",
    success: "border-success/20 bg-success/5 text-success",
    info: "border-gold/25 bg-gold/5 text-gold-dark",
  };
  return (
    <div role={variant === "error" ? "alert" : "status"} className={cn("border px-4 py-3 text-sm leading-relaxed", styles[variant], className)}>
      {message}
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-danger">{message}</p>;
}
