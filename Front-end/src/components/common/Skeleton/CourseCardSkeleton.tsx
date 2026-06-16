import React from 'react';

/**
 * Skeleton that mirrors the exact layout of CourseCard:
 * thumbnail → body (badge, title, desc, instructor, stats) → footer (price + button)
 * Supports both light and dark modes dynamically.
 */
const CourseCardSkeleton: React.FC = () => (
  <div
    className="rounded-2xl overflow-hidden flex flex-col animate-pulse transition-colors duration-200"
    style={{
      background: 'var(--card-skeleton-bg, rgba(15,23,42,0.7))',
      border: '1px solid var(--card-skeleton-border, rgba(59,130,246,0.08))'
    }}
  >
    {/* CSS variables for light/dark skeleton styling */}
    <style dangerouslySetInnerHTML={{ __html: `
      :root {
        --card-skeleton-bg: #ffffff;
        --card-skeleton-border: #e2e8f0;
        --skeleton-element: #e2e8f0;
        --skeleton-element-dim: #f1f5f9;
      }
      .dark {
        --card-skeleton-bg: rgba(15,23,42,0.7);
        --card-skeleton-border: rgba(59,130,246,0.08);
        --skeleton-element: rgba(30,41,59,0.9);
        --skeleton-element-dim: rgba(30,41,59,0.7);
      }
    `}} />

    {/* Thumbnail */}
    <div className="h-44 w-full" style={{ background: 'var(--skeleton-element)' }} />

    {/* Body */}
    <div className="p-5 flex-1 flex flex-col gap-3">
      {/* Badge row */}
      <div className="flex gap-2">
        <div className="h-5 w-16 rounded-full" style={{ background: 'var(--skeleton-element-dim)' }} />
        <div className="h-5 w-20 rounded-full" style={{ background: 'var(--skeleton-element-dim)' }} />
      </div>
      {/* Title */}
      <div className="space-y-1.5">
        <div className="h-4 rounded" style={{ background: 'var(--skeleton-element)', width: '90%' }} />
        <div className="h-4 rounded" style={{ background: 'var(--skeleton-element)', width: '70%' }} />
      </div>
      {/* Description */}
      <div className="space-y-1.5 flex-1">
        <div className="h-3 rounded" style={{ background: 'var(--skeleton-element-dim)', width: '100%' }} />
        <div className="h-3 rounded" style={{ background: 'var(--skeleton-element-dim)', width: '80%' }} />
      </div>
      {/* Instructor */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full flex-shrink-0" style={{ background: 'var(--skeleton-element)' }} />
        <div className="h-3 w-24 rounded" style={{ background: 'var(--skeleton-element-dim)' }} />
      </div>
      {/* Stats */}
      <div className="flex justify-between">
        <div className="h-3 w-20 rounded" style={{ background: 'var(--skeleton-element-dim)' }} />
        <div className="h-3 w-16 rounded" style={{ background: 'var(--skeleton-element-dim)' }} />
      </div>
    </div>

    {/* Footer */}
    <div className="px-5 py-4 flex items-center justify-between gap-3"
      style={{ borderTop: '1px solid var(--card-skeleton-border)' }}>
      <div className="h-6 w-20 rounded" style={{ background: 'var(--skeleton-element)' }} />
      <div className="h-8 w-24 rounded-lg" style={{ background: 'var(--skeleton-element-dim)' }} />
    </div>
  </div>
);

export default CourseCardSkeleton;
