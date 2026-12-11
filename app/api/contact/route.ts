import { NextResponse } from 'next/server';

const ipRequestHistory = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 4;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = ipRequestHistory.get(ip) || [];
  const validTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  validTimestamps.push(now);
  ipRequestHistory.set(ip, validTimestamps);
  return false;
}

export async function POST(req: Request) {
  try {
    const origin = req.headers.get('origin');
    const host = req.headers.get('host');

    if (origin && host && !origin.includes(host) && !origin.includes('localhost')) {
      return NextResponse.json(
        { error: 'Access denied: cross-origin requests are blocked.' },
        { status: 403 }
      );
    }

    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      'unknown-ip';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Wait 1 minute before sending another message.' },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const { name, email, message, trap_website } = body;

    if (trap_website) {
      return NextResponse.json({ success: true, note: 'Filtered' });
    }

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    }
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return NextResponse.json({ error: 'Message must be at least 5 characters long.' }, { status: 400 });
    }

    const cleanName = name.slice(0, 80).replace(/[<>]/g, '').trim();
    const cleanEmail = email.slice(0, 100).trim();
    const cleanMessage = message.slice(0, 2000).replace(/[<>]/g, '').trim();

    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (webhookUrl) {
      const country = req.headers.get('x-vercel-ip-country') || 'ID';
      const city = req.headers.get('x-vercel-ip-city') || 'Indonesia';
      const userAgent = req.headers.get('user-agent') || 'Browser Client';

      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'PeterMandi Kernel Webhook',
          avatar_url: 'https://cdn-icons-png.flaticon.com/512/2092/2092663.png',
          embeds: [
            {
              title: 'New Message from PeterMandi Portfolio',
              color: 1098497,
              fields: [
                { name: 'Sender Name', value: cleanName, inline: true },
                { name: 'Email', value: cleanEmail, inline: true },
                { name: 'Message', value: cleanMessage, inline: false },
                { name: 'IP Location', value: `${city}, ${country} (\`${ip}\`)`, inline: true },
                { name: 'Client Agent', value: `\`${userAgent.substring(0, 80)}...\``, inline: false },
              ],
              footer: { text: 'Protected by origin verification and rate limiting' },
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      }).catch((err) => {
        console.warn('Webhook delivery notice:', err);
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Your message has been delivered to Dalu Raziq (PeterMandi).'
    });
  } catch {
    return NextResponse.json(
      { error: 'An internal server error occurred.' },
      { status: 500 }
    );
  }
}
