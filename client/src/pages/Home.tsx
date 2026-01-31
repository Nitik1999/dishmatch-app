import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateRoom, useJoinRoom } from "@/hooks/use-rooms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UtensilsCrossed, ChefHat, Users, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const createRoom = useCreateRoom();
  const joinRoom = useJoinRoom();

  const [username, setUsername] = useState("");
  const [roomCode, setRoomCode] = useState("");

  const handleCreate = async () => {
    if (!username.trim()) {
      toast({ title: "Name required", description: "Please enter your name first.", variant: "destructive" });
      return;
    }
    try {
      const room = await createRoom.mutateAsync();
      // Join the room we just created as the first user
      await joinRoom.mutateAsync({ code: room.code, username });
      setLocation(`/room/${room.code}`);
    } catch (e) {
      toast({ title: "Error", description: "Failed to create room.", variant: "destructive" });
    }
  };

  const handleJoin = async () => {
    if (!username.trim() || !roomCode.trim()) {
      toast({ title: "Missing info", description: "Name and Room Code are required.", variant: "destructive" });
      return;
    }
    try {
      await joinRoom.mutateAsync({ code: roomCode, username });
      setLocation(`/room/${roomCode}`);
    } catch (e: any) {
      toast({ title: "Error", description: e.message || "Failed to join room.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex flex-col items-center justify-center p-4">
      {/* Decorative Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[100px]" />
         <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] rounded-full bg-secondary/10 blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-tr from-primary to-orange-400 rounded-3xl shadow-xl shadow-orange-200 mb-6 rotate-3">
             <UtensilsCrossed className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-display font-bold text-secondary mb-2">DishMatch</h1>
          <p className="text-lg text-muted-foreground font-medium">Find the perfect meal, together.</p>
        </div>

        <Card className="border-none shadow-2xl bg-white/80 backdrop-blur-md overflow-hidden">
          <CardHeader className="bg-secondary/5 pb-6">
            <CardTitle className="text-center text-xl font-bold">Start Your Session</CardTitle>
            <CardDescription className="text-center">
              Enter your name to begin matching delicious Indian dishes.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
             <div className="space-y-4 mb-6">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 ml-1">Your Name</label>
                    <Input 
                        placeholder="e.g. Priya" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="h-12 text-lg bg-white/50 border-gray-200 focus:border-primary focus:ring-primary/20 rounded-xl"
                    />
                </div>
             </div>

            <Tabs defaultValue="create" className="w-full">
              <TabsList className="grid w-full grid-cols-2 h-14 bg-gray-100/80 p-1.5 rounded-xl mb-6">
                <TabsTrigger value="create" className="rounded-lg h-full data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary font-bold">New Room</TabsTrigger>
                <TabsTrigger value="join" className="rounded-lg h-full data-[state=active]:bg-white data-[state=active]:shadow-sm data-[state=active]:text-primary font-bold">Join Room</TabsTrigger>
              </TabsList>

              <TabsContent value="create" className="space-y-4">
                 <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 flex items-start gap-3 mb-4">
                    <ChefHat className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <p className="text-sm text-orange-800 leading-relaxed">
                        Create a unique room code to share with your dining partner.
                    </p>
                 </div>
                 
                 <Button 
                    size="lg" 
                    className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-orange-500 hover:from-primary/90 hover:to-orange-500/90 shadow-lg shadow-orange-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    onClick={handleCreate}
                    disabled={createRoom.isPending || joinRoom.isPending}
                 >
                    {createRoom.isPending ? "Creating..." : "Create & Enter Room"}
                 </Button>
              </TabsContent>

              <TabsContent value="join" className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 ml-1">Room Code</label>
                    <Input 
                        placeholder="e.g. CURRY123" 
                        value={roomCode}
                        onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                        className="h-12 text-lg font-mono tracking-widest uppercase bg-white/50 border-gray-200 focus:border-primary focus:ring-primary/20 rounded-xl"
                    />
                </div>

                <Button 
                    size="lg" 
                    className="w-full h-14 text-lg font-bold bg-secondary hover:bg-secondary/90 shadow-lg shadow-secondary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                    onClick={handleJoin}
                    disabled={joinRoom.isPending}
                >
                    {joinRoom.isPending ? "Joining..." : (
                        <span className="flex items-center gap-2">
                            Join Room <ArrowRight className="w-5 h-5" />
                        </span>
                    )}
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        <p className="text-center text-sm text-muted-foreground mt-8 opacity-60">
            Made with ❤️ for Indian Cuisine
        </p>
      </div>
    </div>
  );
}
