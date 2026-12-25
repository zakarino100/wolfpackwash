import { readFile } from 'node:fs/promises';
import path from 'node:path';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export async function GET(request:Request, context:{params:Promise<{path?:string[]}>}) {
  if (process.env.LIGHTING_PUBLIC_PAGE_ENABLED !== '1') return new Response('Lighting is not available yet.', {status:503,headers:{'Cache-Control':'no-store'}});
  const parts=(await context.params).path ?? [];
  if(parts.length) return new Response('Not found',{status:404});
  // Next may reconstruct request.url with the internal Railway listener host.
  // Trust only the direct Host header, never forwarded host headers.
  const host=(request.headers.get('host') ?? new URL(request.url).hostname).trim().toLowerCase().replace(/:\d+$/, '');
  if(!['wolfpackwashnc.com','www.wolfpackwashnc.com','localhost','127.0.0.1'].includes(host))return new Response('Not found',{status:404});
  let html=await readFile(path.join(process.cwd(),'src/lib/lighting-page.html'),'utf8');
  // The standalone document does not inherit the Next.js global layout.
  if (process.env.WPW_META_PIXEL_ENABLED !== "0") {
    html=html.replace("</head>", '<link rel="stylesheet" href="/tracking/wpw-meta-pixel.5263aef7e1df.css"><script defer src="/tracking/wpw-meta-pixel.da4aea6aa6cd.js"></script></head>');
  }
  // This value is intentionally sent to the browser. Only provision a separate
  // Maps JavaScript key restricted to the WPW origins and required APIs.
  const browserKey=process.env.WPW_LIGHTING_MAPS_BROWSER_KEY?.trim();
  if(process.env.WPW_LIGHTING_ADDRESS_AUTOFILL==='1' && browserKey && /^AIza[A-Za-z0-9_-]{35}$/.test(browserKey)) {
    html=html.replace('data-maps-browser-key=""', 'data-maps-browser-key="'+browserKey+'"');
  }
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
