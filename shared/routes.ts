import { z } from 'zod';
import { insertDishSchema, insertRoomSchema, insertUserSchema, insertSwipeSchema, dishes, rooms, users, matches } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  rooms: {
    create: {
      method: 'POST' as const,
      path: '/api/rooms',
      input: z.object({}), // No input needed to create a random room
      responses: {
        201: z.custom<typeof rooms.$inferSelect>(),
        500: errorSchemas.internal,
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/rooms/join',
      input: z.object({
        code: z.string(),
        username: z.string(),
      }),
      responses: {
        200: z.object({
          user: z.custom<typeof users.$inferSelect>(),
          room: z.custom<typeof rooms.$inferSelect>(),
        }),
        404: errorSchemas.notFound,
      },
    },
    get: {
        method: 'GET' as const,
        path: '/api/rooms/:code',
        responses: {
            200: z.custom<typeof rooms.$inferSelect>(),
            404: errorSchemas.notFound
        }
    }
  },
  dishes: {
    list: {
      method: 'GET' as const,
      path: '/api/dishes',
      responses: {
        200: z.array(z.custom<typeof dishes.$inferSelect>()),
      },
    },
  },
  swipes: {
    create: {
      method: 'POST' as const,
      path: '/api/swipes',
      input: insertSwipeSchema,
      responses: {
        201: z.object({
          match: z.boolean(),
          matchDetails: z.custom<typeof matches.$inferSelect>().optional(),
        }),
        400: errorSchemas.validation,
      },
    },
  },
  matches: {
    list: {
      method: 'GET' as const,
      path: '/api/rooms/:roomId/matches',
      responses: {
        200: z.array(z.custom<typeof dishes.$inferSelect>()), // Return the dishes that matched
      },
    },
  }
};

// ============================================
// HELPER FUNCTION
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
