import { db } from "./db";
import {
  dishes, rooms, users, swipes, matches,
  type Dish, type Room, type RoomUser, type Swipe, type Match,
  type CreateSwipeRequest, type JoinRoomRequest
} from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

export interface IStorage {
  // Dishes
  getDishes(): Promise<Dish[]>;
  createDish(dish: Omit<Dish, "id">): Promise<Dish>;
  
  // Rooms
  createRoom(code: string): Promise<Room>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  getRoom(id: number): Promise<Room | undefined>;
  
  // Users
  createUser(user: Omit<RoomUser, "id" | "createdAt">): Promise<RoomUser>;
  getUser(id: number): Promise<RoomUser | undefined>;
  getUsersInRoom(roomId: number): Promise<RoomUser[]>;
  
  // Swipes & Matches
  createSwipe(swipe: Omit<Swipe, "id">): Promise<Swipe>;
  getSwipesForDishInRoom(roomId: number, dishId: number): Promise<Swipe[]>;
  createMatch(roomId: number, dishId: number): Promise<Match>;
  getMatches(roomId: number): Promise<Dish[]>; // Returns matched dishes
}

export class DatabaseStorage implements IStorage {
  async getDishes(): Promise<Dish[]> {
    return await db.select().from(dishes);
  }

  async createDish(dish: Omit<Dish, "id">): Promise<Dish> {
    const [newDish] = await db.insert(dishes).values(dish).returning();
    return newDish;
  }

  async createRoom(code: string): Promise<Room> {
    const [newRoom] = await db.insert(rooms).values({ code }).returning();
    return newRoom;
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.code, code));
    return room;
  }

  async getRoom(id: number): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room;
  }

  async createUser(user: Omit<RoomUser, "id" | "createdAt">): Promise<RoomUser> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async getUser(id: number): Promise<RoomUser | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUsersInRoom(roomId: number): Promise<RoomUser[]> {
    return await db.select().from(users).where(eq(users.roomId, roomId));
  }

  async createSwipe(swipe: Omit<Swipe, "id">): Promise<Swipe> {
    const [newSwipe] = await db.insert(swipes).values(swipe).returning();
    return newSwipe;
  }

  async getSwipesForDishInRoom(roomId: number, dishId: number): Promise<Swipe[]> {
    return await db.select()
      .from(swipes)
      .where(and(
        eq(swipes.roomId, roomId),
        eq(swipes.dishId, dishId),
        eq(swipes.liked, true)
      ));
  }

  async createMatch(roomId: number, dishId: number): Promise<Match> {
    const [newMatch] = await db.insert(matches).values({ roomId, dishId }).returning();
    return newMatch;
  }

  async getMatches(roomId: number): Promise<Dish[]> {
    // Join matches with dishes to get the actual dish details
    const result = await db.select({
        id: dishes.id,
        name: dishes.name,
        description: dishes.description,
        imageUrl: dishes.imageUrl
    })
    .from(matches)
    .innerJoin(dishes, eq(matches.dishId, dishes.id))
    .where(eq(matches.roomId, roomId));
    
    return result;
  }
}

export const storage = new DatabaseStorage();
