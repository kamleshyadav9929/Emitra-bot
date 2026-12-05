import React from 'react'

export function Skeleton({ className = '' }) {
  return <div className={`skeleton-shimmer rounded-[18px] ${className}`} />
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-organic-in pb-24">
      <div className="rounded-[28px] p-6 bg-[var(--bg-recessed)] space-y-3">
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="organic-card p-5 space-y-3">
            <Skeleton className="w-11 h-11 rounded-[16px]" />
            <Skeleton className="h-7 w-16" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="organic-card p-6 space-y-4">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ServicesSkeleton() {
  return (
    <div className="animate-organic-in pb-24 space-y-5">
      <Skeleton className="h-12 w-full rounded-[18px]" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-24 rounded-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="organic-card p-5 flex items-center justify-between gap-4">
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-10 w-20 rounded-[14px]" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ExamsSkeleton() {
  return (
    <div className="animate-organic-in pb-24 space-y-5">
      <Skeleton className="h-12 w-full rounded-[18px]" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-24 rounded-full" />
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="organic-card p-5 space-y-3">
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
            <Skeleton className="h-2.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function StatusSkeleton() {
  return (
    <div className="animate-organic-in pb-24 space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="organic-card p-5 space-y-2">
            <Skeleton className="h-8 w-14" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="organic-card p-5 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="h-3 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function NotificationsSkeleton() {
  return (
    <div className="animate-organic-in pb-20 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-10 w-28 rounded-full" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="organic-card p-5 space-y-2.5">
            <div className="flex items-start gap-3">
              <Skeleton className="w-10 h-10 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="animate-organic-in pb-24 space-y-6">
      <div className="organic-card p-6 flex flex-col items-center gap-4">
        <Skeleton className="w-20 h-20 rounded-full" />
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-28 rounded-full" />
      </div>
      <div className="organic-card p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex justify-between items-center">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function AboutSkeleton() {
  return (
    <div className="animate-organic-in pb-24 space-y-6">
      <div className="organic-card p-6 space-y-4 text-center">
        <Skeleton className="w-16 h-16 rounded-[20px] mx-auto" />
        <Skeleton className="h-6 w-48 mx-auto" />
        <Skeleton className="h-4 w-5/6 mx-auto" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="organic-card p-5 flex items-center gap-4">
            <Skeleton className="w-11 h-11 rounded-[16px] shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function StudentPortalSkeleton() {
  return <DashboardSkeleton />
}

export function ServiceCardSkeleton() {
  return (
    <div className="organic-card p-6 flex flex-col justify-between h-full space-y-5">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-6 w-5/6" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
      <Skeleton className="h-12 w-full rounded-[18px]" />
    </div>
  )
}

export function AnnouncementSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4 mt-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="organic-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </div>
      ))}
    </div>
  )
}

export function AdminDashboardSkeleton() {
  return (
    <div className="animate-organic-in space-y-8 pb-10">
      <div className="flex justify-between items-center">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-10 w-32 rounded-full" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="organic-card p-6 space-y-4">
            <div className="flex justify-between items-center">
              <Skeleton className="h-11 w-11 rounded-[16px]" />
              <Skeleton className="h-8 w-16" />
            </div>
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 organic-card p-6 space-y-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-56 w-full" />
        </div>
        <div className="organic-card p-6 space-y-4">
          <Skeleton className="h-10 w-10 rounded-[14px]" />
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  )
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="w-full organic-card overflow-hidden mt-6 p-4 space-y-3 animate-organic-in">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3 rounded-[18px] bg-[var(--bg-recessed)]/50">
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/5" />
          <Skeleton className="h-4 w-1/6 ml-auto" />
        </div>
      ))}
    </div>
  )
}
