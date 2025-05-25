import { motion, AnimationProps } from 'framer-motion';
import React, { ReactNode } from 'react';

// Animation variants for different elements
export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.6 }
  }
};

export const slideUp = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { 
      type: 'spring',
      stiffness: 300,
      damping: 20
    }
  }
};

export const staggerChildren = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export const scaleIn = {
  hidden: { scale: 0.8, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { 
      type: 'spring',
      stiffness: 300,
      damping: 20
    }
  }
};

export const pulse = {
  initial: { scale: 1 },
  animate: {
    scale: [1, 1.05, 1],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      repeatType: 'loop'
    }
  }
};

// Wrapper components for commonly used animations
export const FadeIn: React.FC<{
  children: ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className, delay = 0 }) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeIn}
      className={className}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
};

export const SlideUp: React.FC<{
  children: ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className, delay = 0 }) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={slideUp}
      className={className}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
};

export const StaggerContainer: React.FC<{
  children: ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className, delay = 0 }) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerChildren}
      className={className}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
};

export const ScaleIn: React.FC<{
  children: ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className, delay = 0 }) => {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={scaleIn}
      className={className}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
};

export const PulseAnimation: React.FC<{
  children: ReactNode;
  className?: string;
}> = ({ children, className }) => {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={pulse}
      className={className}
    >
      {children}
    </motion.div>
  );
};