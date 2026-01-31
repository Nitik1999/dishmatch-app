import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { api, buildUrl, type CreateSwipeRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

export function useSwipe() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateSwipeRequest) => {
      const res = await fetch(api.swipes.create.path, {
        method: api.swipes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to submit swipe");
      return api.swipes.create.responses[201].parse(await res.json());
    },
    onSuccess: (data, variables) => {
      if (data.match) {
        // Trigger celebration
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF9933', '#8B0000', '#FFD700']
        });

        toast({
          title: "It's a Match! 🎉",
          description: `You both liked ${data.matchDetails ? 'this dish' : 'it'}!`,
          className: "bg-primary text-primary-foreground border-none",
          duration: 3000,
        });

        // Invalidate matches query to update the list
        queryClient.invalidateQueries({
          queryKey: [api.matches.list.path.replace(":roomId", String(variables.roomId))] 
        });
      }
    },
  });
}

export function useMatches(roomId: number) {
  return useQuery({
    queryKey: [api.matches.list.path.replace(":roomId", String(roomId))],
    queryFn: async () => {
      const url = buildUrl(api.matches.list.path, { roomId });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch matches");
      return api.matches.list.responses[200].parse(await res.json());
    },
    enabled: !!roomId,
    // Poll every 3 seconds for updates in addition to WS
    refetchInterval: 3000, 
  });
}
