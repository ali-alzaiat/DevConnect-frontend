import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { cn } from '@/lib/utils';

export type Crumb = { label: string; href?: string };

type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** The path above the title. The last crumb is the current page. */
  crumbs?: Crumb[];
  /** Buttons on the right of the title. */
  actions?: ReactNode;
  /** Small line under the description, for metadata such as author and date. */
  meta?: ReactNode;
  className?: string;
};

/** The top of every signed-in page: where you are, what this page is, and what you can do. */
const PageHeader = ({ title, description, crumbs, actions, meta, className }: PageHeaderProps) => (
  <header className={cn('flex flex-col gap-4 pb-8', className)}>
    {crumbs && crumbs.length > 0 && (
      <Breadcrumb>
        <BreadcrumbList>
          {crumbs.map((crumb, index) => {
            const last = index === crumbs.length - 1;
            return (
              <Fragment key={`${crumb.label}-${index}`}>
                <BreadcrumbItem className="min-w-0">
                  {last || !crumb.href ? (
                    <BreadcrumbPage className="truncate max-w-[40ch]">{crumb.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link to={crumb.href}>{crumb.label}</Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!last && <BreadcrumbSeparator />}
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    )}
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="min-w-0 max-w-3xl">
        <h1 className="title-display text-[2.5rem] sm:text-5xl text-balance break-words">
          {title}
        </h1>
        {description && (
          <p className="mt-3 text-base text-muted-foreground text-pretty max-w-[60ch]">
            {description}
          </p>
        )}
        {meta && <div className="mt-3 text-sm text-muted-foreground">{meta}</div>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  </header>
);

export default PageHeader;
