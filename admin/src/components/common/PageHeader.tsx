interface PageHeaderProps {
  title: string;
  description: string;
}

/** Shared admin page heading and subtitle block. */
export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold text-brand-navy sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1 text-sm text-brand-charcoal/75">{description}</p>
    </div>
  );
}
