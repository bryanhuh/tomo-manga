import { cn } from "@/lib/utils";

interface Props {
  eyebrow?: string;
  title: string;
  ruleBelow?: boolean;
  ruleAbove?: boolean;
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({ eyebrow, title, ruleBelow, ruleAbove, action, className }: Props) {
  return (
    <div className={cn("space-y-3", className)}>
      {ruleAbove && <div className="border-t border-ink" />}
      <div className="flex items-end justify-between pt-4">
        <div>
          {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
          <h2 className="heading-2 font-display">{title}</h2>
        </div>
        {action && <div className="pb-0.5">{action}</div>}
      </div>
      {ruleBelow && <div className="border-t border-ink" />}
    </div>
  );
}
