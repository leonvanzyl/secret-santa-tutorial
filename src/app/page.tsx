import { GiftIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "cn";
import { GiftTag } from "@/components/gift-tag";
import { HeroTag } from "@/components/hero-tag";
import { Stage } from "@/components/page-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Snowfall } from "@/components/snowfall";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

/** The three tags on the garland. Each hangs a little differently, as tied tags do. */
const steps = [
  {
    title: "Start a group",
    body: "Name it, set a spending limit and pick the day you'll swap presents. It takes about two minutes.",
    hang: "-rotate-2 sm:pt-5",
  },
  {
    title: "Drop the link in the chat",
    body: "Everyone joins with Google or their email and writes a wish list. Links to the exact jumper are very welcome.",
    hang: "rotate-1 sm:pt-9",
  },
  {
    title: "Draw names",
    body: "One tap when everyone's in. Each person unwraps one name, and the rest stays a secret.",
    hang: "-rotate-1 sm:pt-5",
  },
];

const promises = [
  {
    title: "Couples won't draw each other",
    body: "Add a couple rule and the hat keeps partners apart. Works for siblings who'd rather not, too.",
  },
  {
    title: "Wish lists that actually help",
    body: "Add what you'd love, with a link to the exact one. Your Santa sees every change straight away.",
  },
  {
    title: "Someone dropped out?",
    body: "Cancel the draw, tidy up the group and draw again. Everyone gets a fresh name.",
  },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Stage className="stage-glow relative overflow-hidden">
          <Snowfall />
          <div className="relative mx-auto grid max-w-6xl items-start gap-6 px-4 pt-8 pb-28 sm:pt-14 sm:pb-36 lg:grid-cols-[1fr_auto] lg:gap-16">
            <div className="flex flex-col items-start gap-7">
              <h1 className="type-display">Who did you get?</h1>
              <p className="type-lead max-w-xl text-muted-foreground">
                Secret Santa for the family, the friends and the office party. Start a group, drop one
                link in the chat and let the hat do the drawing. Everyone finds out who they&apos;re
                buying for. Nobody else does.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/groups/new" className={buttonVariants({ size: "lg" })}>
                  <GiftIcon data-icon="inline-start" />
                  Start a group
                </Link>
                <a href="#how-it-works" className={buttonVariants({ variant: "outline", size: "lg" })}>
                  See how it works
                </a>
              </div>
            </div>
            <HeroTag className="mx-auto -mt-2 lg:-mt-14 lg:mr-8" />
          </div>
        </Stage>

        <section id="how-it-works" className="relative mx-auto -mt-16 w-full max-w-6xl scroll-mt-8 px-4 sm:-mt-20">
          <Card className="gap-10 pb-10">
            <CardHeader className="px-6 sm:px-10">
              <h2 className="type-headline max-w-2xl">Three steps from group chat to gift swap</h2>
            </CardHeader>
            <CardContent className="relative px-6 sm:px-10">
              <svg
                aria-hidden
                viewBox="0 0 1000 60"
                preserveAspectRatio="none"
                className="absolute inset-x-6 top-0 hidden h-14 text-twine sm:block sm:inset-x-10"
              >
                <path d="M0 6 Q500 70 1000 6" fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
              </svg>
              <ol className="grid gap-4 sm:grid-cols-3 sm:gap-8">
                {steps.map((step) => (
                  <li key={step.title} className={cn("flex", step.hang)}>
                    <GiftTag className="w-full hover:animate-sway">
                      <h3 className="type-heading">{step.title}</h3>
                      <p className="text-base">{step.body}</p>
                    </GiftTag>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </section>

        <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-20 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <h2 className="type-headline">Not even the organiser can peek.</h2>
            <p className="type-lead max-w-lg text-muted-foreground">
              Each match is visible to one person: whoever&apos;s buying. Nobody else in the group can see
              who drew whom, and neither can we.
            </p>
          </div>
          <ul className="flex flex-col">
            {promises.map((promise) => (
              <li key={promise.title} className="perforated flex flex-col gap-1 py-6">
                <h3 className="type-heading">{promise.title}</h3>
                <p className="text-muted-foreground">{promise.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-16">
          <div className="surface-stage stage-glow relative flex flex-col items-start gap-6 overflow-hidden rounded-2xl px-6 py-14 sm:px-12 sm:py-16">
            <h2 className="type-headline max-w-xl">Your family chat is waiting for a link.</h2>
            <p className="type-lead max-w-md text-muted-foreground">
              It&apos;s free, there are no ads, and nobody has to download anything.
            </p>
            <Link href="/groups/new" className={buttonVariants({ variant: "secondary", size: "lg" })}>
              Start a group
            </Link>
            <div aria-hidden className="absolute top-0 right-20 hidden w-64 lg:block">
              <GiftTag className="rotate-3 hover:animate-sway">
                <span className="type-kicker">To:</span>
                <span className="type-name">The whole family</span>
                <span className="perforated mt-2 pt-3 text-base">
                  From: <strong>You</strong>
                </span>
              </GiftTag>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
