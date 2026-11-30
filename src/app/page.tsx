import { GiftIcon, HeartHandshakeIcon, LinkIcon, ListChecksIcon, ShuffleIcon, EyeOffIcon } from "lucide-react";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const steps = [
  {
    icon: GiftIcon,
    title: "Start a group",
    body: "Give it a name, a spending limit and the day you'll swap presents.",
  },
  {
    icon: LinkIcon,
    title: "Share one link",
    body: "Drop it in the family chat. Everyone signs in with Google and writes a wish list.",
  },
  {
    icon: ShuffleIcon,
    title: "Draw names",
    body: "One tap when everyone's in. Each person finds out who they're buying for.",
  },
];

const extras = [
  {
    icon: EyeOffIcon,
    title: "Nobody peeks",
    body: "You only ever see your own match. Not even the organiser can see who drew whom.",
  },
  {
    icon: HeartHandshakeIcon,
    title: "Couple rules",
    body: "Stop partners, or anyone else, from drawing each other. The draw always follows the rules.",
  },
  {
    icon: ListChecksIcon,
    title: "Wish lists with links",
    body: "Add what you'd like, with a link to the shop. Your Santa always sees the latest version.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-4 py-12 sm:py-20">
        <section className="flex flex-col items-start gap-6">
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Draw names. Keep the surprise.
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            A free Secret Santa for families, friends and teams. Start a group, share one link,
            and everyone finds out who they&apos;re buying for, without anyone else finding out.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/groups/new" className={buttonVariants({ size: "lg" })}>
              Start a group
            </Link>
            <a href="#how-it-works" className={buttonVariants({ variant: "outline", size: "lg" })}>
              How it works
            </a>
          </div>
        </section>

        <section id="how-it-works" className="flex flex-col gap-6 scroll-mt-8">
          <h2 className="text-2xl font-semibold">How it works</h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title}>
                <Card className="h-full">
                  <CardHeader>
                    <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <step.icon aria-hidden />
                    </span>
                    <CardTitle>
                      {index + 1}. {step.title}
                    </CardTitle>
                    <CardDescription className="text-base">{step.body}</CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-6">
          <h2 className="text-2xl font-semibold">Good to know</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {extras.map((extra) => (
              <div key={extra.title} className="flex flex-col gap-2">
                <extra.icon className="text-primary" aria-hidden />
                <h3 className="text-lg font-semibold">{extra.title}</h3>
                <p className="text-muted-foreground">{extra.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-start gap-4 rounded-3xl bg-secondary p-8 text-secondary-foreground">
          <h2 className="text-2xl font-semibold">It&apos;s free, and it takes two minutes.</h2>
          <p>No ads, no fees, no app to install. Just a link you can share.</p>
          <Link href="/groups/new" className={buttonVariants({ size: "lg" })}>
            Start a group
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
