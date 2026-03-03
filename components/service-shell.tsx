import { ReactNode } from "react";

type ServiceShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function ServiceShell({
  eyebrow,
  title,
  description,
  children
}: ServiceShellProps) {
  return (
    <section className="service-shell">
      <div className="service-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}
