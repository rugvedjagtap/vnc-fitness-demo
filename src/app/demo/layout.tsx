import type { Metadata } from "next";
import { DemoProvider } from "@/lib/demo/store";
import { FeedbackProvider } from "@/components/demo/feedback";
import { DemoShell } from "@/components/demo/DemoShell";

export const metadata: Metadata = { title: "DEMO | VNC Fitness Gym Management" };

// Everything under /demo runs fully in the browser with sample data. No Supabase needed.
export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <DemoProvider>
      <FeedbackProvider>
        <DemoShell>{children}</DemoShell>
      </FeedbackProvider>
    </DemoProvider>
  );
}
