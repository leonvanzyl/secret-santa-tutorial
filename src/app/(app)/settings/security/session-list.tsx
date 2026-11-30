"use client";

import { LaptopIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

type Row = {
  token: string;
  device: string;
  ipAddress: string | null;
  lastActive: string;
  current: boolean;
};

export function SessionList({ sessions }: { sessions: Row[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const others = sessions.filter((s) => !s.current);

  async function revoke(token: string) {
    setPending(token);
    const { error } = await authClient.revokeSession({ token });
    setPending(null);
    if (error) return toast.add({ title: "That device wasn't signed out. Try again.", type: "error" });
    toast.add({ title: "Signed out of that device.", type: "success" });
    router.refresh();
  }

  async function revokeOthers() {
    setPending("others");
    const { error } = await authClient.revokeOtherSessions();
    setPending(null);
    if (error) return toast.add({ title: "Other devices weren't signed out. Try again.", type: "error" });
    toast.add({ title: "Signed out everywhere else.", type: "success" });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col divide-y">
        {sessions.map((s) => (
          <li key={s.token} className="flex items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <LaptopIcon className="shrink-0 text-muted-foreground" aria-hidden />
              <div className="flex min-w-0 flex-col">
                <span className="flex items-center gap-2 font-medium">
                  {s.device}
                  {s.current ? <Badge variant="secondary">This device</Badge> : null}
                </span>
                <span className="truncate text-sm text-muted-foreground">
                  {[s.ipAddress, `last active ${new Date(s.lastActive).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </div>
            </div>
            {s.current ? null : (
              <Button variant="outline" size="sm" disabled={pending !== null} onClick={() => revoke(s.token)}>
                {pending === s.token ? <Spinner data-icon="inline-start" /> : null}
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
      {others.length > 0 ? (
        <Button variant="secondary" className="self-start" disabled={pending !== null} onClick={revokeOthers}>
          {pending === "others" ? <Spinner data-icon="inline-start" /> : null}
          Sign out everywhere else
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">This is the only place you&apos;re signed in.</p>
      )}
    </div>
  );
}
