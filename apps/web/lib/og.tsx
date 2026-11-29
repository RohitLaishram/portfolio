import { ImageResponse } from 'next/og';

export const ogSize = { width: 1200, height: 630 };

/** Shared OG card: dark background, mono path, title, lime underline. */
export function ogImage({
  path,
  title,
  subtitle,
}: {
  path: string;
  title: string;
  subtitle: string;
}) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#0b0c0d',
        color: '#e7e9ea',
        border: '1px solid #24282b',
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 28, color: '#a0a6ab' }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: '#b5f23d' }} />
          <div style={{ width: 12, height: 12, borderRadius: 6, background: '#33393d' }} />
          <div style={{ width: 12, height: 12, borderRadius: 6, background: '#33393d' }} />
        </div>
        {path}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div
          style={{
            fontSize: 68,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: -2,
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        <div style={{ width: 120, height: 4, background: '#b5f23d' }} />
        <div style={{ fontSize: 30, color: '#a0a6ab', maxWidth: 1000 }}>{subtitle}</div>
      </div>
    </div>,
    ogSize,
  );
}
