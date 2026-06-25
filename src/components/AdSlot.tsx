import React from "react";
import { cn } from "@/lib/utils";

interface AdSlotProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export function AdSlot({ className, ...props }: AdSlotProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card/50 text-muted-foreground p-6 opacity-70",
        className
      )}
      {...props}
    >
      <span className="text-xs font-mono uppercase tracking-widest text-muted-foreground/70 mb-1">Advertisement</span>
      <span className="text-sm font-medium">Ad Space</span>
    </div>
  );
}
