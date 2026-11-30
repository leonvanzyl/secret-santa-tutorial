import { Suspense } from "react";
import { SettingsNav } from "./settings-nav";
import { getSession } from "@/lib/session";

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <Suspense fallback={<SettingsNav isAdmin={false} />}>
        <Nav />
      </Suspense>
      <div className="flex flex-col gap-6">{children}</div>
    </div>
  );
}

async function Nav() {
  const session = await getSession();
  return <SettingsNav isAdmin={session?.user.role === "admin"} />;
}
