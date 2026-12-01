import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type InformationContentProps = {
  children: ReactNode;
  className?: string;
};

export function InformationContent({ children, className }: InformationContentProps) {
  return <div className={cn("page-gutter mx-auto w-full max-w-[82rem] py-10 md:py-16", className)}>{children}</div>;
}
