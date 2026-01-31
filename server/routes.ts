import type { Express } from "express";
import type { Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { WS_EVENTS } from "@shared/schema";
import { nanoid } from "nanoid";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === SEED DATA ===
  const existingDishes = await storage.getDishes();
  if (existingDishes.length === 0) {
    const dishesToSeed = [
      { name: "Butter Chicken", description: "Tender chicken in a rich, creamy tomato sauce.", imageUrl: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&auto=format&fit=crop&q=60" },
      { name: "Palak Paneer", description: "Cottage cheese cubes in a smooth spinach gravy.", imageUrl: "https://images.unsplash.com/photo-1589647365602-9abd107b0692?w=800&auto=format&fit=crop&q=60" },
      { name: "Chole Bhature", description: "Spicy chickpea curry paired with fluffy fried bread.", imageUrl: "https://images.unsplash.com/photo-1626074353765-517a681e40be?w=800&auto=format&fit=crop&q=60" },
      { name: "Masala Dosa", description: "Crispy rice crepe filled with spiced potato mash.", imageUrl: "https://images.unsplash.com/photo-1589301760014-d92964560951?w=800&auto=format&fit=crop&q=60" },
      { name: "Biryani", description: "Fragrant aromatic rice mixed with spices and meat or veggies.", imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=60" },
      { name: "Samosa", description: "Deep-fried pastry filled with spiced potatoes and peas.", imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=60" },
      { name: "Tandoori Chicken", description: "Chicken marinated in yogurt and spices, roasted in a clay oven.", imageUrl: "https://images.unsplash.com/photo-1628294895950-98052523e036?w=800&auto=format&fit=crop&q=60" },
      { name: "Rogan Josh", description: "Aromatic lamb curry from Kashmir.", imageUrl: "https://images.unsplash.com/photo-1585937421612-70a008356f36?w=800&auto=format&fit=crop&q=60" },
      { name: "Vada Pav", description: "The Indian burger - spicy potato fritter in a bun.", imageUrl: "https://images.unsplash.com/photo-1603614486387-276f74fcbe2a?w=800&auto=format&fit=crop&q=60" },
      { name: "Pani Puri", description: "Crispy hollow balls filled with spicy tamarind water.", imageUrl: "https://images.unsplash.com/photo-1601050690113-770231db0d1d?w=800&auto=format&fit=crop&q=60" },
      { name: "Dal Makhani", description: "Creamy black lentils slow-cooked with butter.", imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=60" },
      { name: "Pav Bhaji", description: "Spicy vegetable mash served with buttered bread rolls.", imageUrl: "https://images.unsplash.com/photo-1606491956689-2ea28c674675?w=800&auto=format&fit=crop&q=60" },
      { name: "Aloo Gobi", description: "Potatoes and cauliflower cooked with turmeric and spices.", imageUrl: "https://images.unsplash.com/photo-1585937421612-70a008356f36?w=800&auto=format&fit=crop&q=60" },
      { name: "Malai Kofta", description: "Fried potato and paneer balls in a rich cashew gravy.", imageUrl: "https://images.unsplash.com/photo-1589647365602-9abd107b0692?w=800&auto=format&fit=crop&q=60" },
      { name: "Gulab Jamun", description: "Sweet milk solids soaked in sugar syrup.", imageUrl: "https://images.unsplash.com/photo-1593701478530-829b96c4d634?w=800&auto=format&fit=crop&q=60" },
      { name: "Rasgulla", description: "Spongy cottage cheese balls in light sugar syrup.", imageUrl: "https://images.unsplash.com/photo-1589948108573-0d32f14690b9?w=800&auto=format&fit=crop&q=60" },
      { name: "Fish Curry", description: "Spicy and tangy fish curry with coconut milk.", imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&auto=format&fit=crop&q=60" },
      { name: "Paneer Tikka", description: "Grilled chunks of cottage cheese marinated in spices.", imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&auto=format&fit=crop&q=60" },
      { name: "Jalebi", description: "Deep-fried spiral sweets soaked in syrup.", imageUrl: "https://images.unsplash.com/photo-1569062828601-5768c67b9319?w=800&auto=format&fit=crop&q=60" },
      { name: "Lassi", description: "A refreshing yogurt-based drink, sweet or salty.", imageUrl: "https://images.unsplash.com/photo-1559563458-527698bf5295?w=800&auto=format&fit=crop&q=60" }
    ];
    
    for (const dish of dishesToSeed) {
      await storage.createDish(dish);
    }
    console.log("Seeded 20 Indian dishes");
  }

  // === WEBSOCKET SERVER ===
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Map to track sockets per room: roomId -> Set<WebSocket>
  const roomSockets = new Map<number, Set<WebSocket>>();

  wss.on('connection', (ws) => {
    let currentRoomId: number | null = null;

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === WS_EVENTS.JOIN_ROOM) {
          const roomId = Number(data.roomId);
          if (!isNaN(roomId)) {
            currentRoomId = roomId;
            if (!roomSockets.has(roomId)) {
              roomSockets.set(roomId, new Set());
            }
            roomSockets.get(roomId)?.add(ws);
          }
        }
      } catch (err) {
        console.error('WebSocket message error:', err);
      }
    });

    ws.on('close', () => {
      if (currentRoomId && roomSockets.has(currentRoomId)) {
        roomSockets.get(currentRoomId)?.delete(ws);
        if (roomSockets.get(currentRoomId)?.size === 0) {
          roomSockets.delete(currentRoomId);
        }
      }
    });
  });

  function broadcastToRoom(roomId: number, type: string, payload: any) {
    const sockets = roomSockets.get(roomId);
    if (sockets) {
      const message = JSON.stringify({ type, payload });
      for (const client of sockets) {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      }
    }
  }

  // === API ROUTES ===

  app.post(api.rooms.create.path, async (req, res) => {
    try {
      // Generate a simple 4-char code
      const code = nanoid(4).toUpperCase();
      const room = await storage.createRoom(code);
      res.status(201).json(room);
    } catch (err) {
      res.status(500).json({ message: "Failed to create room" });
    }
  });

  app.post(api.rooms.join.path, async (req, res) => {
    try {
      const input = api.rooms.join.input.parse(req.body);
      const room = await storage.getRoomByCode(input.code);
      
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      // Create user session in this room
      const user = await storage.createUser({
        roomId: room.id,
        username: input.username
      });

      res.status(200).json({ user, room });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: "Room not found" });
    }
  });

  app.get(api.rooms.get.path, async (req, res) => {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) {
          return res.status(404).json({ message: "Room not found" });
      }
      res.json(room);
  });

  app.get(api.dishes.list.path, async (req, res) => {
    const dishes = await storage.getDishes();
    res.json(dishes);
  });

  app.post(api.swipes.create.path, async (req, res) => {
    try {
      const input = api.swipes.create.input.parse(req.body);
      
      // Record swipe
      await storage.createSwipe(input);

      let isMatch = false;
      let matchDetails;

      if (input.liked) {
        // Check for match
        // Rule: If at least 2 users in the room liked this dish, it's a match!
        // Or simpler for now: "When both users...". We can check if >= 2 likes exist.
        const likes = await storage.getSwipesForDishInRoom(input.roomId, input.dishId);
        
        if (likes.length >= 2) {
          isMatch = true;
          // Create match record
          matchDetails = await storage.createMatch(input.roomId, input.dishId);
          
          // Notify room via WebSocket
          broadcastToRoom(input.roomId, WS_EVENTS.MATCH_FOUND, {
            dishId: input.dishId,
            matchId: matchDetails.id
          });
        }
      }

      res.status(201).json({ match: isMatch, matchDetails });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.matches.list.path, async (req, res) => {
    const roomId = Number(req.params.roomId);
    if (isNaN(roomId)) {
        return res.status(400).json({ message: "Invalid room ID" });
    }
    const matches = await storage.getMatches(roomId);
    res.json(matches);
  });

  return httpServer;
}
