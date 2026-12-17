import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "whatsapp" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary: "bg-[#0057D9] text-white hover:bg-[#062B5B] shadow-sm focus-visible:ring-[#2563EB]",
      secondary: "bg-[#EFF6FF] text-[#0057D9] hover:bg-[#DBEAFE] border border-[#BFDBFE]",
      outline: "border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#EFF6FF] hover:border-[#2563EB]",
      ghost: "text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0057D9]",
      whatsapp: "bg-[#15803D] text-white hover:bg-[#166534] shadow-sm",
      danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-sm rounded-lg",
      md: "h-11 px-5 text-sm font-semibold rounded-xl",
      lg: "h-12 px-6 text-base font-semibold rounded-xl",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_2px_12px_rgba(6,43,91,0.05)]",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "blue",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "blue" | "navy" | "success" | "warning" | "danger" | "neutral";
}) {
  const styles = {
    blue: "bg-[#EFF6FF] text-[#0057D9] border-[#BFDBFE]",
    navy: "bg-[#062B5B] text-white border-[#062B5B]",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-red-50 text-red-700 border-red-200",
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0057D9] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:bg-slate-50",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[96px] w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0057D9] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0057D9] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = "Select";
