import { useState, useEffect } from "react";
import { useMotionValue, useSpring } from "framer-motion";

export default function AnimatedCounter({ value, label, inView }) {
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { stiffness: 50, damping: 15 });
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (inView) motionValue.set(value);
    else motionValue.set(0);
  }, [inView, value]);

  useEffect(() => {
    const unsubscribe = springValue.on("change", (val) => setDisplayValue(Math.round(val)));
    return unsubscribe;
  }, [springValue]);

  return (
    <div className="text-center">
      <span className="block text-2xl font-heading font-bold text-text-primary">
        {displayValue}+
      </span>
      <span className="text-xs text-text-secondary font-body uppercase tracking-wider">
        {label}
      </span>
    </div>
  );
}