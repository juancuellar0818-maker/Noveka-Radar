import React from "react";
import { AlliesShell } from "@/components/AlliesShell";

export default function AliadosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AlliesShell>{children}</AlliesShell>;
}
