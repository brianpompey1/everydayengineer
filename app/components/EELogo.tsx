import Link from 'next/link';

interface EELogoProps {
  /** Height of the E, in pixels. */
  size?: number;
  /** The solid E beside the name. Page headers show the name alone. */
  mark?: boolean;
  /** Empty renders the logo without its own link. */
  href?: string;
}

/** The club's solid E, traced from the brand file. Takes the text color around it. */
export function EEMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 1324 1608"
      height={size}
      width={Math.round((size * 1324) / 1608)}
      fill="currentColor"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <path d="M0 0H1324V510H1015V299H548V662H1058V946H548V1309H1013V1100H1324V1608H0V1309H150V299H0Z" />
    </svg>
  );
}

export default function EELogo({ size = 34, mark = true, href = '/' }: EELogoProps) {
  const inner = (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      {mark && <EEMark size={size} />}
      <span className="ee-logo-text">Everyday Engineer</span>
    </span>
  );

  return href ? <Link href={href} aria-label="Everyday Engineer Club — home">{inner}</Link> : <span>{inner}</span>;
}
