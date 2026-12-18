import { LandingPage } from "@/features/marketing/landing-page";
import { cn } from "@/lib/utils";

/** The auth and profile cards sit on top of a dimmed landing page. */
export function AuthLayout({
  dim = "strong",
  children,
}: {
  dim?: "strong" | "soft";
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-dvh">
      <div className="fixed inset-0 overflow-hidden">
        <LandingPage asBackdrop />
      </div>
      <div className={cn("fixed inset-0", dim === "strong" ? "bg-white/80" : "bg-white/50")} />
      <main className="relative z-10 flex min-h-dvh items-center justify-center px-4 py-10">
        {children}
      </main>
    </div>
  );
}
