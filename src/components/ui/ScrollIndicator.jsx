import { motion } from "framer-motion";

export default function ScrollIndicator({ onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 4 }}
      className="absolute bottom-10 left-12 z-20 hidden lg:flex items-center gap-3 cursor-pointer"
      onClick={onClick}
    >
      <div className="flex flex-col items-center gap-2">
        <span className="text-[10px] uppercase tracking-widest text-text-muted font-body rotate-90 origin-center">
          Scroll
        </span>
        <div className="relative h-16 w-px bg-border-primary">
          <motion.div
            animate={{ y: [0, 48, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-accent rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
}