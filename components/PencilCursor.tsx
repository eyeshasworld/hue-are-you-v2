"use client";
import { useEffect } from "react";
import { restorePencil } from "@/lib/cursor";

export default function PencilCursor() {
  useEffect(() => { restorePencil(); }, []);
  return null;
}
