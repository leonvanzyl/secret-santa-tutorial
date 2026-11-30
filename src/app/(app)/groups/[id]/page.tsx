import {
  CalendarIcon,
  HeartHandshakeIcon,
  LogOutIcon,
  PencilIcon,
  ShuffleIcon,
  Trash2Icon,
  UndoIcon,
  UserMinusIcon,
  UsersIcon,
  WalletIcon,
  XIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { ConfirmAction } from "@/components/confirm-action";
import { PageBody, PageHero } from "@/components/page-hero";
import { PageSkeleton } from "@/components/page-skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { formatExchangeDate, getGroupForMember } from "@/lib/groups";
import { initials } from "@/lib/initials";
import { getSession, requireUser } from "@/lib/session";
import { getSiteUrl } from "@/lib/site";
import {
  addCoupleRule,
  cancelDraw,
  deleteGroup,
  drawGroupNames,
  leaveGroup,
  removeCoupleRule,
  removeMember,
} from "../actions";
import { CoupleRuleForm } from "./couple-rule-form";
import { InviteLink } from "./invite-link";
import { WishLine, WishListEditor } from "./wish-list-editor";
import { WrappedGift } from "./wrapped-gift";

const loadGroup = cache(async (id: string) => {
  const session = await getSession();
  return session ? getGroupForMember(id, session.user.id) : null;
});

export async function generateMetadata({ params }: PageProps<"/groups/[id]">): Promise<Metadata> {
  const view = await loadGroup((await params).id);
  return { title: view?.group.name ?? "Group", robots: { index: false } };
}

// Everything here depends on who's signed in and whether they're in the group,
// so the page can't have an instant shell. Opting out of instant-navigation
// validation is what Next.js documents for session-gated routes.
export const instant = false;

export default function GroupPage({ params }: PageProps<"/groups/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Group params={params} />
    </Suspense>
  );
}

async function Group({ params }: { params: PageProps<"/groups/[id]">["params"] }) {
  const { id } = await params;
  await requireUser(`/groups/${id}`);
  const view = await loadGroup(id);
  if (!view) notFound();

  const { group, me, isOrganizer, members, rules, myMatch } = view;
  const drawn = Boolean(group.drawnAt);
  const organizer = members.find((m) => m.userId === group.organizerId);
  const date = formatExchangeDate(group.exchangeDate);
  const nameOf = (memberId: string) => members.find((m) => m.id === memberId)?.name ?? "Someone";
  const joinOrder = (memberId: string) => members.findIndex((m) => m.id === memberId);
  // A couple reads in the order people joined: "Alice & Bob", not storage order.
  const pairNames = (rule: { memberAId: string; memberBId: string }) =>
    [rule.memberAId, rule.memberBId].sort((x, y) => joinOrder(x) - joinOrder(y)).map(nameOf);
  const myWishes = members.find((m) => m.id === me.id)?.wishes ?? [];

  const meta = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
      {drawn ? (
        <Badge variant="secondary">Names drawn</Badge>
      ) : (
        <Badge variant="outline">Waiting for the draw</Badge>
      )}
      <span className="flex items-center gap-1.5">
        <UsersIcon className="size-4" aria-hidden />
        {members.length} {members.length === 1 ? "person" : "people"}
      </span>
      {date ? (
        <span className="flex items-center gap-1.5">
          <CalendarIcon className="size-4" aria-hidden />
          {date}
        </span>
      ) : null}
      {group.budget ? (
        <span className="flex items-center gap-1.5">
          <WalletIcon className="size-4" aria-hidden />
          {group.budget}
        </span>
      ) : null}
    </div>
  );

  return (
    <>
      <PageHero
        kicker={`Organised by ${isOrganizer ? "you" : (organizer?.name ?? "someone")}`}
        title={group.name}
        actions={
          isOrganizer ? (
            <Link href={`/groups/${group.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              <PencilIcon data-icon="inline-start" />
              Edit
            </Link>
          ) : null
        }
      >
        {meta}
        {group.note ? <p className="type-lead max-w-2xl whitespace-pre-line text-muted-foreground">{group.note}</p> : null}
      </PageHero>

      <PageBody>
        {/* ------------------------------------------------ your match, or the draw */}
        {drawn ? (
          <WrappedGift groupId={group.id}>
            <CardHeader className="gap-2">
              <CardDescription className="type-kicker">You&apos;re buying for</CardDescription>
              <h2 className="type-title break-words">{myMatch?.name ?? "Nobody yet"}</h2>
            </CardHeader>
            <CardContent className="text-base">
              {myMatch && myMatch.wishes.length > 0 ? (
                <ul className="flex flex-col divide-y">
                  {myMatch.wishes.map((wish) => (
                    <li key={wish.id} className="py-3">
                      <WishLine item={wish} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  No wishes from {myMatch?.name.split(" ")[0] ?? "them"} yet. Check back closer to the day, or go
                  with your gut.
                </p>
              )}
            </CardContent>
          </WrappedGift>
        ) : isOrganizer ? (
          <Card>
            <CardHeader>
              <CardTitle>Draw names</CardTitle>
              <CardDescription className="text-base">
                {members.length < 3
                  ? `You need at least three people to draw names. ${members.length === 1 ? "It's just you so far" : "There are two of you so far"}, so send the invite link to a few more.`
                  : "Everyone in? Draw names and each person gets one name to buy for. The invite link closes when you do."}
              </CardDescription>
            </CardHeader>
            {members.length >= 3 ? (
              <CardContent>
                <ConfirmAction
                  action={drawGroupNames.bind(null, group.id)}
                  label="Draw names"
                  icon={<ShuffleIcon data-icon="inline-start" />}
                  variant="default"
                  size="lg"
                  title={`Draw names for ${members.length} people?`}
                  description="Everyone will find out who they're buying for, and nobody new can join. You can cancel the draw later if someone drops out."
                  confirmLabel="Draw names"
                  success="Names drawn. Everyone can unwrap their match now."
                  celebrate
                />
              </CardContent>
            ) : null}
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>The hat&apos;s still filling up</CardTitle>
              <CardDescription className="text-base">
                {organizer?.name.split(" ")[0] ?? "The organiser"} will draw names once everyone&apos;s
                in. Perfect time to write your wish list.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* ------------------------------------------------ invite */}
        {!drawn ? (
          <Card>
            <CardHeader>
              <CardTitle>Get everyone in</CardTitle>
              <CardDescription className="text-base">
                Drop this link in the family chat. Anyone with it can join until names are drawn.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InviteLink url={`${getSiteUrl()}/invite/${group.inviteCode}`} />
            </CardContent>
          </Card>
        ) : null}

        {/* ------------------------------------------------ my wish list */}
        <Card>
          <CardHeader>
            <CardTitle>Your wish list</CardTitle>
            <CardDescription className="text-base">
              {drawn
                ? "Your Santa can see this, and any change shows up for them straight away."
                : "Whoever draws your name sees this. Sizes, colours and shop links all help."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <WishListEditor groupId={group.id} items={myWishes} />
          </CardContent>
        </Card>

        {/* ------------------------------------------------ people */}
        <Card>
          <CardHeader>
            <CardTitle>Who&apos;s in</CardTitle>
            <CardDescription className="text-base">Tap a name to see their wish list.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion>
              {members.map((member) => (
                <AccordionItem key={member.id} value={member.id}>
                  <AccordionTrigger className="items-center py-3 text-base">
                    <span className="flex min-w-0 flex-1 items-center justify-between gap-3 pr-2">
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar>
                        {member.image ? <AvatarImage src={member.image} alt="" /> : null}
                        <AvatarFallback>{initials(member.name)}</AvatarFallback>
                      </Avatar>
                      <span className="truncate">{member.name}</span>
                      {member.id === me.id ? <Badge variant="outline">You</Badge> : null}
                      {member.userId === group.organizerId ? <Badge variant="secondary">Organiser</Badge> : null}
                    </span>
                    <span className="shrink-0 text-sm font-normal text-muted-foreground">
                      {member.wishes.length} {member.wishes.length === 1 ? "wish" : "wishes"}
                    </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-4 pb-2 pl-12">
                      {member.wishes.length > 0 ? (
                        <ul className="flex flex-col gap-3">
                          {member.wishes.map((wish) => (
                            <li key={wish.id}>
                              <WishLine item={wish} />
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted-foreground">No wishes yet.</p>
                      )}
                      {isOrganizer && member.id !== me.id ? (
                        <ConfirmAction
                          action={removeMember.bind(null, group.id, member.id)}
                          label="Remove from group"
                          icon={<UserMinusIcon data-icon="inline-start" />}
                          variant="ghost"
                          size="sm"
                          title={`Remove ${member.name}?`}
                          description={
                            drawn
                              ? "Names have already been drawn, so this cancels the draw. You'll need to draw again, and everyone gets a new match."
                              : "Their wish list goes with them. They can rejoin with the invite link."
                          }
                          confirmLabel="Remove"
                          destructive
                          success={`${member.name} was removed.`}
                        />
                      ) : null}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* ------------------------------------------------ couple rules */}
        {isOrganizer || rules.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HeartHandshakeIcon className="size-5 text-muted-foreground" aria-hidden />
                Couple rules
              </CardTitle>
              <CardDescription className="text-base">
                Keep partners, or anyone else, from drawing each other.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              {rules.length > 0 ? (
                <ul className="flex flex-col divide-y">
                  {rules.map((rule) => (
                    <li key={rule.id} className="flex items-center justify-between gap-3 py-2">
                      <span>{pairNames(rule).join(" & ")}</span>
                      {isOrganizer && !drawn ? (
                        <ConfirmAction
                          action={removeCoupleRule.bind(null, group.id, rule.id)}
                          label="Remove"
                          icon={<XIcon data-icon="inline-start" />}
                          variant="ghost"
                          size="sm"
                          title="Remove this couple rule?"
                          description={`${pairNames(rule).join(" and ")} could then draw each other.`}
                          confirmLabel="Remove rule"
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty className="p-0 md:p-0">
                  <EmptyHeader>
                    <EmptyTitle>No couple rules</EmptyTitle>
                    <EmptyDescription>Anyone can draw anyone, except themselves.</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
              {isOrganizer && !drawn && members.length >= 2 ? (
                <CoupleRuleForm
                  key={rules.length}
                  action={addCoupleRule.bind(null, group.id)}
                  members={members.map((m) => ({ id: m.id, name: m.name }))}
                />
              ) : null}
              {isOrganizer && drawn ? (
                <p className="text-sm text-muted-foreground">Cancel the draw to change the rules.</p>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        {/* ------------------------------------------------ leaving, cancelling, deleting */}
        {isOrganizer || !drawn ? (
          <Card className="mt-6 ring-1 ring-destructive/40">
            <CardHeader>
              <CardTitle>{isOrganizer ? "Start over or delete" : "Leave this group"}</CardTitle>
              <CardDescription className="text-base">
                {isOrganizer
                  ? drawn
                    ? "Cancelling the draw clears every match. Deleting the group removes it for everyone."
                    : "Deleting the group removes it, and every wish list in it, for everyone."
                  : "Your wish list for this group goes with you. You can rejoin with the invite link until names are drawn."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {isOrganizer && drawn ? (
                <ConfirmAction
                  action={cancelDraw.bind(null, group.id)}
                  label="Cancel the draw"
                  icon={<UndoIcon data-icon="inline-start" />}
                  title="Cancel the draw?"
                  description="Everyone's match is cleared and the invite link works again. Use this if someone drops out, then draw again."
                  confirmLabel="Cancel the draw"
                  destructive
                  success="The draw was cancelled. You can draw again when you're ready."
                />
              ) : null}
              {isOrganizer ? (
                <ConfirmAction
                  action={deleteGroup.bind(null, group.id)}
                  label="Delete group"
                  icon={<Trash2Icon data-icon="inline-start" />}
                  variant="destructive"
                  title={`Delete ${group.name}?`}
                  description={`This deletes the group for all ${members.length} ${members.length === 1 ? "person" : "people"}, with every wish list and match in it. It can't be undone.`}
                  confirmLabel="Delete group"
                  destructive
                />
              ) : null}
              {!isOrganizer && !drawn ? (
                <ConfirmAction
                  action={leaveGroup.bind(null, group.id)}
                  label="Leave group"
                  icon={<LogOutIcon data-icon="inline-start" />}
                  variant="destructive"
                  title={`Leave ${group.name}?`}
                  description="Your wish list for this group is deleted. You can rejoin with the invite link until names are drawn."
                  confirmLabel="Leave group"
                  destructive
                />
              ) : null}
            </CardContent>
          </Card>
        ) : null}
      </PageBody>
    </>
  );
}
