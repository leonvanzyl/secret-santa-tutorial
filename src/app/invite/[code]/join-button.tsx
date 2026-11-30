"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { joinGroup } from "@/app/(app)/groups/actions";

export function JoinButton({ code, groupName }: { code: string; groupName: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="lg"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await joinGroup(code);
          if (result?.error) toast.add({ title: result.error, type: "error" });
        })
      }
    >
      {pending ? <Spinner data-icon="inline-start" /> : null}
      Join {groupName}
    </Button>
  );
}
