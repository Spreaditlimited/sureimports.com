/** Rebuild static service artwork. Shop collection artwork uses the public live catalogue. */
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const pages = require('../../lib/seo/share-pages.json');
const esc = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const root = path.resolve(__dirname, '../..');
function wrap(text, columns) {
  const lines=[]; let line='';
  for(const word of text.split(/\s+/)) { if(line && line.length+word.length+1>columns){lines.push(line);line=word;}else line+=(line?' ':'')+word; }
  if(line) lines.push(line); return lines;
}
async function main() {
 const out=path.join(root,'public/images/social'); await fs.mkdir(out,{recursive:true});
 const logo=await sharp(path.join(root,'public/email/sureimports-logo-dark.png')).resize(330).toBuffer();
 let count=0;
 for(const [route,entry] of Object.entries(pages)) {
  // These are rendered from catalogue photographs at /share/shop/[collection].
  if(route.startsWith('/shop') || route==='/buy-phones-from-china') continue;
  const title=entry.title.replace(/\s*\|\s*/g,' · ');
  const lines=wrap(title,30); const size=lines.length>3?54:64;
  const key=route==='/'?'home':route.slice(1).replaceAll('/','--');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#24213d"/><stop offset="1" stop-color="#444079"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1120" cy="240" r="284" fill="none" stroke="#b4abe7" stroke-opacity=".13" stroke-width="64"/>
  <circle cx="1120" cy="240" r="180" fill="none" stroke="#b4abe7" stroke-opacity=".1" stroke-width="2"/>
  <path d="M1010 610L1200 420" stroke="#edb25d" stroke-opacity=".7" stroke-width="9"/>
  <text x="64" y="158" fill="#eabb79" font-family="Arial, sans-serif" font-size="17" font-weight="bold" letter-spacing="3">${esc(entry.label)}</text>
  ${lines.map((line,i)=>`<text x="60" y="${235+i*(size+12)}" fill="#fff" font-family="Arial, sans-serif" font-size="${size}" font-weight="bold" letter-spacing="-1.5">${esc(line)}</text>`).join('')}
  <path d="M64 530H1136" stroke="#ffffff" stroke-opacity=".2"/>
  <text x="64" y="575" fill="#d5d1e5" font-family="Arial, sans-serif" font-size="20">sureimports.com${esc(route==='/'?'':route)}</text>
  </svg>`;
  await sharp(Buffer.from(svg)).composite([{input:logo,left:64,top:48}]).png({compressionLevel:9}).toFile(path.join(out,key+'-v1.png')); count++;
 }
 console.log(`Generated ${count} static share cards.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
