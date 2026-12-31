import Link from 'next/link';
import EELogo from './EELogo';

const COLS = [
  {
    title: 'Community',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Events', href: '/events' },
      { label: 'Shop', href: '/shop' },
      { label: 'Join free', href: '/signup' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign In', href: '/signin' },
      { label: 'Today', href: '/today' },
    ],
  },
];

export default function EEFooter() {
  return (
    <footer className="ee-foot">
      <div className="ee-grid-footer-inner">
        <div>
          <div style={{ color: 'var(--ee-ink)' }}>
            <EELogo />
          </div>
          <p
            style={{
              marginTop: 24,
              fontSize: 14,
              color: 'rgba(255,255,255,0.65)',
              lineHeight: 1.55,
              maxWidth: 320,
            }}
          >
            A lifestyle community for engineers and ambitious professionals building more than just their careers. New York, NY.
          </p>
        </div>

        {COLS.map(({ title, links }) => (
          <div key={title}>
            <div className="ee-mono" style={{ color: 'var(--ee-accent)', marginBottom: 18 }}>
              {title}
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {links.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} style={{ color: 'rgba(255,255,255,0.75)', fontSize: 14 }}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div
        style={{
          borderTop: '1px solid rgba(255,255,255,0.12)',
          paddingTop: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div className="ee-mono" style={{ color: 'rgba(255,255,255,0.5)' }}>
          © 2026 Everyday Engineer · New York, NY
        </div>
      </div>
    </footer>
  );
}
