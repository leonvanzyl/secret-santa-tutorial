import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// Every page in here checks the session itself, inside its own Suspense
// boundary. The proxy only keeps signed-out visitors from seeing a flash.
// Each page draws its own PageHero and PageBody (see DESIGN.md › Page Structure).
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
