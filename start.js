// Låser upp spelet med nyckeln i länken. Utan den går filerna inte att läsa.
const KEY = 'spel-nyckel', msg = document.querySelector('#msg'), form = document.querySelector('#code');
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const kept = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
let data;
async function open(code) {
  if (!/^[\w-]{22}$/.test(code || '')) return false;
  data ||= await (await fetch('spel.bin')).arrayBuffer();
  let game;
  try {
    const key = await crypto.subtle.importKey('raw', bytes(code), 'AES-GCM', false, ['decrypt']);
    game = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12))));
  } catch { return false; }
  try { localStorage.setItem(KEY, code); } catch {}
  if (location.hash.slice(1) !== code) history.replaceState(null, '', '#' + code); // så att ikonen på hemskärmen får med nyckeln
  document.title = game.title;
  document.querySelector('meta[name="apple-mobile-web-app-title"]').content = game.short;
  if (!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) { // Android installerar appen från det här; iPhone och iPad (som säger att den är en Mac) tar länken som den är
    const at = p => new URL(p, location.href.split('#')[0]).href;
    const m = { name: game.title, short_name: game.short, lang: 'sv', id: at('./'), start_url: at('./') + '#' + code, scope: at('./'), display: 'standalone', orientation: 'portrait', background_color: '#4fb8f5', theme_color: '#4fb8f5', icons: [180, 512].map(n => ({ src: at(`icon-${n}.png`), sizes: `${n}x${n}`, type: 'image/png' })) };
    const l = document.createElement('link'); l.rel = 'manifest'; l.href = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/manifest+json' })); document.head.append(l);
  }
  const css = document.createElement('style'); css.textContent = game.css; document.head.append(css);
  document.body.innerHTML = game.body;
  await import(URL.createObjectURL(new Blob([game.js], { type: 'text/javascript' })));
  return true;
}
const ask = text => { msg.textContent = text; form.hidden = false; };
form.addEventListener('submit', async e => {
  e.preventDefault(); const t = form.elements.k.value.trim();
  if (!await open(t.split('#').pop())) ask('Den koden stämmer inte. Klistra in hela länken du fick.');
});
try {
  if (!await open(location.hash.slice(1)) && !await open(kept())) ask('Du behöver hela länken för att öppna spelet. Har du den kan du klistra in den här.');
} catch { ask('Spelet kunde inte laddas. Kolla nätet och försök igen.'); }
