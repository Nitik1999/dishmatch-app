import { pgTable, text, serial, boolean, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const dishes = pgTable("dishes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
});

export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("room_users", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(), // Ideally FK to rooms
  username: text("username").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const swipes = pgTable("swipes", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  userId: integer("user_id").notNull(),
  dishId: integer("dish_id").notNull(),
  liked: boolean("liked").notNull(),
});

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull(),
  dishId: integer("dish_id").notNull(),
  matchedAt: timestamp("matched_at").defaultNow(),
});

// === BASE SCHEMAS ===

export const insertDishSchema = createInsertSchema(dishes).omit({ id: true });
export const insertRoomSchema = createInsertSchema(rooms).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertSwipeSchema = createInsertSchema(swipes).omit({ id: true });
export const insertMatchSchema = createInsertSchema(matches).omit({ id: true, matchedAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Dish = typeof dishes.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type RoomUser = typeof users.$inferSelect;
export type Swipe = typeof swipes.$inferSelect;
export type Match = typeof matches.$inferSelect;

export type CreateRoomRequest = {
  code?: string; // Optional, server can generate
};

export type JoinRoomRequest = {
  code: string;
  username: string;
};

export type CreateSwipeRequest = {
  userId: number;
  roomId: number;
  dishId: number;
  liked: boolean;
};

// WebSocket Event Types
export const WS_EVENTS = {
  JOIN_ROOM: 'join_room',
  USER_JOINED: 'user_joined',
  SWIPE: 'swipe',
  MATCH_FOUND: 'match_found',
} as const;
