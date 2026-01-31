import { useEffect, useRef } from 'react';
import { WS_EVENTS } from '@shared/schema';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@shared/routes';
import { useToast } from './use-toast';
import confetti from 'canvas-confetti';

export function useWebSocket(roomId: number | null) {
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!roomId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws?roomId=${roomId}`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case WS_EVENTS.MATCH_FOUND:
          // Invalidate matches list
          queryClient.invalidateQueries({
             queryKey: [api.matches.list.path.replace(":roomId", String(roomId))]
          });
          
          confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#FF9933', '#8B0000', '#FFD700']
          });
          
          toast({
            title: "New Match! 🥘",
            description: `A dish was just matched!`,
            className: "bg-green-600 text-white border-none",
          });
          break;
          
        case WS_EVENTS.USER_JOINED:
          toast({
            title: "Friend Joined",
            description: "Someone just joined your room!",
          });
          break;
      }
    };

    return () => {
      ws.close();
    };
  }, [roomId, queryClient, toast]);

  return wsRef.current;
}
