import { Suspense } from "react";
import { PageBody, PageHero } from "@/components/page-hero";
import { getSession } from "@/lib/session";
import { SettingsNav } from "./settings-nav";

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <>
      <PageHero title="Settings">
        <Suspense fallback={<SettingsNav isAdmin={false} />}>
          <Nav />
        </Suspense>
      </PageHero>
      <PageBody>{children}</PageBody>
    </>
  );
}

async function Nav() {
  const session = await getSession();
  return <SettingsNav isAdmin={session?.user.role === "admin"} />;
}
