"use client";

import { useOlympus } from "@/store/olympus-store";

export function Toast() {
  const { toast } = useOlympus();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-7 left-1/2 z-[999] -translate-x-1/2 rounded-[14px] px-[22px] py-[14px] text-sm font-medium"
      style={{
        background: "rgba(18,18,18,0.95)",
        border: "1px solid rgba(212,175,55,0.4)",
        backdropFilter: "blur(20px)",
        color: "#EAB308",
        boxShadow: "0 12px 30px rgba(0,0,0,0.5)",
        animation: "toastIn 0.3s ease",
      }}
    >
      {toast}
    </div>
  );
}
