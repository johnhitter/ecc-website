import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const alt = 'ECC — বাংলা ও English engineering workflows for Claude Code'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

const [regularFont, boldFont] = await Promise.all([
  readFile(join(process.cwd(), 'app/fonts/NotoSansBengali-Regular.woff')),
  readFile(join(process.cwd(), 'app/fonts/NotoSansBengali-Bold.woff')),
])

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#f3f0e8',
          color: '#1c211f',
          fontFamily: 'Noto Sans Bengali',
          padding: '48px 58px 38px 66px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 12,
            height: '100%',
            backgroundColor: '#e07856',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', minHeight: 48 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              backgroundColor: '#1c211f',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            <div style={{ width: 5, height: 15, borderRadius: 4, backgroundColor: '#e07856' }} />
            <div style={{ width: 5, height: 24, borderRadius: 4, backgroundColor: '#c7df72' }} />
            <div style={{ width: 5, height: 19, borderRadius: 4, backgroundColor: '#f5eee1' }} />
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginLeft: 12,
              fontSize: 16,
              fontWeight: 700,
              lineHeight: 1.05,
            }}
          >
            everything
            <br />
            claude code
          </div>
          <div
            style={{
              marginLeft: 'auto',
              color: '#62665e',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: 1.5,
            }}
          >
            OPEN SOURCE TOOLKIT
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 32,
          }}
        >
          <div style={{ width: 685, display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: 13, color: '#a8462c', fontSize: 16, fontWeight: 700 }}>
              বাংলা · ENGLISH · CLAUDE CODE
            </div>
            <div style={{ fontSize: 45, fontWeight: 700, lineHeight: 1.25 }}>
              কোড লেখে এজেন্ট।
            </div>
            <div style={{ color: '#a8462c', fontSize: 45, fontWeight: 700, lineHeight: 1.25 }}>
              সিস্টেমটা ECC।
            </div>
            <div style={{ marginTop: 15, fontSize: 34, fontWeight: 700, lineHeight: 1.25 }}>
              Agents write code.
            </div>
            <div style={{ color: '#a8462c', fontSize: 34, fontWeight: 700, lineHeight: 1.25 }}>
              ECC runs the system.
            </div>
            <div style={{ marginTop: 16, color: '#62665e', fontSize: 17 }}>
              Plan · Test · Review · Ship
            </div>
          </div>

          <div
            style={{
              width: 330,
              height: 310,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              padding: '23px 21px',
              border: '1px solid #4b534c',
              borderRadius: 8,
              color: '#f0f1e9',
              backgroundColor: '#202521',
            }}
          >
            <div
              style={{
                paddingBottom: 14,
                borderBottom: '1px solid #3a423b',
                color: '#b2b7ae',
                fontSize: 13,
              }}
            >
              ecc / engineering-loop
            </div>
            {[
              ['01', 'পরিকল্পনা', 'PLAN'],
              ['02', 'টেস্ট', 'TEST'],
              ['03', 'রিভিউ', 'REVIEW'],
              ['04', 'যাচাই', 'VERIFY'],
            ].map(([number, bengali, english]) => (
              <div
                key={number}
                style={{
                  height: 47,
                  display: 'flex',
                  alignItems: 'center',
                  borderBottom: '1px solid #3a423b',
                  fontSize: 16,
                }}
              >
                <span style={{ width: 42, color: '#c7df72', fontSize: 12 }}>{number}</span>
                <span>{bengali}</span>
                <span style={{ marginLeft: 'auto', color: '#92998e', fontSize: 10 }}>{english}</span>
              </div>
            ))}
            <div style={{ marginTop: 14, color: '#c7df72', fontSize: 13 }}>
              72 agents · 329 skills · 99 commands
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            paddingTop: 15,
            borderTop: '1px solid #d7d4ca',
            color: '#62665e',
            fontSize: 13,
          }}
        >
          <span>পরিকল্পনা · টেস্ট · রিভিউ · শিপ</span>
          <span>ECC · ecc.tools</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: 'Noto Sans Bengali',
          data: regularFont,
          weight: 400,
          style: 'normal',
        },
        {
          name: 'Noto Sans Bengali',
          data: boldFont,
          weight: 700,
          style: 'normal',
        },
      ],
    },
  )
}
