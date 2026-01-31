import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useCreateRoom() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.rooms.create.path, {
        method: api.rooms.create.method,
      });
      if (!res.ok) throw new Error("Failed to create room");
      return api.rooms.create.responses[201].parse(await res.json());
    },
  });
}

export function useJoinRoom() {
  return useMutation({
    mutationFn: async (data: { code: string; username: string }) => {
      const res = await fetch(api.rooms.join.path, {
        method: api.rooms.join.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 404) throw new Error("Room not found");
        throw new Error("Failed to join room");
      }

      const result = api.rooms.join.responses[200].parse(await res.json());
      // Store session data
      sessionStorage.setItem("dishmatch_user_id", String(result.user.id));
      sessionStorage.setItem("dishmatch_room_id", String(result.room.id));
      sessionStorage.setItem("dishmatch_username", result.user.username);
      
      return result;
    },
  });
}

export function useRoom(code: string) {
  return useQuery({
    queryKey: [api.rooms.get.path, code],
    queryFn: async () => {
        const url = buildUrl(api.rooms.get.path, { code });
        const res = await fetch(url);
        if(!res.ok) throw new Error("Room not found");
        return api.rooms.get.responses[200].parse(await res.json());
    },
    enabled: !!code
  });
}
