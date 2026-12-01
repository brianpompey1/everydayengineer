/**
 * Product descriptions are plain text, edited in Supabase: normal lines are
 * the description, and lines starting with "- " become the Details list.
 */
export default function Description({ text }: { text: string }) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const isDetail = (l: string) => /^[-•*]\s+/.test(l);
  const details = lines.filter(isDetail).map((l) => l.replace(/^[-•*]\s+/, ''));

  return (
    <>
      {lines.filter((l) => !isDetail(l)).map((l) => (
        <p key={l} className="ee-body" style={{ marginTop: 16, fontSize: 15 }}>{l}</p>
      ))}
      {details.length > 0 && (
        <div style={{ marginTop: 22 }}>
          <div className="ee-label" style={{ marginBottom: 8 }}>Details</div>
          <ul style={{ margin: 0, paddingLeft: 18, listStyle: 'disc', fontSize: 14, lineHeight: 1.75, color: 'var(--ee-ink-2)' }}>
            {details.map((d) => <li key={d}>{d}</li>)}
          </ul>
        </div>
      )}
    </>
  );
}
