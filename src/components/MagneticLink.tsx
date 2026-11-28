'use client';
import Link from 'next/link';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Button/link that gently follows the cursor. Only on devices with a real mouse, never with reduced motion. */
export function MagneticLink({
  href, children, className, strength = 0.3,
}: { href: string; children: ReactNode; className?: string; strength?: number }) {
  const area = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(false);
  useEffect(() => { setFine(window.matchMedia('(pointer: fine)').matches); }, []);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

  function onMove(e: React.MouseEvent) {
    if (reduce || !fine || !area.current) return;
    const r = area.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  }
  function onLeave() { x.set(0); y.set(0); }

  return (
    // The outer area stays still (a slightly larger hover zone); only the inner button moves.
    <div ref={area} onMouseMove={onMove} onMouseLeave={onLeave} className="-m-3 inline-block p-3">
      <motion.div style={{ x: sx, y: sy }}>
        <Link href={href} className={className}>{children}</Link>
      </motion.div>
    </div>
  );
}
