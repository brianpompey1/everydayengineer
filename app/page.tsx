import Link from 'next/link';
import Image from 'next/image';
import EENav from './components/EENav';
import EEFooter from './components/EEFooter';
import EEPhoto from './components/EEPhoto';
import NewsletterForm from './components/NewsletterForm';

const TILES = [
  { num: '01', title: 'Events', body: 'See what’s coming up', href: '/events' },
  { num: '02', title: 'Community', body: 'Who we are and why we meet', href: '/about#community', steel: true },
  { num: '03', title: 'Merch', body: 'Shop the club collection', href: '/shop' },
];

/** Real event photos, biggest first: five fill the grid. Files go in public/community. */
const COMMUNITY_PHOTOS: { src: string; alt: string; label?: string }[] = [];

const PILLARS = [
  {
    num: '01',
    icon: '◎',
    title: 'Culture & Identity',
    body: 'Defining what it means to be a professional today. We bridge the technical and the aesthetic through curated identity narratives.',
  },
  {
    num: '02',
    icon: '◆',
    title: 'Connection & Community',
    body: 'Access to an exclusive network of high-performers. From deep-tech workshops to weekend retreats, we build the bridges that matter.',
  },
  {
    num: '03',
    icon: '◇',
    title: 'Wellness & Intention',
    body: 'Engineering longevity through intentional habits. We focus on the holistic health of the practitioner.',
  },
];

export default function LandingPage() {
  return (
    <div style={{ background: 'var(--ee-bg)', minHeight: '100vh' }}>
      <EENav />

      {/* HERO */}
      <section className="ee-hero">
        <Image
          src="/hero.jpg"
          alt="Everyday Engineer Club members in club jerseys on a basketball court"
          fill
          priority
          sizes="100vw"
          className="ee-hero-photo"
        />
        <div className="ee-hero-inner">
          <div className="ee-mono" style={{ color: 'var(--ee-accent)', marginBottom: 20 }}>
            EST. 2025 · NEW YORK, NY
          </div>
          <h1 className="ee-h1 ee-hero-headline">
            Engineering<br />
            <span style={{ color: 'var(--ee-accent)' }}>Culture,</span><br />
            Reimagined.
          </h1>
          <p className="ee-body" style={{ color: 'var(--ee-ink)', maxWidth: 520, marginTop: 28, fontSize: 18 }}>
            Everyday Engineer Club is a lifestyle community for engineers and ambitious professionals who are building more than just their careers.
          </p>
          <div style={{ display: 'flex', gap: 14, marginTop: 36, flexWrap: 'wrap' }}>
            <Link href="/signup" className="ee-btn ee-btn-primary">Join the community →</Link>
            <Link href="/events" className="ee-btn ee-btn-ghost">Explore events</Link>
          </div>
        </div>
      </section>

      {/* THREE PILLARS */}
      <section className="ee-section" style={{ background: 'var(--ee-surface)' }}>
        <div className="ee-grid-pillars-hd">
          <div>
            <div className="ee-eyebrow">OUR FOUNDATION</div>
            <h2 className="ee-h2" style={{ marginTop: 16 }}>The Three Pillars</h2>
          </div>
          <div className="ee-rail" style={{ alignSelf: 'end' }}>
            <p className="ee-body" style={{ fontSize: 17, maxWidth: 520 }}>
              Architecture isn't just for buildings. We engineer the lifestyle that supports the mind behind the machine.
            </p>
          </div>
        </div>
        <div className="ee-grid-col3">
          {PILLARS.map((p) => (
            <div
              key={p.num}
              className="ee-card ee-card-hover"
              style={{
                padding: 36,
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                minHeight: 300,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="ee-mono" style={{ color: 'var(--ee-accent)' }}>{p.num} / 03</span>
                <span
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'var(--ee-surface-2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--ee-accent)',
                    fontSize: 18,
                  }}
                >
                  {p.icon}
                </span>
              </div>
              <h3 className="ee-h3" style={{ marginTop: 'auto' }}>{p.title}</h3>
              <p className="ee-body" style={{ fontSize: 14 }}>{p.body}</p>
              <Link href="/about" className="ee-btn-link" style={{ alignSelf: 'flex-start' }}>
                Read more →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FOUNDER */}
      <section className="ee-section ee-grid-founder">
        <div style={{ position: 'relative', aspectRatio: '4/5', borderRadius: 8, overflow: 'hidden' }}>
          <Image
            src="/founder.jpg"
            alt="Guitry Germain, Founder"
            sizes="(max-width: 767px) 100vw, 50vw"
            fill
            style={{ objectFit: 'cover', objectPosition: 'top' }}
          />
        </div>
        <div>
          <div className="ee-eyebrow">THE FOUNDER</div>
          <h2 className="ee-h2" style={{ marginTop: 16, fontSize: 64 }}>
            Meet Guitry<br />Germain
          </h2>
          <p className="ee-body" style={{ marginTop: 28, fontSize: 17 }}>
            Everyday Engineer Club started with a simple belief: engineers deserve a community outside of work.
          </p>
          <p className="ee-body" style={{ marginTop: 20, fontSize: 15 }}>
            After spending years working on major infrastructure projects while creating content that showed the everyday life of an engineer, Guitry saw an opportunity to build something different—a community where engineers could connect beyond the workplace through movement, conversation, creativity, and shared experiences.
          </p>
          <p className="ee-body" style={{ marginTop: 20, fontSize: 15 }}>
            Today, Everyday Engineer Club exists to celebrate engineering culture and bring together people who are building both their careers and themselves.
          </p>
          <div style={{ display: 'flex', gap: 14, marginTop: 32 }}>
            <Link href="/about" className="ee-btn ee-btn-dark">
              Read the full story
            </Link>
            <a
              href="https://www.linkedin.com/in/guitrygermain/"
              target="_blank"
              rel="noopener noreferrer"
              className="ee-btn-link"
              style={{ alignSelf: 'center' }}
            >
              LinkedIn Profile ↗
            </a>
          </div>
        </div>
      </section>

      {/* EVENTS / COMMUNITY / MERCH */}
      <section className="ee-tiles" aria-label="Explore the club">
        {TILES.map((t) => (
          <Link key={t.num} href={t.href} className={`ee-tile ${t.steel ? 'ee-tile-steel' : ''}`}>
            <span className="ee-tile-title">{t.num}&nbsp; {t.title}</span>
            <span className="ee-tile-foot">
              {t.body}
              <span className="ee-tile-arrow" aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </section>

      {/* COMMUNITY GRID — appears once there are real photos to show */}
      {COMMUNITY_PHOTOS.length > 0 && (
        <section className="ee-section" style={{ background: 'var(--ee-surface)' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div className="ee-eyebrow">THE FIELD</div>
            <h2 className="ee-h2" style={{ marginTop: 16 }}>Community in Action</h2>
            <p className="ee-body" style={{ marginTop: 16, maxWidth: 520, marginLeft: 'auto', marginRight: 'auto' }}>
              Beyond the screen. Real moments of connection, competition, and growth.
            </p>
          </div>
          <div className="ee-grid-community">
            {COMMUNITY_PHOTOS.map((photo, i) => (
              <EEPhoto
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                label={photo.label}
                style={i === 0 ? { gridColumn: 'span 2', gridRow: 'span 2' } : undefined}
              />
            ))}
          </div>
        </section>
      )}

      {/* NEWSLETTER / DISPATCH */}
      <section className="ee-section-sm">
        <div className="ee-grid-newsletter">
          <div>
            <div className="ee-eyebrow">DISPATCH</div>
            <h2 className="ee-h2" style={{ marginTop: 16, color: '#fff' }}>Stay in the Loop</h2>
            <p style={{ marginTop: 18, color: 'rgba(255,255,255,0.7)', fontSize: 16, maxWidth: 480 }}>
              Weekly insights on engineering culture, lifestyle curation, and community updates delivered to your inbox.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>

      <EEFooter />
    </div>
  );
}
