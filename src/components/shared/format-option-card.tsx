import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

type FormatOptionCardProps = {
  abbreviation: string;
  description: string;
  disabled?: boolean;
  id: string;
  label: string;
  selected: boolean;
  value: string;
};

export function FormatOptionCard(props: FormatOptionCardProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-4 rounded-[calc(var(--radius)+0.1rem)] border border-border/80 px-4 py-3 transition-colors",
        "hover:border-primary/40 hover:bg-accent/50",
        props.selected && "border-primary/50 bg-primary/8",
        props.disabled && "cursor-not-allowed opacity-55 hover:border-border/80 hover:bg-transparent",
      )}
      htmlFor={props.id}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-muted text-sm font-semibold text-muted-foreground">
          {props.abbreviation}
        </div>
        <div className="min-w-0">
          <p className="font-medium text-foreground">{props.label}</p>
          <p className="text-sm text-muted-foreground">{props.description}</p>
        </div>
      </div>
      <RadioGroupItem
        disabled={props.disabled}
        id={props.id}
        value={props.value}
      />
    </label>
  );
}
