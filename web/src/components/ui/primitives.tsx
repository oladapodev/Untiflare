import { type PropsWithChildren, type ComponentPropsWithoutRef, Children } from "react";
import { motion, useReducedMotion } from "motion/react";

export type FadeInDirection = "up" | "down" | "left" | "right";

type FadeInBaseProps = PropsWithChildren<{
    className?: string;
    delay?: number;
    duration?: number;
    distance?: number;
    direction?: FadeInDirection;
}>;

export type FadeInProps = FadeInBaseProps & Omit<ComponentPropsWithoutRef<"div">, keyof FadeInBaseProps>;

type Offset = { x: number; y: number };

const directionOffset: Record<FadeInDirection, Offset> = {
    up: { x: 0, y: 1 },
    down: { x: 0, y: -1 },
    left: { x: 1, y: 0 },
    right: { x: -1, y: 0 },
};

export const FadeIn = ({
    children,
    delay = 0,
    duration = 0.45,
    distance = 12,
    direction = "up",
    className,
    ...props
}: FadeInProps) => {
    const reduceMotion = useReducedMotion();
    const offset = directionOffset[direction];
    const start = reduceMotion
        ? { opacity: 1, y: 0, x: 0 }
        : {
              opacity: 0,
              y: offset.y * distance,
              x: offset.x * distance,
          };

    return (
        <motion.div
            className={className}
            initial={start}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{
                delay,
                duration,
                ease: [0.2, 0, 0.2, 1],
            }}
            {...props}
        >
            {children}
        </motion.div>
    );
};

type FadeInGroupProps = PropsWithChildren<{
    className?: string;
    delay?: number;
    duration?: number;
    distance?: number;
    direction?: FadeInDirection;
    stagger?: number;
}>;

export const FadeInGroup = ({
    children,
    className,
    delay = 0,
    duration = 0.35,
    distance = 10,
    direction = "up",
    stagger = 0.06,
}: FadeInGroupProps) => {
    const childArray = Children.toArray(children);

    return (
        <div className={className}>
            {childArray.map((child, index) => (
                <FadeIn
                    key={index}
                    delay={delay + index * stagger}
                    duration={duration}
                    distance={distance}
                    direction={direction}
                >
                    {child}
                </FadeIn>
            ))}
        </div>
    );
};

type SkeletonProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
    lines?: number;
};

export const Skeleton = ({ lines = 1, className = "", ...props }: SkeletonProps) => {
    if (lines === 1) {
        return <div role="status" aria-live="polite" className={`h-10 w-full animate-pulse rounded-lg bg-secondary ${className}`} {...props} />;
    }

    return (
        <div role="status" aria-live="polite" className={`space-y-2 ${className}`}>
            {Array.from({ length: lines }).map((_, index) => (
                <div
                    key={index}
                    className="h-10 w-full animate-pulse rounded-lg bg-secondary"
                    style={{ width: index === lines - 1 ? "75%" : "100%" }}
                />
            ))}
        </div>
    );
};
