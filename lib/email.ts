import { formatET, formatTimeRange } from './datetime';
import { Resend } from 'resend';

const FROM = 'Everyday Engineer Club <noreply@everydayeng.com>';

import { CONTACT_EMAIL } from './contact';
export { CONTACT_EMAIL };

const usd = (cents: number) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;

function client(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

interface SendArgs {
  to: string;
  subject: string;
  html: string;
}

/**
 * Sends mail if Resend is configured. Notifications are best-effort — a
 * failure here must never break an RSVP, so this reports rather than throws.
 */
export async function sendEmail({ to, subject, html }: SendArgs): Promise<{ ok: boolean; error?: string }> {
  const resend = client();
  if (!resend) {
    console.warn('[email] RESEND_API_KEY not set — skipping send to', to);
    return { ok: false, error: 'Email not configured' };
  }
  if (!to) return { ok: false, error: 'No recipient' };

  try {
    const { error } = await resend.emails.send({ from: FROM, to, subject, html });
    if (error) {
      console.error('[email] send failed:', error);
      return { ok: false, error: String(error) };
    }
    return { ok: true };
  } catch (err) {
    console.error('[email] send threw:', err);
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

/**
 * Sends many separate emails in one request (Resend batch, up to 100). Each
 * recipient gets their own copy — nobody sees anyone else's address.
 */
export async function sendBatch(messages: SendArgs[]): Promise<{ ok: boolean; error?: string }> {
  const resend = client();
  if (!resend) return { ok: false, error: 'Email not configured' };
  try {
    for (let i = 0; i < messages.length; i += 100) {
      const { error } = await resend.batch.send(messages.slice(i, i + 100).map((m) => ({ from: FROM, ...m })));
      if (error) return { ok: false, error: String(error.message ?? error) };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

// ── Shell ──────────────────────────────────────────────────
function shell(bodyHtml: string): string {
  return `
  <div style="background:#F6F5F1;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
    <div style="max-width:540px;margin:0 auto;background:#ffffff;border:1px solid rgba(15,26,46,0.10);border-radius:12px;overflow:hidden;">
      <div style="background:#0F1A2E;padding:22px 28px;">
        <img src="https://everydayeng.com/brand/e-cream.png" width="25" height="30" alt="" style="vertical-align:middle;margin-right:14px;border:0;" />
        <span style="vertical-align:middle;color:#E8B520;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
          Everyday Engineer Club
        </span>
      </div>
      <div style="padding:28px;color:#0F1A2E;font-size:15px;line-height:1.6;">
        ${bodyHtml}
      </div>
      <div style="padding:18px 28px;border-top:1px solid rgba(15,26,46,0.10);color:#5A6378;font-size:12px;line-height:1.5;">
        This is an automated message — replies to this address aren't monitored.
      </div>
    </div>
  </div>`;
}

/** Escape anything interpolated into email HTML — names come from signups. */
function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function heading(text: string): string {
  return `<h1 style="margin:0 0 14px;font-size:22px;font-weight:800;letter-spacing:-0.01em;color:#0F1A2E;">${esc(text)}</h1>`;
}

function detailBlock(rows: [string, string][]): string {
  const items = rows
    .filter(([, v]) => Boolean(v))
    .map(
      ([k, v]) => `
      <tr>
        <td style="padding:6px 0;color:#5A6378;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;width:110px;vertical-align:top;">${esc(k)}</td>
        <td style="padding:6px 0;color:#0F1A2E;font-size:14px;">${esc(v)}</td>
      </tr>`
    )
    .join('');
  return `<table style="width:100%;border-collapse:collapse;margin:18px 0;background:#F1F2F8;border-radius:8px;padding:8px;">
    <tbody style="padding:12px;">${items}</tbody>
  </table>`;
}

export interface EventEmailContext {
  eventTitle: string;
  eventDate: string;             // ISO
  eventEndDate?: string | null;  // ISO
  location: string | null;
  venueAddress?: string | null;
  attendeeNotes?: string | null;
  confirmUrl?: string | null;
  /** False for participant-only events. Defaults to true. */
  allowSpectators?: boolean;
  /** Whether the event has a waiver the participant signed. Defaults to true. */
  hasWaiver?: boolean;
  /** Paid events: the price per participant. */
  priceCents?: number | null;
  /** Paid events: the signed link to the payment page. */
  payUrl?: string | null;
  /** Paid events: what Stripe actually charged. */
  amountPaidCents?: number;
  /** The event's own wording for the "you're confirmed" email, if set. */
  confirmedMessage?: string | null;
  /** The event's own wording for anyone not accepted (waitlisted or declined), if set. */
  waitlistMessage?: string | null;
  memberName: string | null;
}

const firstName = (name: string | null) => (name ? name.trim().split(/\s+/)[0] : '');

const greet = (name: string | null) =>
  `<p style="margin:0 0 14px;">Hey${firstName(name) ? ` ${esc(firstName(name))}` : ''},</p>`;

const dateLine = (ctx: EventEmailContext) =>
  formatET(ctx.eventDate, { weekday: 'long', month: 'long', day: 'numeric' });
const timeLine = (ctx: EventEmailContext) => `${formatTimeRange(ctx.eventDate, ctx.eventEndDate)} ET`;

/**
 * Details for anyone welcome at the venue (confirmed spectators, approved
 * players, waitlisted players invited to spectate). Includes the private
 * street address when one is set, plus a note to keep it private.
 */
function attendeeDetails(ctx: EventEmailContext, { includeEvent = true } = {}): string {
  const rows: [string, string][] = [
    ...(includeEvent ? ([['Event', ctx.eventTitle]] as [string, string][]) : []),
    ['Date', dateLine(ctx)],
    ['Time', timeLine(ctx)],
    ['Location', ctx.venueAddress ?? ctx.location ?? 'TBA'],
  ];
  return `
    ${detailBlock(rows)}
    ${ctx.venueAddress
      ? `<p style="margin:0 0 14px;color:#5A6378;font-size:13px;">Please keep the address to yourself — it's only shared with confirmed attendees.</p>`
      : ''}`;
}

/** Per-event instructions, entered one per line on the event row. */
function notesBlock(notes: string | null | undefined): string {
  const lines = (notes ?? '')
    .split('\n')
    .map((l) => l.replace(/^\s*[•\-*]\s*/, '').trim())
    .filter(Boolean);
  if (lines.length === 0) return '';
  return `
    <p style="margin:18px 0 6px;font-weight:700;">A couple of notes:</p>
    <ul style="margin:0 0 14px;padding-left:20px;">
      ${lines.map((l) => `<li style="margin:0 0 6px;">${esc(l)}</li>`).join('')}
    </ul>`;
}

function confirmButton(url: string, label = "Yes, I'll be there →"): string {
  const href = esc(url);
  return `
    <table role="presentation" cellspacing="0" cellpadding="0" style="margin:20px 0 8px;">
      <tr><td style="background:#0F1A2E;border-radius:6px;">
        <a href="${href}" style="display:inline-block;padding:14px 26px;color:#ffffff;font-weight:700;font-size:15px;text-decoration:none;">${esc(label)}</a>
      </td></tr>
    </table>
    <p style="margin:0 0 14px;color:#5A6378;font-size:12px;">
      Button not working? Paste this into your browser:<br>
      <a href="${href}" style="color:#5A6378;word-break:break-all;">${href}</a>
    </p>`;
}

const hasText = (text: string | null | undefined): text is string => Boolean(text?.trim());

/**
 * Organizer-written copy from the event row. Blank lines separate
 * paragraphs, single line breaks are kept, and web addresses become links.
 * Adds "Hey <name>," first unless the text already opens with a greeting.
 */
function customMessage(text: string, memberName: string | null): string {
  const opensWithGreeting = /^\s*(hey|hi|hello|dear)\b/i.test(text);
  const linkify = (html: string) =>
    html.replace(/\b((?:https?:\/\/|www\.)[^\s<]+[^\s<.,!?)])/g, (url) => {
      const href = url.startsWith('http') ? url : `https://${url}`;
      return `<a href="${href}" style="color:#0F1A2E;">${url}</a>`;
    });
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p style="margin:0 0 14px;">${linkify(esc(p)).replace(/\n/g, '<br>')}</p>`)
    .join('');
  return (opensWithGreeting ? '' : greet(memberName)) + paragraphs;
}

// ── Templates ──────────────────────────────────────────────

export function spectatorConfirmed(ctx: EventEmailContext) {
  return {
    subject: `You're confirmed — ${ctx.eventTitle}`,
    html: shell(`
      ${heading("You're coming through.")}
      ${greet(ctx.memberName)}
      <p style="margin:0 0 14px;">You're confirmed as a <strong>spectator</strong>. No waiver needed — just show up.</p>
      ${attendeeDetails(ctx)}
      <p style="margin:14px 0 0;">See you there.</p>
    `),
  };
}

export function playerRequestReceived(ctx: EventEmailContext) {
  return {
    subject: `Request received — ${ctx.eventTitle}`,
    html: shell(`
      ${heading('Request received.')}
      ${greet(ctx.memberName)}
      <p style="margin:0 0 14px;">
        We've got your request to participate${ctx.hasWaiver === false ? '' : ', and your waiver is on file'}.
        Spots are limited, so an organizer confirms participants before each event —
        <strong>we'll email you either way</strong>.
      </p>
      ${detailBlock([['Event', ctx.eventTitle], ['Date', dateLine(ctx)], ['Time', timeLine(ctx)], ['Where', ctx.location ?? 'TBA']])}
      ${ctx.priceCents
        ? `<p style="margin:14px 0 0;">This is a paid event: if you're accepted, we'll email you a link to pay
             <strong>${usd(ctx.priceCents)}</strong> to lock in your spot. Payments are non-refundable.</p>`
        : ''}
      <p style="margin:14px 0 0;">${
        ctx.allowSpectators === false
          ? "Requesting a spot doesn't guarantee one — we'll let you know either way."
          : "Requesting a spot doesn't guarantee one, but if the event fills up you're still welcome to come through and watch."
      }</p>
    `),
  };
}

export function playerApproved(ctx: EventEmailContext) {
  const name = firstName(ctx.memberName);
  const weekday = formatET(ctx.eventDate, { weekday: 'long' });

  if (hasText(ctx.confirmedMessage)) {
    return {
      subject: `You're in — ${ctx.eventTitle}`,
      html: shell(`
        ${heading("You're in.")}
        ${customMessage(ctx.confirmedMessage, ctx.memberName)}
        ${ctx.venueAddress
          ? `${detailBlock([['Address', ctx.venueAddress.replace(/\s*\n\s*/g, ', ')]])}
             <p style="margin:0 0 14px;color:#5A6378;font-size:13px;">Please keep the address to yourself — it's only shared with confirmed attendees.</p>`
          : ''}
        ${ctx.confirmUrl
          ? `<p style="margin:0 0 4px;">If you're able to attend, tap the button below to confirm your spot.</p>
             ${confirmButton(ctx.confirmUrl)}`
          : ''}
      `),
    };
  }

  return {
    subject: `Confirm your spot — ${ctx.eventTitle}`,
    html: shell(`
      ${heading("You're in.")}
      <p style="margin:0 0 14px;">
        Hey${name ? ` ${esc(name)}` : ' there'}! This is your confirmation for the
        <strong>${esc(ctx.eventTitle)}</strong>.
      </p>
      ${attendeeDetails(ctx, { includeEvent: false })}
      <p style="margin:0 0 4px;">
        If you're able to attend, tap the button below to confirm your spot.
        <strong>Your spot is confirmed once you do.</strong>
      </p>
      ${ctx.confirmUrl ? confirmButton(ctx.confirmUrl) : ''}
      ${notesBlock(ctx.attendeeNotes)}
      <p style="margin:18px 0 0;">Looking forward to seeing you on ${esc(weekday)}! ⚙️</p>
    `),
  };
}

const contactLine = () =>
  `<p style="margin:14px 0 0;color:#5A6378;font-size:13px;">
     Payments are non-refundable. Can't make it? Email
     <a href="mailto:${CONTACT_EMAIL}" style="color:#5A6378;">${CONTACT_EMAIL}</a>.
   </p>`;

/** Paid events: sent on approval instead of playerApproved. */
export function paymentRequested(ctx: EventEmailContext) {
  const name = firstName(ctx.memberName);
  const price = usd(ctx.priceCents ?? 0);
  return {
    subject: `You're accepted — complete your payment for ${ctx.eventTitle}`,
    html: shell(`
      ${heading("You're accepted.")}
      <p style="margin:0 0 14px;">
        Hey${name ? ` ${esc(name)}` : ' there'}! Good news — you've been accepted to
        <strong>${esc(ctx.eventTitle)}</strong>. To lock in your spot, complete your
        <strong>${price}</strong> payment below.
      </p>
      ${detailBlock([['Date', dateLine(ctx)], ['Time', timeLine(ctx)], ['Where', ctx.location ?? 'TBA']])}
      ${ctx.payUrl ? confirmButton(ctx.payUrl, `Pay ${price} →`) : ''}
      ${notesBlock(ctx.attendeeNotes)}
      <p style="margin:14px 0 0;">Once you've paid, we'll send your confirmation with the full address.</p>
      ${contactLine()}
    `),
  };
}

/** Paid events: sent once Stripe confirms the payment. */
export function paymentConfirmed(ctx: EventEmailContext) {
  const name = firstName(ctx.memberName);
  const weekday = formatET(ctx.eventDate, { weekday: 'long' });

  if (hasText(ctx.confirmedMessage)) {
    return {
      subject: `You're in — ${ctx.eventTitle}`,
      html: shell(`
        ${heading('Your spot is confirmed.')}
        ${customMessage(ctx.confirmedMessage, ctx.memberName)}
        ${detailBlock([
          ['Date', dateLine(ctx)],
          ['Time', timeLine(ctx)],
          ['Location', [ctx.location, ctx.venueAddress].filter(Boolean).join(' · ') || 'TBA'],
          ...(ctx.amountPaidCents ? ([['Paid', usd(ctx.amountPaidCents)]] as [string, string][]) : []),
        ])}
        ${ctx.venueAddress
          ? `<p style="margin:0 0 14px;color:#5A6378;font-size:13px;">Please keep the address to yourself — it's only shared with confirmed attendees.</p>`
          : ''}
        ${contactLine()}
      `),
    };
  }

  return {
    subject: `You're in — ${ctx.eventTitle}`,
    html: shell(`
      ${heading("You're in. ✓")}
      <p style="margin:0 0 14px;">
        Hey${name ? ` ${esc(name)}` : ' there'}! ${
          ctx.amountPaidCents
            ? `Your ${usd(ctx.amountPaidCents)} payment is received and your spot at`
            : 'Your spot at'
        } <strong>${esc(ctx.eventTitle)}</strong> is confirmed.
      </p>
      ${attendeeDetails(ctx, { includeEvent: false })}
      ${notesBlock(ctx.attendeeNotes)}
      <p style="margin:18px 0 0;">See you on ${esc(weekday)}! ⚙️</p>
      ${contactLine()}
    `),
  };
}

export function playerWaitlisted(ctx: EventEmailContext) {
  const spectatorsWelcome = ctx.allowSpectators !== false;

  if (hasText(ctx.waitlistMessage)) {
    return {
      subject: `About your request — ${ctx.eventTitle}`,
      html: shell(`
        ${heading('Thank you for your interest.')}
        ${customMessage(ctx.waitlistMessage, ctx.memberName)}
      `),
    };
  }

  return {
    subject: `You're on the waitlist — ${ctx.eventTitle}`,
    html: shell(`
      ${heading("You're on the waitlist.")}
      <p style="margin:0 0 14px;">
        Thank you for signing up for our upcoming <strong>${esc(ctx.eventTitle)}</strong>.
      </p>
      <p style="margin:0 0 14px;">
        The event is currently full, so anyone who has not received participant confirmation has
        been added to the waitlist. If a spot becomes available, we'll contact you directly.
      </p>
      ${spectatorsWelcome
        ? `<p style="margin:0 0 14px;">
             You're still welcome to come by, support the community, and watch as a spectator. If a
             spot opens during the event, we may also be able to add you.
           </p>
           ${attendeeDetails(ctx)}`
        : // Participant-only: they aren't coming, so no private street address.
          detailBlock([['Event', ctx.eventTitle], ['Date', dateLine(ctx)], ['Time', timeLine(ctx)]])}
      <p style="margin:14px 0 0;">Thank you for your interest and understanding. ${
        spectatorsWelcome ? 'We hope to see you there!' : 'We hope to see you at a future event!'
      }</p>
    `),
  };
}

export function playerDeclined(ctx: EventEmailContext) {
  if (hasText(ctx.waitlistMessage)) return playerWaitlisted(ctx);
  return {
    subject: `About your request — ${ctx.eventTitle}`,
    html: shell(`
      ${heading('About your request.')}
      ${greet(ctx.memberName)}
      <p style="margin:0 0 14px;">
        We weren't able to confirm your spot for this one. If you think that's a mistake, or you'd
        like to join a future run, just reach out to an organizer.
      </p>
      ${detailBlock([['Event', ctx.eventTitle], ['Date', dateLine(ctx)]])}
    `),
  };
}

// ── Shop ───────────────────────────────────────────────────

interface OrderEmailContext {
  order: {
    id: string;
    fulfillment: 'ship' | 'pickup';
    customer_name: string | null;
    email: string | null;
    phone: string | null;
    shipping_address: {
      line1?: string | null; line2?: string | null; city?: string | null;
      state?: string | null; postal_code?: string | null; country?: string | null;
    } | null;
    subtotal_cents: number;
    discount_code?: string | null;
    discount_cents?: number | null;
    shipping_cents: number | null;
    tax_cents: number | null;
    total_cents: number | null;
  };
  items: { name: string; detail: string | null; unit_cents: number; quantity: number }[];
}

const orderNumber = (id: string) => id.slice(0, 8).toUpperCase();

function addressLines(a: OrderEmailContext['order']['shipping_address']): string[] {
  if (!a) return [];
  return [a.line1, a.line2, [a.city, a.state].filter(Boolean).join(', ') + (a.postal_code ? ` ${a.postal_code}` : '')]
    .map((l) => (l ?? '').trim())
    .filter(Boolean);
}

function orderTable({ order, items }: OrderEmailContext): string {
  const row = (label: string, value: string, strong = false) => `
    <tr>
      <td style="padding:6px 0;color:${strong ? '#0F1A2E' : '#5A6378'};font-size:14px;${strong ? 'font-weight:700;' : ''}">${label}</td>
      <td style="padding:6px 0;text-align:right;color:#0F1A2E;font-size:14px;${strong ? 'font-weight:700;' : ''}">${value}</td>
    </tr>`;
  const lines = items
    .map((i) =>
      row(
        `${esc(i.name)}${i.detail ? ` <span style="color:#5A6378;">(${esc(i.detail)})</span>` : ''} × ${i.quantity}`,
        usd(i.unit_cents * i.quantity)
      )
    )
    .join('');
  return `
    <table style="width:100%;border-collapse:collapse;margin:18px 0;">
      <tbody>
        ${lines}
        <tr><td colspan="2" style="border-top:1px solid rgba(15,26,46,0.10);padding-top:4px;"></td></tr>
        ${row('Subtotal', usd(order.subtotal_cents))}
        ${order.discount_cents ? row(`Discount (${esc(order.discount_code ?? '')})`, `−${usd(order.discount_cents)}`) : ''}
        ${row(order.fulfillment === 'pickup' ? 'Pickup' : 'Shipping', order.shipping_cents ? usd(order.shipping_cents) : 'Free')}
        ${order.tax_cents ? row('Tax', usd(order.tax_cents)) : ''}
        ${row('Total', usd(order.total_cents ?? order.subtotal_cents), true)}
      </tbody>
    </table>`;
}

/** To the buyer, once payment is confirmed. */
export function orderConfirmed(ctx: OrderEmailContext) {
  const { order } = ctx;
  const name = firstName(order.customer_name);
  const where = addressLines(order.shipping_address);
  return {
    subject: `Order confirmed — #${orderNumber(order.id)}`,
    html: shell(`
      ${heading('Thanks for your order.')}
      <p style="margin:0 0 14px;">
        Hey${name ? ` ${esc(name)}` : ' there'}! Your order <strong>#${orderNumber(order.id)}</strong> is confirmed.
      </p>
      ${orderTable(ctx)}
      ${order.fulfillment === 'pickup'
        ? `<p style="margin:0 0 14px;"><strong>Pickup:</strong> you chose to pick this up at an upcoming EEC event.
             We'll email you with the event and details.</p>`
        : `<p style="margin:0 0 6px;"><strong>Shipping to:</strong></p>
           <p style="margin:0 0 14px;">${[order.customer_name, ...where].filter(Boolean).map((l) => esc(l!)).join('<br>')}</p>
           <p style="margin:0 0 14px;">We'll let you know when it ships.</p>`}
      <p style="margin:14px 0 0;color:#5A6378;font-size:13px;">
        Questions about your order? Email
        <a href="mailto:${CONTACT_EMAIL}" style="color:#5A6378;">${CONTACT_EMAIL}</a> with your order number.
      </p>
    `),
  };
}

/** To the club, so the order gets packed. */
export function newOrderAlert(ctx: OrderEmailContext) {
  const { order, items } = ctx;
  const where = addressLines(order.shipping_address);
  return {
    subject: `New order #${orderNumber(order.id)} — ${order.fulfillment === 'pickup' ? 'PICKUP' : 'SHIP'} — ${usd(order.total_cents ?? order.subtotal_cents)}`,
    html: shell(`
      ${heading(order.fulfillment === 'pickup' ? 'New order — pickup at an event' : 'New order — ship it')}
      <p style="margin:0 0 6px;font-weight:700;">Pack:</p>
      <ul style="margin:0 0 14px;padding-left:20px;">
        ${items.map((i) => `<li style="margin:0 0 4px;">${i.quantity} × ${esc(i.name)}${i.detail ? ` — ${esc(i.detail)}` : ''}</li>`).join('')}
      </ul>
      ${detailBlock([
        ['Order', `#${orderNumber(order.id)}`],
        ['Customer', order.customer_name ?? ''],
        ['Email', order.email ?? ''],
        ['Phone', order.phone ?? ''],
        ...(order.discount_cents ? [['Code', `${order.discount_code} (−${usd(order.discount_cents)})`] as [string, string]] : []),
        ['Total', usd(order.total_cents ?? order.subtotal_cents)],
      ])}
      ${order.fulfillment === 'ship'
        ? `<p style="margin:0 0 6px;font-weight:700;">Ship to:</p>
           <p style="margin:0 0 14px;">${[order.customer_name, ...where].filter(Boolean).map((l) => esc(l!)).join('<br>')}</p>`
        : `<p style="margin:0 0 14px;">They'll pick this up at an upcoming event — email them which one.</p>`}
      <p style="margin:0;color:#5A6378;font-size:13px;">
        When it's done, set this order's <strong>status</strong> to
        <strong>${order.fulfillment === 'pickup' ? 'picked_up' : 'shipped'}</strong> in Supabase → orders.
      </p>
    `),
  };
}

/** To everyone waiting on a sold-out size, when it comes back. */
export function backInStock(ctx: { productName: string; size: string; url: string }) {
  const what = `${ctx.productName}${ctx.size && ctx.size !== 'One size' ? ` (${ctx.size})` : ''}`;
  return {
    subject: `Back in stock — ${what}`,
    html: shell(`
      ${heading("It's back.")}
      <p style="margin:0 0 14px;">
        The <strong>${esc(what)}</strong> you asked about is back in stock. Quantities are limited, so grab yours soon.
      </p>
      ${confirmButton(ctx.url, 'Shop now →')}
      <p style="margin:14px 0 0;color:#5A6378;font-size:13px;">
        You're getting this once because you asked to be notified. We won't email you about it again.
      </p>
    `),
  };
}
