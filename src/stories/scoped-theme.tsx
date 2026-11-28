import React from "react";
import { Alert, AlertDescription, AlertTitle } from "../components/alert";
import { Button, ButtonVariant } from "../components/button";
import { Input } from "../components/input";
import { Switch } from "../components/switch";
import { cn } from "../lib/utils";

const variants: ButtonVariant[] = [
  "primary",
  "secondary",
  "danger",
  "success-subtle",
  "outline",
];

export interface ThemeSampleProps {
  title: string;
  /** Attributes that set the theme on the section, e.g. `{ className: "dark" }`. */
  themeProps?: React.HTMLAttributes<HTMLElement> & {
    "data-theme"?: "light" | "dark";
  };
}

/** A section of components, optionally scoped to a theme. */
export function ThemeSample({ title, themeProps }: ThemeSampleProps) {
  const { className, ...rest } = themeProps ?? {};
  return (
    <section
      aria-label={title}
      {...rest}
      className={cn(
        "bg-background text-foreground flex w-80 flex-col gap-4 rounded-lg border p-4",
        className,
      )}
    >
      <h2 className="heading-xs">{title}</h2>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => (
          <Button key={variant} variant={variant} size="sm">
            {variant}
          </Button>
        ))}
      </div>
      <Input label="Email" placeholder="you@example.com" />
      <Switch label="Notifications" defaultChecked />
      <Alert variant="warning">
        <AlertTitle>Heads up</AlertTitle>
        <AlertDescription>Tokens follow the nearest theme.</AlertDescription>
      </Alert>
    </section>
  );
}
