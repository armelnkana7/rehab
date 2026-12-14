import { motion, useReducedMotion } from 'framer-motion';
import type * as React from 'react';
import { pageTransitionVariants } from '@/components/cardio/motion-presets';
import { cn } from '@/lib/utils';

export interface PageTransitionProps {
    children: React.ReactNode;
    className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
    const prefersReducedMotion = useReducedMotion();

    if (prefersReducedMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            variants={pageTransitionVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={cn('w-full', className)}
        >
            {children}
        </motion.div>
    );
}
