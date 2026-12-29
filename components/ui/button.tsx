import { Button as ButtonPrimitive } from "@base-ui/react/button" // Import accessible base Button primitive from Base UI
import { cva, type VariantProps } from "class-variance-authority" // Import cva helper and type for style variants
import { cn } from "cn" // Import className merging utility

const buttonVariants = cva( // Define reusable Tailwind class variants for the shadcn Button
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", // Base button styles applied to all variants
  { // Variant configuration object
    variants: { // Map variant group names to CSS classes
      variant: { // Visual color/style variants
        default: "bg-primary text-primary-foreground hover:bg-primary/80", // Primary solid button
        outline: // Bordered outline button variant
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50", // Outline styles
        secondary: // Secondary accent button variant
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground", // Secondary styles
        ghost: // Transparent hover-only button variant
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50", // Ghost styles
        destructive: // Red warning/delete action button variant
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40", // Destructive styles
        link: "text-primary underline-offset-4 hover:underline", // Link-styled button variant
      }, // End variant map
      size: { // Dimension/padding variants
        default: // Standard medium button size
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2", // Default size classes
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3", // Extra-small button size
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5", // Small button size
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2", // Large button size
        icon: "size-8", // Square icon-only default button
        "icon-xs": // Square extra-small icon button
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3", // Extra-small icon classes
        "icon-sm": // Square small icon button
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg", // Small icon classes
        "icon-lg": "size-9", // Square large icon button
      }, // End size map
    }, // End variants object
    defaultVariants: { // Fallback variants when none are explicitly passed
      variant: "default", // Use default solid variant
      size: "default", // Use standard size
    }, // End defaultVariants
  } // End cva options
) // End buttonVariants definition

function Button({ // Define the reusable Button React component
  className, // Optional extra Tailwind classes passed by caller
  variant = "default", // Default visual variant
  size = "default", // Default size variant
  ...props // Forward all remaining native/Base UI button props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) { // Combine Base UI and cva prop types
  return ( // Return the rendered ButtonPrimitive
    <ButtonPrimitive // Accessible button element
      data-slot="button" // Slot attribute used by shadcn styling selectors
      className={cn(buttonVariants({ variant, size, className }))} // Merge variant classes with custom className
      {...props} // Spread remaining attributes and event handlers
    /> // Close ButtonPrimitive
  ) // End return statement
} // End Button component

export { Button, buttonVariants } // Export the Button component and its variant helper
