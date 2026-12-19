import type { ReactNode } from 'react';

type SectionHeaderProps = {
  id: string;
  title: string;
  description: ReactNode;
  action?: ReactNode;
};

/** Title, one-line explanation and an optional button for a settings section. */
const SectionHeader = ({ id, title, description, action }: SectionHeaderProps) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
    <div className="min-w-0 max-w-[60ch] flex-1">
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export default SectionHeader;
