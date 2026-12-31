import { currentUser } from '@clerk/nextjs/server';
import EEMemberNav from '../components/EEMemberNav';
import EENav from '../components/EENav';
import EEFooter from '../components/EEFooter';
import { getPublishedEvents, getMemberRsvpMap } from '@/lib/events';
import { getOrCreateMember } from '@/lib/members';
import EventsListClient, { type EventListItem } from './EventsListClient';

export default async function EventsPage() {
  const clerkUser = await currentUser();
  const member = clerkUser && await getOrCreateMember({
    id: clerkUser.id,
    email: clerkUser.emailAddresses[0]?.emailAddress ?? '',
    fullName: clerkUser.fullName,
    avatarUrl: clerkUser.imageUrl,
  });

  const [events, rsvpMap] = await Promise.all([
    getPublishedEvents(),
    member ? getMemberRsvpMap(member.id) : ({} as Record<string, string>),
  ]);

  const items: EventListItem[] = events.map((e) => ({
    id: e.id,
    title: e.title,
    category: e.category,
    location: e.location,
    eventDate: e.event_date,
    coverImage: e.cover_image,
    capacity: e.capacity,
    going: e.rsvp_count ?? 0,
    rsvpStatus: rsvpMap[e.id] ?? null,
    state: e.state,
    university: e.university,
  }));

  return (
    <div style={{ background: 'var(--ee-bg)', minHeight: '100vh' }}>
      {clerkUser ? <EEMemberNav /> : <EENav />}
      <EventsListClient events={items} />
      <EEFooter />
    </div>
  );
}
