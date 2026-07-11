'use client';

type SkeletonProps = {
  className?: string;
  count?: number;
};

export function Skeleton({ className = '', count = 1 }: SkeletonProps) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`animate-pulse rounded-lg bg-gradient-to-r from-gray-100 via-gray-200/60 to-gray-100 bg-[length:200%_100%] animate-shimmer ${className}`}
        />
      ))}
    </>
  );
}
