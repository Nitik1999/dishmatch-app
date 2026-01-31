import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useDishes() {
  return useQuery({
    queryKey: [api.dishes.list.path],
    queryFn: async () => {
      const res = await fetch(api.dishes.list.path);
      if (!res.ok) throw new Error("Failed to fetch dishes");
      return api.dishes.list.responses[200].parse(await res.json());
    },
  });
}
