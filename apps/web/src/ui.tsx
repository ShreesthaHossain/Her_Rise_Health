import { useId, useState, type ComponentProps, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "cn";
import { Button as UiButton } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Field({
  label,
  type,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="block">
      <label htmlFor={id} className="mb-1 block text-sm text-muted-foreground">{label}</label>
      <span className="relative block">
        <Input id={id} className={cn("h-10 rounded-xl bg-card px-3", isPassword && "pr-16")} type={isPassword && visible ? "text" : type} {...props} />
        {isPassword && (
          <button
            type="button"
            className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground"
            aria-pressed={visible}
            aria-label={visible ? "Hide password" : "View password"}
            onClick={() => setVisible((value) => !value)}
          >
            {visible ? "Hide" : "View"}
          </button>
        )}
      </span>
    </div>
  );
}

export function SelectField({
  label,
  children,
  ...props
}: { label: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-muted-foreground">{label}</span>
      <select
        className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Button({
  children,
  tone = "brand",
  ...props
}: {
  children: ReactNode;
  tone?: "brand" | "quiet";
} & ComponentProps<typeof UiButton>) {
  const { className, ...rest } = props;
  return (
    <UiButton variant={tone === "brand" ? "default" : "outline"} className={cn("h-10 rounded-full px-4", className)} {...rest}>
      {children}
    </UiButton>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return <p className="text-sm text-primary">{children}</p>;
}
