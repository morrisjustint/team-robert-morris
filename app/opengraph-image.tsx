import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Team Robert Morris | Middle Tennessee Real Estate';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0F1C2E',
          color: '#F8F7F4',
          padding: '72px',
        }}
      >
        <div
          style={{
            display: 'flex',
            color: '#C5A46E',
            fontSize: 28,
            letterSpacing: 4,
            textTransform: 'uppercase',
          }}
        >
          Middle Tennessee Real Estate
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
              marginBottom: 20,
            }}
          >
            Team Robert Morris
          </div>
          <div style={{ fontSize: 32, color: '#E5E2D9', maxWidth: 900 }}>
            Helping families buy and sell with confidence across Middle
            Tennessee.
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            color: '#C5A46E',
            fontSize: 26,
          }}
        >
          <div>Brokered by Onward Real Estate</div>
          <div>teamrobertmorris.com</div>
        </div>
      </div>
    ),
    size
  );
}
