'use client';
import { useState } from 'react';
import Link from 'next/link';
import EEPhoto from '../components/EEPhoto';
import EventsCalendar from './EventsCalendar';
import { formatET, etDateParts } from '@/lib/datetime';

const CAL = 'M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 3v4M16 3v4';
const PIN = 'M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z';
const FILTER = 'M4 5h16M7 12h10M10 19h4';

function Icon({ d, size = 14 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const TONES = ['court', 'dark', 'warm', 'paper', 'cool', 'steel'] as const;

/** Reflects the member's real RSVP state; clicking through opens the event. */
function RsvpBadge({ status, full }: { status: string | null; full: boolean }) {
  if (status === 'approved')
    return <span className="ee-tag ee-tag-accent">Going ✓</span>;
  if (status === 'pending')
    return <span className="ee-tag" style={{ background: 'var(--ee-surface-2)' }}>Requested</span>;
  if (status === 'waitlisted')
    return <span className="ee-tag" style={{ background: 'transparent', border: '1px solid var(--ee-line)' }}>Waitlisted</span>;
  if (status === 'declined')
    return <span className="ee-small">—</span>;
  return (
    <button className={full ? 'ee-btn ee-btn-ghost' : 'ee-btn ee-btn-dark'} style={{ padding: '8px 16px', fontSize: 12 }}>
      {full ? 'Full' : 'RSVP'}
    </button>
  );
}

export interface EventListItem {
  id: string;
  title: string;
  category: string | null;
  location: string | null;
  eventDate: string;
  coverImage: string | null;
  capacity: number | null;
  going: number;
  rsvpStatus: string | null;
  state: string | null;
  university: string | null;
}

export default function EventsListClient({ events }: { events: EventListItem[] }) {
  const categories = ['All', ...Array.from(new Set(events.map((e) => e.category).filter(Boolean)))] as string[];
  const states = Array.from(new Set(events.map((e) => e.state).filter(Boolean))).sort() as string[];
  const universities = Array.from(new Set(events.map((e) => e.university).filter(Boolean))).sort() as string[];

  const [activeCategory, setActiveCategory] = useState('All');
  const [activeState, setActiveState] = useState('All');
  const [activeUniversity, setActiveUniversity] = useState('All');
  const [view, setView] = useState<'list' | 'calendar'>('list');

  const filtered = events.filter((e) => {
    if (activeCategory !== 'All' && e.category !== activeCategory) return false;
    if (activeState !== 'All' && e.state !== activeState) return false;
    if (activeUniversity !== 'All' && e.university !== activeUniversity) return false;
    return true;
  });
  const featured = events[0];

  return (
    <>
      {/* Header */}
      <section className="ee-section" style={{ paddingBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="ee-eyebrow">EVENTS</div>
            <h1 className="ee-h2" style={{ marginTop: 14 }}>What's on.</h1>
            <p className="ee-body" style={{ marginTop: 8, maxWidth: 540 }}>
              Hoops, labs, brunches, and retreats. RSVPs are members-only.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/eec-nyc-ivory.png" alt="Everyday Engineer Club, New York City" className="ee-events-seal" />
            <button
              onClick={() => setView(view === 'list' ? 'calendar' : 'list')}
              className={view === 'calendar' ? 'ee-btn ee-btn-dark' : 'ee-btn ee-btn-ghost'}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Icon d={CAL} /> {view === 'list' ? 'Calendar view' : 'List view'}
            </button>
          </div>
        </div>
      </section>

      {events.length === 0 ? (
        <section style={{ padding: '0 var(--ee-gutter) 96px' }}>
          <div style={{ padding: 48, textAlign: 'center', background: 'var(--ee-surface)', borderRadius: 12 }}>
            <h3 style={{ fontSize: 20, fontWeight: 700 }}>No events yet.</h3>
            <p className="ee-body" style={{ marginTop: 8 }}>Check back soon — events are added regularly.</p>
          </div>
        </section>
      ) : view === 'calendar' ? (
        <section style={{ padding: '16px var(--ee-gutter) 96px' }}>
          <EventsCalendar events={events} />
        </section>
      ) : (
        <>
          {/* Filter strip */}
          <section style={{ padding: '16px var(--ee-gutter)', borderTop: '1px solid var(--ee-line)', borderBottom: '1px solid var(--ee-line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, position: 'sticky', top: 80, background: 'var(--ee-bg)', zIndex: 10 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {categories.map((c) => (
                <button key={c} onClick={() => setActiveCategory(c)} className="ee-tag" style={{ background: activeCategory === c ? 'var(--ee-panel)' : 'var(--ee-surface-2)', color: activeCategory === c ? 'var(--ee-ink)' : 'var(--ee-ink-2)', padding: '8px 14px', cursor: 'pointer', border: 'none' }}>
                  {c}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="ee-mono">{filtered.length} events</span>
              <span style={{ width: 1, height: 16, background: 'var(--ee-line)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon d={FILTER} />
                <select
                  value={activeState}
                  onChange={(e) => setActiveState(e.target.value)}
                  className="ee-mono"
                  style={{ border: '1px solid var(--ee-line)', borderRadius: 6, padding: '6px 10px', background: 'var(--ee-bg)', cursor: 'pointer', color: 'var(--ee-ink-2)' }}
                >
                  <option value="All">All states</option>
                  {states.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select
                  value={activeUniversity}
                  onChange={(e) => setActiveUniversity(e.target.value)}
                  className="ee-mono"
                  style={{ border: '1px solid var(--ee-line)', borderRadius: 6, padding: '6px 10px', background: 'var(--ee-bg)', cursor: 'pointer', color: 'var(--ee-ink-2)' }}
                >
                  <option value="All">All universities</option>
                  {universities.map((u) => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Featured event */}
          {activeCategory === 'All' && activeState === 'All' && activeUniversity === 'All' && featured && (
            <section style={{ padding: '40px var(--ee-gutter) 24px' }}>
              <div className="ee-mono" style={{ color: 'var(--ee-accent)', marginBottom: 14 }}>FEATURED · UP NEXT</div>
              <Link href={`/events/${featured.id}`} className="ee-featured-grid ee-card-hover" style={{ background: 'var(--ee-bg)', border: '1px solid var(--ee-line)', borderRadius: 12, overflow: 'hidden' }}>
                <EEPhoto tone="warm" src={featured.coverImage} alt={featured.title} label={featured.coverImage ? '' : (featured.category ?? '').toUpperCase()} style={{ aspectRatio: '5/3', borderRadius: 0 }} />
                <div style={{ padding: 36, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <span className="ee-tag ee-tag-accent">
                      {formatET(featured.eventDate, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).toUpperCase()}
                    </span>
                    <h2 style={{ marginTop: 18, fontSize: 30, fontWeight: 800, letterSpacing: '-0.01em' }}>{featured.title}</h2>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, flexWrap: 'wrap', gap: 12 }}>
                    <span className="ee-small">
                      {featured.going} participant{featured.going === 1 ? '' : 's'}
                      {featured.capacity ? ` · ${Math.max(featured.capacity - featured.going, 0)} spots left` : ''}
                    </span>
                    <RsvpBadge
                      status={featured.rsvpStatus}
                      full={featured.capacity != null && featured.going >= featured.capacity}
                    />
                  </div>
                </div>
              </Link>
            </section>
          )}

          {/* Event list */}
          <section style={{ padding: '16px var(--ee-gutter) 96px' }}>
            <div className="ee-mono" style={{ color: 'var(--ee-accent)', marginBottom: 16 }}>UPCOMING</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map((e, i) => {
                const date = new Date(e.eventDate);
                const full = e.capacity != null && e.going >= e.capacity;
                const almostFull = e.capacity != null && e.going / e.capacity > 0.85 && !full;
                return (
                  <Link
                    key={e.id}
                    href={`/events/${e.id}`}
                    className="ee-card ee-card-hover ee-event-row"
                  >
                    <div className="ee-event-date" style={{ textAlign: 'center', borderRight: '1px solid var(--ee-line)', paddingRight: 14 }}>
                      <div className="ee-mono" style={{ color: 'var(--ee-accent)' }}>{formatET(date, { month: 'short' }).toUpperCase()}</div>
                      <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1 }}>{etDateParts(date).day}</div>
                      <div className="ee-small" style={{ fontSize: 10, marginTop: 4 }}>{formatET(date, { weekday: 'short' }).toUpperCase()}</div>
                    </div>
                    <EEPhoto tone={TONES[i % TONES.length]} src={e.coverImage} alt="" label="" className="ee-event-photo" style={{ aspectRatio: '1/1', borderRadius: 6 }} />
                    <div className="ee-event-info">
                      {e.category && (
                        <div style={{ marginBottom: 6 }}>
                          <span className="ee-tag" style={{ background: 'var(--ee-surface-2)', fontSize: 10 }}>{e.category}</span>
                        </div>
                      )}
                      <div style={{ fontWeight: 700, fontSize: 16 }}>{e.title}</div>
                      <div className="ee-small" style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                        <Icon d={PIN} size={11} /> {e.location ?? 'Location TBA'} · {formatET(date, { hour: 'numeric', minute: '2-digit' })}
                      </div>
                    </div>
                    <div className="ee-event-capacity">
                      {e.capacity != null ? (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6, gap: 8 }}>
                            <span className="ee-mono" style={{ fontSize: 10 }}>{e.going} / {e.capacity}</span>
                            {almostFull && <span className="ee-mono" style={{ color: 'var(--ee-accent)', fontSize: 10 }}>ALMOST FULL</span>}
                            {full && <span className="ee-mono" style={{ color: 'var(--ee-ink-3)', fontSize: 10 }}>FULL</span>}
                          </div>
                          <div style={{ height: 4, background: 'var(--ee-surface-2)', borderRadius: 2, overflow: 'hidden' }}>
                            <div style={{ width: `${Math.min((e.going / e.capacity) * 100, 100)}%`, height: '100%', background: full ? 'var(--ee-ink-3)' : 'var(--ee-accent)' }} />
                          </div>
                        </>
                      ) : (
                        <span className="ee-small">{e.going} going</span>
                      )}
                    </div>
                    <div className="ee-event-action" style={{ textAlign: 'right' }}>
                      <RsvpBadge status={e.rsvpStatus} full={full} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}
    </>
  );
}
