"use client";

import { useEffect } from "react";
import { useBreadcrumb } from "@/components/layout/BreadcrumbContext";

export function CaseStudyBreadcrumb({ title }: { title: string }) {
  const { setItems } = useBreadcrumb();

  useEffect(() => {
    setItems([{ label: title }]);
    return () => setItems([]);
  }, [title, setItems]);

  return null;
}
