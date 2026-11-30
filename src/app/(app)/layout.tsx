import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Every page in here checks the session itself, inside its own Suspense
// boundary. The proxy only keeps signed-out visitors from seeing a flash.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:py-12">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
