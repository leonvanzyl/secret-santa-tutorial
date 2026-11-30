import {
  check,
  date,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { user } from "./auth-schema";

export * from "./auth-schema";

// A Secret Santa group. `drawnAt` is null until the organiser draws names.
export const santaGroup = pgTable("santa_group", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  budget: text("budget"),
  exchangeDate: date("exchange_date", { mode: "string" }),
  note: text("note"),
  organizerId: text("organizer_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  inviteCode: text("invite_code").notNull().unique(),
  drawnAt: timestamp("drawn_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// A person in a group. Wish lists, couple rules and matches all hang off this.
export const groupMember = pgTable(
  "group_member",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => santaGroup.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  (t) => [unique("group_member_group_user").on(t.groupId, t.userId), index("group_member_user_idx").on(t.userId)],
);

// One wish list per person per group.
export const wishlistItem = pgTable(
  "wishlist_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    memberId: uuid("member_id")
      .notNull()
      .references(() => groupMember.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    url: text("url"),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("wishlist_item_member_idx").on(t.memberId)],
);

// Two people who won't draw each other. Stored once per pair (a < b).
export const coupleRule = pgTable(
  "couple_rule",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => santaGroup.id, { onDelete: "cascade" }),
    memberAId: uuid("member_a_id")
      .notNull()
      .references(() => groupMember.id, { onDelete: "cascade" }),
    memberBId: uuid("member_b_id")
      .notNull()
      .references(() => groupMember.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    unique("couple_rule_pair").on(t.memberAId, t.memberBId),
    check("couple_rule_ordered", sql`${t.memberAId} < ${t.memberBId}`),
  ],
);

// Who gives to whom. Only ever read for the giver: see AGENTS.md.
export const santaMatch = pgTable(
  "santa_match",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => santaGroup.id, { onDelete: "cascade" }),
    giverId: uuid("giver_id")
      .notNull()
      .unique()
      .references(() => groupMember.id, { onDelete: "cascade" }),
    receiverId: uuid("receiver_id")
      .notNull()
      .references(() => groupMember.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("santa_match_group_idx").on(t.groupId),
    check("santa_match_not_self", sql`${t.giverId} <> ${t.receiverId}`),
  ],
);

// What happened, in the app's own words. Never contains who drew whom.
export const activityLog = pgTable(
  "activity_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    detail: jsonb("detail"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("activity_log_created_idx").on(t.createdAt)],
);
