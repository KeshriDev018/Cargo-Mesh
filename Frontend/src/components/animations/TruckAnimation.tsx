import { motion } from 'framer-motion';

interface TruckAnimationProps {
  className?: string;
  animate?: boolean;
}

export function TruckAnimation({ className = '', animate = true }: TruckAnimationProps) {
  return (
    <motion.svg
      viewBox="0 0 640 512"
      className={`${className}`}
      initial={animate ? { x: -100, opacity: 0 } : {}}
      animate={animate ? { x: 0, opacity: 1 } : {}}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      <defs>
        <linearGradient id="truckGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(199 89% 38%)" />
        </linearGradient>
        <linearGradient id="cargoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--accent))" />
          <stop offset="100%" stopColor="hsl(38 92% 50%)" />
        </linearGradient>
      </defs>
      
      {/* Truck body */}
      <motion.rect
        x="0"
        y="160"
        width="352"
        height="192"
        rx="8"
        fill="url(#cargoGradient)"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        style={{ transformOrigin: 'left center' }}
      />
      
      {/* Cargo lines */}
      <motion.g
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <rect x="20" y="200" width="60" height="8" rx="4" fill="hsl(var(--accent-foreground) / 0.3)" />
        <rect x="20" y="220" width="100" height="8" rx="4" fill="hsl(var(--accent-foreground) / 0.3)" />
        <rect x="20" y="240" width="80" height="8" rx="4" fill="hsl(var(--accent-foreground) / 0.3)" />
      </motion.g>
      
      {/* Cab */}
      <motion.path
        d="M352 224h96c17.7 0 32 14.3 32 32v96h-128V224z"
        fill="url(#truckGradient)"
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      />
      
      {/* Window */}
      <motion.rect
        x="368"
        y="244"
        width="64"
        height="48"
        rx="4"
        fill="hsl(var(--background))"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3, delay: 0.6 }}
      />
      
      {/* Front wheel */}
      <motion.g
        animate={{ rotate: animate ? 360 : 0 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: '496px 400px' }}
      >
        <circle cx="496" cy="400" r="48" fill="hsl(var(--foreground))" />
        <circle cx="496" cy="400" r="24" fill="hsl(var(--muted))" />
        <circle cx="496" cy="400" r="8" fill="hsl(var(--foreground))" />
      </motion.g>
      
      {/* Back wheel */}
      <motion.g
        animate={{ rotate: animate ? 360 : 0 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: '112px 400px' }}
      >
        <circle cx="112" cy="400" r="48" fill="hsl(var(--foreground))" />
        <circle cx="112" cy="400" r="24" fill="hsl(var(--muted))" />
        <circle cx="112" cy="400" r="8" fill="hsl(var(--foreground))" />
      </motion.g>
      
      {/* Headlight */}
      <motion.rect
        x="472"
        y="320"
        width="8"
        height="16"
        rx="2"
        fill="hsl(var(--warning))"
        animate={{ opacity: [1, 0.5, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
    </motion.svg>
  );
}

export function TruckIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 512" className={className} fill="currentColor">
      <path d="M48 0C21.5 0 0 21.5 0 48V368c0 26.5 21.5 48 48 48H64c0 53 43 96 96 96s96-43 96-96H384c0 53 43 96 96 96s96-43 96-96h32c17.7 0 32-14.3 32-32s-14.3-32-32-32V288 256 237.3c0-17-6.7-33.3-18.7-45.3L512 114.7c-12-12-28.3-18.7-45.3-18.7H416V48c0-26.5-21.5-48-48-48H48zM416 160h50.7L544 237.3V256H416V160zM112 416a48 48 0 1 1 96 0 48 48 0 1 1 -96 0zm368-48a48 48 0 1 1 0 96 48 48 0 1 1 0-96z"/>
    </svg>
  );
}
