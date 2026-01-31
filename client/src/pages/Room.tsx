import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useRoom } from "@/hooks/use-rooms";
import { useDishes } from "@/hooks/use-dishes";
import { useSwipe, useMatches } from "@/hooks/use-swipes";
import { DishCard } from "@/components/DishCard";
import { MatchListDrawer } from "@/components/MatchListDrawer";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Share2, ArrowLeft, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/use-websocket";

export default function Room() {
  const { code } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Fetch room data
  const { data: room, isLoading: roomLoading, error: roomError } = useRoom(code || "");
  const { data: dishes, isLoading: dishesLoading } = useDishes();
  
  // Session State
  const userId = Number(sessionStorage.getItem("dishmatch_user_id"));
  const roomId = room?.id;

  // Real-time
  useWebSocket(roomId || null);
  const { data: matches } = useMatches(roomId || 0);

  // Swipe State
  const [currentIndex, setCurrentIndex] = useState(0);
  const swipeMutation = useSwipe();

  // Redirect if session missing or invalid code
  useEffect(() => {
    if (!roomLoading && !room) {
        toast({ title: "Invalid Room", description: "This room doesn't exist.", variant: "destructive" });
        setLocation("/");
    }
    if (!userId) {
        setLocation("/");
    }
  }, [room, roomLoading, userId, setLocation]);

  const handleSwipe = async (direction: "left" | "right") => {
    if (!dishes || !roomId) return;
    
    const dish = dishes[currentIndex];
    const liked = direction === "right";

    // Optimistic UI update
    setCurrentIndex((prev) => prev + 1);

    try {
      await swipeMutation.mutateAsync({
        roomId,
        userId,
        dishId: dish.id,
        liked,
      });
    } catch (error) {
      console.error("Swipe failed:", error);
      // Ideally revert index on error, but simple forward flow is better for UX
    }
  };

  const copyRoomCode = () => {
    if(!code) return;
    navigator.clipboard.writeText(code);
    toast({ title: "Copied!", description: "Room code copied to clipboard." });
  };

  if (roomLoading || dishesLoading) {
    return <RoomSkeleton />;
  }

  if (roomError || !dishes) {
    return <RoomError />;
  }
  
  const isFinished = currentIndex >= dishes.length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row overflow-hidden relative">
      
      {/* HEADER */}
      <header className="fixed top-0 left-0 w-full z-30 px-6 py-4 flex items-center justify-between md:w-[calc(100%-20rem)] bg-white/50 backdrop-blur-md border-b border-border/50">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")} className="hover:bg-gray-200/50">
            <ArrowLeft className="w-5 h-5 text-gray-700" />
        </Button>
        
        <div className="flex flex-col items-center">
             <h1 className="text-sm font-bold text-gray-400 tracking-wider uppercase">Room Code</h1>
             <div 
                className="flex items-center gap-2 cursor-pointer group"
                onClick={copyRoomCode}
             >
                <span className="text-2xl font-mono font-bold text-secondary tracking-widest">
                    {code}
                </span>
                <Share2 className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
             </div>
        </div>
        
        <div className="w-10" /> {/* Spacer for balance */}
      </header>

      {/* MAIN CARD AREA */}
      <main className="flex-1 flex items-center justify-center relative p-4 mt-20 md:mt-0 md:mr-80 min-h-[calc(100vh-100px)]">
        <div className="relative w-full max-w-sm aspect-[3/4] max-h-[70vh]">
          {isFinished ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-3xl shadow-xl p-8 text-center border-2 border-dashed border-gray-200">
               <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                 <span className="text-4xl">🎉</span>
               </div>
               <h2 className="text-2xl font-bold text-secondary mb-2">You've swiped everything!</h2>
               <p className="text-muted-foreground mb-8">Wait for your partner to finish or check your matches.</p>
               <Button onClick={() => window.location.reload()} variant="outline" className="gap-2">
                 <RotateCcw className="w-4 h-4" /> Start Over
               </Button>
            </div>
          ) : (
             dishes.slice(currentIndex, currentIndex + 2).reverse().map((dish, index) => {
                const isFront = index === 1; // Since we reversed, the last item is front
                // Actual logic needs careful index handling with reverse map, 
                // simpler is just render 2 cards: current and next.
                
                // Let's redo rendering logic for stack clarity:
                // We want to render currentIndex + 1 (Back) then currentIndex (Front)
                // If currentIndex + 1 exists, render it first.
             })
          )}
          
          {/* Explicit Stack Rendering */}
          {!isFinished && (
            <>
                {/* BACK CARD (Next) */}
                {currentIndex + 1 < dishes.length && (
                    <DishCard 
                        key={dishes[currentIndex + 1].id}
                        dish={dishes[currentIndex + 1]}
                        onSwipe={() => {}}
                        isFront={false}
                    />
                )}
                
                {/* FRONT CARD (Current) */}
                <DishCard 
                    key={dishes[currentIndex].id}
                    dish={dishes[currentIndex]}
                    onSwipe={handleSwipe}
                    isFront={true}
                />
            </>
          )}
        </div>
        
        {/* Swipe Controls (Mobile mostly, for accessibility) */}
        {!isFinished && (
            <div className="absolute bottom-4 left-0 w-full flex justify-center items-center gap-6 px-4 md:hidden pb-safe">
                <Button 
                    size="icon" 
                    className="w-16 h-16 rounded-full bg-white shadow-xl text-red-500 hover:bg-red-50 hover:text-red-600 border border-red-100"
                    onClick={() => handleSwipe('left')}
                >
                    <span className="text-2xl">✕</span>
                </Button>
                <Button 
                    size="icon" 
                    className="w-16 h-16 rounded-full bg-white shadow-xl text-green-500 hover:bg-green-50 hover:text-green-600 border border-green-100"
                    onClick={() => handleSwipe('right')}
                >
                    <span className="text-2xl">♥</span>
                </Button>
            </div>
        )}
      </main>

      {/* Matches Drawer / Sidebar */}
      <MatchListDrawer matches={matches || []} />
    </div>
  );
}

function RoomSkeleton() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <div className="w-full max-w-sm space-y-8">
                <Skeleton className="h-12 w-3/4 mx-auto rounded-xl" />
                <Skeleton className="aspect-[3/4] w-full rounded-3xl" />
            </div>
        </div>
    )
}

function RoomError() {
    return (
        <div className="min-h-screen flex items-center justify-center p-6 text-center">
            <div>
                <h2 className="text-2xl font-bold text-red-600 mb-2">Something went wrong</h2>
                <p className="text-muted-foreground">Could not load the room data.</p>
                <Button asChild className="mt-4" variant="outline">
                    <a href="/">Go Home</a>
                </Button>
            </div>
        </div>
    )
}
