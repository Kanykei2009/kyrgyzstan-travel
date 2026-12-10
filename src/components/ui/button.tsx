import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// shadcn/ui-style Button (written locally; the shadcn CLI registry is not required to build).
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turquoise focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-turquoise text-white shadow-soft hover:bg-turquoise-dark hover:-translate-y-0.5",
        navy: "bg-navy text-white hover:bg-navy-soft",
        outline: "border border-navy/15 bg-white text-navy hover:border-turquoise hover:text-turquoise-dark",
        ghost: "text-navy hover:bg-navy/5",
        glass: "bg-white/15 text-white backdrop-blur-md border border-white/30 hover:bg-white/25",
        danger: "bg-red-600 text-white hover:bg-red-700",
        soft: "bg-turquoise/10 text-turquoise-dark hover:bg-turquoise/20",
      },
      size: { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-sm", lg: "h-13 px-7 text-base", icon: "size-10" },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
Button.displayName = "Button";
