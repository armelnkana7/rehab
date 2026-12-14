import type { Transition, Variants } from 'framer-motion';

export const CARDIO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const CARDIO_SPRING: Transition = {
    type: 'spring',
    stiffness: 380,
    damping: 30,
    mass: 0.8,
};

export const pageTransitionVariants: Variants = {
    initial: { opacity: 0, y: 8 },
    animate: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.24, ease: CARDIO_EASE },
    },
    exit: {
        opacity: 0,
        y: -4,
        transition: { duration: 0.14, ease: 'easeIn' },
    },
};

export const sectionRevealVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: (delay = 0) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.34,
            delay: Number(delay),
            ease: CARDIO_EASE,
        },
    }),
};

export const staggerContainerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.06,
            delayChildren: 0.02,
        },
    },
};

export const staggerItemVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.28, ease: CARDIO_EASE },
    },
};
