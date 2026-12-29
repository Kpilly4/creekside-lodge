"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useStayNavigation } from "@/components/forms/booking/BookingProvider";

type StayLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

export function StayLink({ href, ...props }: StayLinkProps) {
  const onStayNavigate = useStayNavigation();
  return <Link {...props} href={href} onNavigate={() => onStayNavigate?.(href)} />;
}
