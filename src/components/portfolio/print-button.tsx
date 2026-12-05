"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PrintButton() {
  return (
    <Button variant="secondary" size="md" shape="pill" onClick={() => window.print()}>
      <Printer aria-hidden="true" strokeWidth={1.75} />
      Print or save as PDF
    </Button>
  );
}
