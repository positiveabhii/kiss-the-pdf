import { LandingHeader } from "@/components/landing/landing-header";
import { LandingFooter } from "@/components/landing/landing-footer";

/** Editorial pages (the blog): site header and footer, no tool sidebar. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-cream text-ink">
      <LandingHeader />
      <main className="relative px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="kp-dot-grid pointer-events-none absolute inset-x-0 top-0 h-[420px] [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
        <div className="relative">{children}</div>
      </main>
      <LandingFooter />
    </div>
  );
}
