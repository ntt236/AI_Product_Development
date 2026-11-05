import * as React from 'react';
import { Loader2, AlertCircle, CheckCircle2, Inbox, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';

/* -------------------------------------------------------------------------
   1. Loading State
   ------------------------------------------------------------------------- */
export interface LoadingStateProps extends React.HTMLAttributes<HTMLDivElement> {
  message?: string;
  description?: string;
  size?: 'sm' | 'default' | 'lg';
}

export function LoadingState({
  message = 'Đang tải dữ liệu...',
  description,
  size = 'default',
  className,
  ...props
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]',
        size === 'sm' && 'p-4 min-h-[140px]',
        size === 'default' && 'p-8 min-h-[220px]',
        size === 'lg' && 'p-12 min-h-[340px]',
        className
      )}
      {...props}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <p className="text-sm font-semibold text-slate-900">{message}</p>
      {description && (
        <p className="text-xs text-slate-500 mt-1 max-w-sm">{description}</p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------
   2. Empty State
   ------------------------------------------------------------------------- */
export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  action,
  className,
  children,
  ...props
}: EmptyStateProps) {
  const renderIcon = () => {
    if (!icon) return <Inbox className="h-6 w-6 text-slate-500" />;
    if (React.isValidElement(icon)) return icon;
    const IconComponent = icon as React.ComponentType<{ className?: string }>;
    return <IconComponent className="h-6 w-6 text-slate-500" />;
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-8 sm:p-12 rounded-2xl border border-dashed border-slate-300 bg-white',
        className
      )}
      {...props}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200/80 text-slate-500 mb-4">
        {renderIcon()}
      </div>
      <h4 className="text-base font-bold text-slate-900 mb-1">{title}</h4>
      {description && (
        <p className="text-sm text-slate-500 max-w-md mb-5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mb-2">{action}</div>}
      {actionLabel && (onAction || actionHref) && (
        <div>
          {actionHref ? (
            <Button asChild variant="outline" size="sm">
              <a href={actionHref}>{actionLabel}</a>
            </Button>
          ) : (
            <Button onClick={onAction} variant="outline" size="sm">
              {actionLabel}
            </Button>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------
   3. Error State
   ------------------------------------------------------------------------- */
export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Đã có lỗi xảy ra',
  message,
  onRetry,
  retryLabel = 'Thử lại',
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-6 sm:p-8 rounded-2xl border border-red-200 bg-red-50/70 text-red-800',
        className
      )}
      {...props}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 border border-red-200 text-red-600 mb-3">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h4 className="text-base font-bold text-red-900 mb-1">{title}</h4>
      <p className="text-xs sm:text-sm text-red-700 max-w-md mb-4">{message}</p>
      {onRetry && (
        <Button
          onClick={onRetry}
          variant="destructive"
          size="sm"
          className="gap-1.5"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------
   4. Success State
   ------------------------------------------------------------------------- */
export interface SuccessStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SuccessState({
  title,
  description,
  actionLabel,
  onAction,
  className,
  children,
  ...props
}: SuccessStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-6 sm:p-8 rounded-2xl border border-emerald-200 bg-[#ECFDF5] text-emerald-900',
        className
      )}
      {...props}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 border border-emerald-200 text-[#059669] mb-3">
        <CheckCircle2 className="h-5 w-5" />
      </div>
      <h4 className="text-base sm:text-lg font-bold text-emerald-900 mb-1">{title}</h4>
      {description && (
        <p className="text-xs sm:text-sm text-emerald-700 max-w-md mb-4 leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="success" size="sm">
          {actionLabel}
        </Button>
      )}
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------
   5. Skeleton Placeholder
   ------------------------------------------------------------------------- */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-lg bg-slate-200/70', className)}
      {...props}
    />
  );
}
