import { motion, AnimatePresence } from "framer-motion";
import { type Dish } from "@shared/schema";
import { ChevronUp, Utensils, X } from "lucide-react";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface MatchListDrawerProps {
  matches: Dish[];
}

export function MatchListDrawer({ matches }: MatchListDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Trigger Button (Bottom Bar) */}
      <motion.button
        layout
        onClick={() => setIsOpen(true)}
        className="fixed bottom-0 left-0 w-full bg-white border-t border-border shadow-[0_-5px_20px_rgba(0,0,0,0.1)] py-4 px-6 z-40 rounded-t-3xl md:hidden"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
      >
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-3" />
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                        <Utensils className="w-5 h-5" />
                    </div>
                    {matches.length > 0 && (
                        <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm border-2 border-white">
                            {matches.length}
                        </div>
                    )}
                </div>
                <div className="text-left">
                    <h3 className="font-bold text-lg text-secondary">Your Matches</h3>
                    <p className="text-xs text-muted-foreground">{matches.length} tasty items found</p>
                </div>
            </div>
            <ChevronUp className="w-6 h-6 text-muted-foreground" />
        </div>
      </motion.button>
      
      {/* Desktop Sidebar (Always Visible) */}
      <div className="hidden md:flex flex-col w-80 h-full border-l border-border bg-white shadow-xl fixed right-0 top-0 z-40">
        <div className="p-6 border-b border-border bg-gradient-to-r from-primary/10 to-transparent">
            <h2 className="text-2xl font-bold font-display text-secondary flex items-center gap-2">
                <Utensils className="w-6 h-6 text-primary" />
                Matches
            </h2>
            <p className="text-muted-foreground text-sm mt-1">Dishes you both love</p>
        </div>
        
        <ScrollArea className="flex-1 p-6">
            {matches.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="space-y-4">
                    {matches.map((dish) => (
                        <MatchItem key={dish.id} dish={dish} />
                    ))}
                </div>
            )}
        </ScrollArea>
      </div>

      {/* Mobile Drawer (Modal) */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 w-full h-[85vh] bg-background rounded-t-[2rem] z-50 overflow-hidden flex flex-col md:hidden shadow-2xl"
            >
              <div className="p-6 pb-2 relative bg-white border-b border-border">
                <div className="w-16 h-1.5 bg-gray-200 rounded-full mx-auto mb-6" />
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold font-display text-secondary">Your Matches</h2>
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>

              <ScrollArea className="flex-1 p-6 bg-gray-50/50">
                {matches.length === 0 ? (
                    <EmptyState />
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {matches.map((dish) => (
                            <MatchItem key={dish.id} dish={dish} />
                        ))}
                    </div>
                )}
              </ScrollArea>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function MatchItem({ dish }: { dish: Dish }) {
    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex gap-4 p-3 bg-white rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow"
        >
            <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col justify-center">
                <h4 className="font-bold text-gray-900 leading-tight mb-1">{dish.name}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2">{dish.description}</p>
            </div>
        </motion.div>
    )
}

function EmptyState() {
    return (
        <div className="text-center py-12 px-4">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl grayscale">🍛</span>
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">No matches yet</h3>
            <p className="text-muted-foreground text-sm">Keep swiping! When you both like the same dish, it will appear here.</p>
        </div>
    )
}
