"use client";

import { type ReactNode, useState, useTransition } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";
import { burstConfetti } from "@/lib/confetti";

type Result = { error?: string; ok?: boolean } | void;

/**
 * A button that asks first, then runs a server action. Errors are shown inside
 * the dialog in the app's own words; success can show a toast, and the big
 * moments (drawing names) can `celebrate` with confetti.
 */
export function ConfirmAction({
  action,
  label,
  icon,
  variant = "outline",
  size,
  title,
  description,
  confirmLabel,
  destructive = false,
  success,
  celebrate = false,
}: {
  action: () => Promise<Result>;
  label: string;
  icon?: ReactNode;
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  title: string;
  description: ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  success?: string;
  celebrate?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      setError(null);
      const result = await action();
      if (result && result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      if (success) toast.add({ title: success, type: "success" });
      if (celebrate) burstConfetti();
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <AlertDialogTrigger
        render={<Button variant={variant} size={size} aria-label={size === "icon" ? label : undefined} />}
      >
        {icon}
        {size === "icon" ? null : label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <Alert variant="destructive" role="alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep it as it is</AlertDialogCancel>
          <Button
            variant={destructive ? "destructive" : "default"}
            onClick={confirm}
            disabled={pending}
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
