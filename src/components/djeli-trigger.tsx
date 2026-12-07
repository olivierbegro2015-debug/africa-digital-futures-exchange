import { MessageSquareText } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

export const DJELI_OPEN_EVENT = "edfe:open-djeli";

export function DjeliTrigger({ className, variant = "outline", compact = false }: Pick<ButtonProps, "className" | "variant"> & { compact?: boolean }) {
  return <Button className={className} variant={variant} onClick={() => window.dispatchEvent(new Event(DJELI_OPEN_EVENT))}>
    <MessageSquareText aria-hidden="true" />{compact ? <span className="sr-only sm:not-sr-only">DJELI IA</span> : "DJELI IA"}
  </Button>;
}