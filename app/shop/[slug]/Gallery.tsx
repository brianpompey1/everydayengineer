'use client';

import { useState } from 'react';
import EEPhoto from '../../components/EEPhoto';

/** The main photo, with thumbnails that swap it. */
export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const main = images[active];

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ overflow: 'hidden', borderRadius: 8 }}>
        <EEPhoto tone="paper" src={main} alt={name} label={main ? '' : name.toUpperCase()} style={{ aspectRatio: '4/5' }} />
      </div>
      {images.length > 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1} of ${images.length}`}
              aria-pressed={i === active}
              style={{
                padding: 0, background: 'none', cursor: 'pointer', overflow: 'hidden', borderRadius: 6,
                border: i === active ? '2px solid var(--ee-navy-900)' : '2px solid transparent',
              }}
            >
              <EEPhoto tone="paper" src={src} alt="" style={{ aspectRatio: '4/5' }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
