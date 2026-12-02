import { cn } from "@/lib/utils";

export function ShinyText({ text, className }: { text: string; className?: string }) {
  return <span className={cn("shiny-text", className)}>{text}</span>;
}
