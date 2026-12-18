import { cn } from "@/lib/utils";

type PageHeaderProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  backLink?: React.ReactNode;
  className?: string;
};

export function PageHeader({ title, description, actions, backLink, className }: PageHeaderProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {backLink}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-3xl font-semibold text-ink">{title}</h1>
          {description && <p className="text-base text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </div>
  );
}

export function PageContainer({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-4 pt-6 pb-12 sm:px-6 lg:px-10 lg:pt-8",
        className,
      )}
    >
      {children}
    </div>
  );
}
