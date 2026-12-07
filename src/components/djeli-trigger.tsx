import { MessageSquareText } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

export const DJELI_OPEN_EVENT = "edfe:open-djeli";

export function DjeliTrigger({ className, variant = "outline" }: Pick<ButtonProps, "className" | "variant">) {
  return <Button className={className} variant={variant} onClick={() => window.dispatchEvent(new Event(DJELI_OPEN_EVENT))}>
    <MessageSquareText aria-hidden="true" />DJELI IA
  </Button>;
}