import { ImageResponse } from 'next/og';
export const alt =
  'Sure Imports Group Buy — buy together, with shipping and clearing to Lagos included';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: '64px 76px',
          background: '#eeedf6',
          color: '#18243b',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            fontSize: 26,
            color: '#48439b',
            fontWeight: 600,
          }}
        >
          SURE IMPORTS · GROUP BUY
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 78,
            fontWeight: 700,
            letterSpacing: '-4px',
            lineHeight: 1.08,
            marginTop: 44,
            maxWidth: 950,
          }}
        >
          Stock up.
          <br />
          Buy together.
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 27,
            lineHeight: 1.5,
            color: '#526078',
            marginTop: 28,
            maxWidth: 920,
          }}
        >
          For resellers. Minimum 50 units each.
          <br />
          Shipping and clearing to our Lagos office included.
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 30 }}>
          {['Suggest', 'Join', 'Collect'].map((label, i) => (
            <div
              key={label}
              style={{
                display: 'flex',
                padding: '12px 23px',
                background: ['#dbeafe', '#fef3c7', '#dcfce7'][i],
                borderRadius: 40,
                fontSize: 22,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
