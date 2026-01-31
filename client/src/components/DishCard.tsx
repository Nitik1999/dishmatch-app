import { motion, PanInfo, useMotionValue, useTransform } from "framer-motion";
import { type Dish } from "@shared/schema";
import { X, Heart, UtensilsCrossed } from "lucide-react";
import { useState } from "react";

interface DishCardProps {
  dish: Dish;
  onSwipe: (direction: "left" | "right") => void;
  isFront: boolean;
}

export function DishCard({ dish, onSwipe, isFront }: DishCardProps) {
  const [exitX, setExitX] = useState<number | null>(null);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5]);
  
  // Color overlays for swipe feedback
  const likeOpacity = useTransform(x, [20, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-150, -20], [1, 0]);

  const handleDragEnd = (e: any, info: PanInfo) => {
    if (info.offset.x > 100) {
      setExitX(200);
      onSwipe("right");
    } else if (info.offset.x < -100) {
      setExitX(-200);
      onSwipe("left");
    }
  };

  const variants = {
    front: { scale: 1, y: 0, opacity: 1, zIndex: 10 },
    back: { scale: 0.95, y: -10, opacity: 0.6, zIndex: 5 },
    hidden: { scale: 0.9, y: -20, opacity: 0, zIndex: 0 },
    exit: (customExitX: number) => ({
      x: customExitX,
      opacity: 0,
      scale: 0.5,
      transition: { duration: 0.2 },
    }),
  };

  // Only the front card is interactive
  if (!isFront) {
    return (
      <motion.div
        className="absolute top-0 w-full h-full bg-card rounded-3xl shadow-xl overflow-hidden pointer-events-none border border-border/50"
        initial="hidden"
        animate="back"
        variants={variants}
      >
        <img
          src={dish.imageUrl}
          alt={dish.name}
          className="w-full h-full object-cover opacity-50"
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="absolute top-0 w-full h-full bg-card rounded-3xl shadow-2xl overflow-hidden cursor-grab active:cursor-grabbing touch-none border-2 border-border/50"
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={exitX ? "exit" : "front"}
      custom={exitX}
      variants={variants}
      whileTap={{ scale: 1.05 }}
    >
      {/* Swipe Feedback Overlays */}
      <motion.div 
        style={{ opacity: likeOpacity }}
        className="absolute inset-0 bg-gradient-to-r from-transparent to-green-500/40 z-20 pointer-events-none flex items-center justify-end pr-8"
      >
        <div className="border-4 border-green-500 text-green-500 font-bold text-4xl px-4 py-2 rounded-lg transform rotate-12 bg-white/20 backdrop-blur-sm">
          YUM!
        </div>
      </motion.div>
      
      <motion.div 
        style={{ opacity: nopeOpacity }}
        className="absolute inset-0 bg-gradient-to-l from-transparent to-red-500/40 z-20 pointer-events-none flex items-center justify-start pl-8"
      >
        <div className="border-4 border-red-500 text-red-500 font-bold text-4xl px-4 py-2 rounded-lg transform -rotate-12 bg-white/20 backdrop-blur-sm">
          PASS
        </div>
      </motion.div>

      {/* Image */}
      <div className="relative h-3/4 w-full bg-gray-100">
        <img
          src={dish.imageUrl}
          alt={dish.name}
          className="w-full h-full object-cover pointer-events-none"
          draggable={false}
        />
        <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h2 className="text-3xl font-bold font-display leading-tight drop-shadow-md">
            {dish.name}
          </h2>
        </div>
      </div>

      {/* Content */}
      <div className="h-1/4 p-6 flex flex-col justify-between bg-white">
        <p className="text-muted-foreground text-sm line-clamp-3 font-medium leading-relaxed">
          {dish.description}
        </p>
        
        <div className="flex justify-center gap-6 mt-2">
            <div className="flex items-center text-xs font-bold text-muted-foreground uppercase tracking-wider">
                <UtensilsCrossed className="w-4 h-4 mr-1.5 text-primary" />
                Swipe right to like
            </div>
        </div>
      </div>
    </motion.div>
  );
}
