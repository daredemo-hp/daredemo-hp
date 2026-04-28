// Cloudflare Pages Functions: POST /api/contact
// 必要な環境変数 (Cloudflare Pages の Settings → Environment variables で設定):
//   RESEND_API_KEY     ... Resend (https://resend.com) で発行した API キー
//   CONTACT_FROM_EMAIL ... 送信元メール (検証済みドメインのアドレス、または onboarding@resend.dev)
//   CONTACT_TO_EMAIL   ... 受信先メール (運営者のメールアドレス)

interface Env {
  RESEND_API_KEY: string;
  CONTACT_FROM_EMAIL: string;
  CONTACT_TO_EMAIL: string;
}

interface Payload {
  name?: string;
  company?: string;
  email?: string;
  tel?: string;
  message?: string;
  consent?: boolean;
  website?: string; // honeypot
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!)
  );

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: Payload;
  try {
    body = (await request.json()) as Payload;
  } catch {
    return json({ ok: false, error: 'リクエスト形式が不正です' }, 400);
  }

  // ハニーポット: bot は website に値を入れる
  if (body.website && body.website.length > 0) {
    return json({ ok: true });
  }

  const name = (body.name || '').trim();
  const email = (body.email || '').trim();
  const message = (body.message || '').trim();
  const company = (body.company || '').trim();
  const tel = (body.tel || '').trim();

  if (!name || !email || !message) {
    return json({ ok: false, error: '必須項目が未入力です' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: 'メールアドレスの形式が不正です' }, 400);
  }
  if (!body.consent) {
    return json({ ok: false, error: 'プライバシーポリシーへの同意が必要です' }, 400);
  }
  if (message.length > 5000) {
    return json({ ok: false, error: 'お問い合わせ内容が長すぎます' }, 400);
  }

  // 環境変数チェック
  if (!env.RESEND_API_KEY || !env.CONTACT_FROM_EMAIL || !env.CONTACT_TO_EMAIL) {
    console.error('Missing environment variables');
    return json({ ok: false, error: 'サーバー設定エラー' }, 500);
  }

  const subject = `【お問い合わせ】${name} 様より`;
  const text = [
    '■ お名前',
    name,
    '',
    '■ 会社名・屋号',
    company || '(未記入)',
    '',
    '■ メールアドレス',
    email,
    '',
    '■ 電話番号',
    tel || '(未記入)',
    '',
    '■ お問い合わせ内容',
    message
  ].join('\n');

  const html = `
    <h2>お問い合わせがありました</h2>
    <table style="border-collapse:collapse;font-family:sans-serif">
      <tr><th align="left" style="padding:6px 12px;background:#f5ebe0">お名前</th><td style="padding:6px 12px">${escapeHtml(name)}</td></tr>
      <tr><th align="left" style="padding:6px 12px;background:#f5ebe0">会社名</th><td style="padding:6px 12px">${escapeHtml(company || '(未記入)')}</td></tr>
      <tr><th align="left" style="padding:6px 12px;background:#f5ebe0">メール</th><td style="padding:6px 12px">${escapeHtml(email)}</td></tr>
      <tr><th align="left" style="padding:6px 12px;background:#f5ebe0">電話番号</th><td style="padding:6px 12px">${escapeHtml(tel || '(未記入)')}</td></tr>
    </table>
    <h3>お問い合わせ内容</h3>
    <pre style="white-space:pre-wrap;font-family:sans-serif;background:#fdf8f3;padding:12px;border-radius:8px">${escapeHtml(message)}</pre>
  `;

  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject,
        text,
        html
      })
    });

    if (!resp.ok) {
      const errText = await resp.text();
      console.error('Resend error:', resp.status, errText);
      return json({ ok: false, error: 'メール送信に失敗しました' }, 502);
    }

    return json({ ok: true });
  } catch (e) {
    console.error('Fetch error:', e);
    return json({ ok: false, error: 'メール送信に失敗しました' }, 502);
  }
};

// GET 等のメソッドは 405 を返す
export const onRequest: PagesFunction<Env> = async ({ request }) => {
  if (request.method === 'POST') {
    // onRequestPost が処理する (ここには到達しない想定)
    return json({ ok: false, error: 'method routing error' }, 500);
  }
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
};
