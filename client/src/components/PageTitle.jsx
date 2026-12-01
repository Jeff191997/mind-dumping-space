import { siteName } from '../site.js';

export function DocumentTitle({ children }) {
  return <title>{`${children} | ${siteName}`}</title>;
}

export default function PageTitle({ children }) {
  return (
    <>
      <DocumentTitle>{children}</DocumentTitle>
      <h1 className="font-serif text-[clamp(2rem,5vw,3.75rem)] leading-[1.08] font-semibold wrap-anywhere tracking-tight">
        {children}
      </h1>
    </>
  );
}
