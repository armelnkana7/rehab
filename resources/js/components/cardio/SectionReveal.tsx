import { motion, useReducedMotion } from 'framer-motion';
import type * as React from 'react';
import { sectionRevealVariants } from '@/components/cardio/motion-presets';

export interface SectionRevealProps {
    children: React.ReactNode;
    delay?: number;
    className?: string;
}

export function SectionReveal({ children, delay = 0, className }: SectionRevealProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            custom={delay}
            variants={sectionRevealVariants}
            initial="hidden"
            animate="visible"
            className={className}
        >
            {children}
        </motion.div>
    );
}
