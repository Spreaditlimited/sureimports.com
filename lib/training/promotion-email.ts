import { escapeHtml, sessionLabel } from './policy';
export function trainingPromotionEmail({
  startsAt,
  unsubscribeUrl,
  firstName = '',
}: {
  startsAt: Date;
  unsubscribeUrl: string;
  firstName?: string;
}) {
  if (
    unsubscribeUrl !== '{{ unsubscribe }}' &&
    !/^https:\/\//.test(unsubscribeUrl)
  )
    throw Error('A marketing unsubscribe link is required.');
  const date = escapeHtml(sessionLabel(startsAt));
  const url = (placement: string) =>
    escapeHtml(
      `https://www.sureimports.com/register?utm_source=brevo&utm_medium=email&utm_campaign=active_accounts_training&utm_content=${placement}`,
    );
  const subject = 'Free China import training: join us this Saturday at 7pm';
  const preheader =
    'Learn product checks, landed costs and air or sea shipping. Live questions with Tochukwu Nkwocha.';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title><style>body{margin:0;padding:0}table{border-collapse:collapse}img{border:0;display:block}a{color:#4c419c}@media(max-width:620px){.outer{padding:20px 12px!important}.pad{padding:28px 24px!important}.headline{font-size:36px!important}.stack{display:block!important;width:100%!important}.host-copy{padding:16px 0 0!important}.button{display:block!important;text-align:center!important}.schedule{font-size:17px!important}}</style></head><body style="background:#f4f2ed;color:#202333;font-family:Arial,Helvetica,sans-serif"><div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${preheader}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f4f2ed"><tr><td class="outer" align="center" style="padding:36px 16px"><!--[if mso]><table role="presentation" width="600"><tr><td><![endif]--><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px"><tr><td style="padding:0 4px 24px"><a href="https://www.sureimports.com"><img src="https://www.sureimports.com/email/sureimports-logo-light.png" width="190" alt="Sure Imports" style="width:190px;max-width:100%;height:auto"></a></td></tr>
<tr><td class="pad" bgcolor="#252236" style="padding:38px 36px;border-radius:20px 20px 0 0"><p style="margin:0 0 22px;color:#f6d76a;font-size:11px;letter-spacing:1.8px;font-weight:bold">FREE LIVE CHINA IMPORT TRAINING</p><h1 class="headline" style="margin:0;color:#fffaf2;font-size:43px;line-height:1.12;letter-spacing:-1.3px;font-weight:700">Found it in China?<br>Know what<br>happens next.</h1><p style="margin:22px 0 0;color:#d7d1e3;font-size:16px;line-height:1.8">A product on 1688. A supplier on Alibaba. Learn how to turn that find into an order you understand—and get it to Nigeria.</p><p style="margin:22px 0 0;font-size:12px;line-height:1.8;color:#f6d76a">1688 &nbsp;·&nbsp; Alibaba &nbsp;·&nbsp; Taobao &nbsp;·&nbsp; Pinduoduo</p></td></tr>
<tr><td class="pad" bgcolor="#eee9fb" style="padding:22px 36px"><p class="schedule" style="margin:0;color:#302644;font-size:19px;font-weight:bold;line-height:1.5">${date}</p><p style="margin:6px 0 0;color:#574e69;font-size:14px;line-height:1.7">7pm–8pm WAT (Nigeria time) &nbsp;·&nbsp; Live on Zoom</p></td></tr>
<tr><td class="pad" bgcolor="#ffffff" style="padding:32px 36px"><p style="margin:0 0 16px;font-size:16px;line-height:1.8">${firstName ? `Hello ${escapeHtml(firstName)},` : 'Hello,'}</p><p style="margin:0 0 24px;font-size:16px;line-height:1.8;color:#55596b">You already have a Sure Imports account. Now let’s help you plan your next import with more confidence. Join me for a practical live class, with time to ask the questions holding you back.</p><a class="button" href="${url('first_cta')}" style="display:inline-block;background:#4c419c;color:#ffffff;padding:17px 24px;border-radius:8px;text-decoration:none;font-size:15px;font-weight:bold">Reserve my free place &rarr;</a><p style="margin:12px 0 0;font-size:12px;color:#737689;line-height:1.7">One session. No class fee. No obligation to place an order.</p>
<h2 style="margin:34px 0 22px;font-size:24px;line-height:1.3;letter-spacing:-.5px">Three things you’ll leave clearer about.</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${[
    [
      '#f6d76a',
      '01',
      'What to check before buying',
      'Product options, quantities and supplier details: know what needs to be clear before an order is placed.',
    ],
    [
      '#d9d0f6',
      '02',
      'What the order will really cost',
      'See how to estimate landed cost with Buy from Chinese Websites, including purchasing fees, packed weight and CBM.',
    ],
    [
      '#f6d5d9',
      '03',
      'How your goods reach Nigeria',
      'Understand our China warehouse, free standard consolidation, and the choice between air and sea shipping.',
    ],
  ]
    .map(
      ([colour, n, title, text]) =>
        `<tr><td valign="top" width="44" style="padding:0 14px 24px 0"><div style="background:${colour};color:#302644;text-align:center;padding:10px 0;border-radius:10px;font-size:12px;font-weight:bold">${n}</div></td><td valign="top" style="padding:0 0 24px"><h3 style="margin:0 0 7px;font-size:16px;line-height:1.4">${title}</h3><p style="margin:0;color:#616577;font-size:14px;line-height:1.8">${text}</p></td></tr>`,
    )
    .join('')}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #ebe8f0"><tr><td class="stack" width="78" valign="top" style="padding-top:24px"><img src="https://www.sureimports.com/home/team/tm-tochukwu.jpeg" width="72" height="80" alt="Tochukwu Nkwocha" style="width:72px;height:80px;object-fit:cover;object-position:top;border-radius:10px"></td><td class="stack host-copy" valign="top" style="padding:24px 0 0 18px"><p style="margin:0 0 6px;color:#4c419c;font-size:10px;letter-spacing:1px;font-weight:bold">YOUR HOST</p><p style="margin:0 0 7px;font-size:17px;font-weight:bold">Tochukwu Nkwocha</p><p style="margin:0;color:#616577;font-size:13px;line-height:1.8">Founder, Sure Imports. Our team has helped businesses and individuals buy and ship from China since 2018.</p></td></tr></table>
</td></tr><tr><td class="pad" bgcolor="#faf8f1" style="padding:28px 36px;border-radius:0 0 20px 20px"><h2 style="margin:0 0 10px;font-size:22px;line-height:1.4;letter-spacing:-.4px">Bring a product. Bring your questions.</h2><p style="margin:0 0 22px;font-size:14px;line-height:1.8;color:#616577">Have a product link or example ready. Register with your existing account email; we’ll send your joining details and reminders. Your booking is for the next available Saturday shown on the registration page.</p><a class="button" href="${url('closing_cta')}" style="display:inline-block;background:#4c419c;color:#fff;padding:17px 24px;border-radius:8px;text-decoration:none;font-size:15px;font-weight:bold">Join the free live training &rarr;</a></td></tr>
<tr><td style="padding:24px 8px;color:#787888;font-size:11px;line-height:1.9;text-align:center"><strong style="color:#4a4759">Sure Importers Limited</strong><br>You are receiving this because you have an active account on Sure Imports.<br><a href="https://www.sureimports.com/contact-us#contact-options" style="color:#4c419c">Contact our team</a> &nbsp;·&nbsp; <a href="${escapeHtml(unsubscribeUrl)}" style="color:#4c419c">Unsubscribe</a><br><a href="${url('plain_link')}" style="color:#787888">sureimports.com/register</a></td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`;
  const text = `${subject}\n\n${date}, 7pm–8pm WAT. Live on Zoom.\n\nYou already have a Sure Imports account. Join Tochukwu Nkwocha for a free live class on buying and shipping from China to Nigeria.\n\nLearn what to check on a listing, how to estimate landed cost, and how our warehouse, consolidation, air and sea shipping work. Bring a product link and your questions.\n\nRegister: ${url('text').replace(/&amp;/g, '&')}\nNo class fee or obligation to order.\n\nYou are receiving this because you have an active account on Sure Imports.\nUnsubscribe: ${unsubscribeUrl}`;
  return { subject, preheader, html, text };
}
