// Lodestone Launcher website
const REPO = 'ZeroBitBinary/lodestone-launcher';
const ASSET = 'Lodestone-Launcher-Setup.exe';
const RELEASES = `https://github.com/${REPO}/releases`;
const DIRECT = `${RELEASES}/latest/download/${ASSET}`;
document.documentElement.classList.remove('no-js');

/* Nav gets a background once you scroll. */
const nav = document.getElementById('nav');
const onScroll = () => nav && nav.classList.toggle('solid', scrollY > 30);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* Fade sections in as they come into view. */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
const hero = document.getElementById('heroShot');
if (hero) requestAnimationFrame(() => setTimeout(() => hero.classList.add('in'), 250));

/* Latest release: version, size, date, notes. */
const fmtDate = d => new Date(d).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
const releases = fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`).then(r => (r.ok ? r.json() : [])).catch(() => []);
const isAndroid = r => String(r.tag_name).startsWith('android-');
const APK = 'Lodestone-Android.apk';
// Android builds are published as releases of the website's own repository.
const ANDROID_REPO = 'LodestoneLauncherMC/lodestonelaunchermc.github.io';
const androidReleases = fetch(`https://api.github.com/repos/${ANDROID_REPO}/releases?per_page=20`).then(r => (r.ok ? r.json() : [])).catch(() => []);
releases.then(list => {
  const r = list.find(x => !x.draft && !x.prerelease && !isAndroid(x)); if (!r) return;
  const v = String(r.tag_name).replace(/^v/, '');
  const exe = (r.assets || []).find(a => a.name === ASSET);
  const mb = exe ? `${Math.round(exe.size / 1048576)} MB` : null;
  document.querySelectorAll('[data-version]').forEach(e => (e.textContent = v));
  if (mb) document.querySelectorAll('[data-size]').forEach(e => (e.textContent = mb));
  document.querySelectorAll('[data-version-line]').forEach(e => (e.textContent = `Version ${v}${mb ? ` · ${mb}` : ''} · ${fmtDate(r.published_at)}`));
});

/* Android: newest Android release (they're marked as pre-releases while in beta). */
androidReleases.then(list => {
  const r = list.find(x => !x.draft && isAndroid(x)); if (!r) return;
  const v = String(r.tag_name).replace(/^android-v?/, '');
  const apk = (r.assets || []).find(a => a.name === APK);
  const src = (r.assets || []).find(a => /source\.zip$/.test(a.name));
  if (apk) document.querySelectorAll('[data-android-apk]').forEach(a => (a.href = apk.browser_download_url));
  if (src) document.querySelectorAll('[data-android-source]').forEach(a => (a.href = src.browser_download_url));
  document.querySelectorAll('[data-android-line]').forEach(e => (e.textContent = `Beta ${v}${apk ? ` · ${Math.round(apk.size / 1048576)} MB` : ''} · ${fmtDate(r.published_at)}`));
});

/* Download page: start the download straight away. */
if (document.body.dataset.page === 'download') {
  setTimeout(() => { location.href = DIRECT; }, 700);
  document.querySelectorAll('[data-direct]').forEach(a => (a.href = DIRECT));
}
document.querySelectorAll('[data-releases]').forEach(a => (a.href = RELEASES));

/* Changelog page. */
const cl = document.getElementById('changelog');
if (cl) Promise.all([releases, androidReleases]).then(([win, and]) => {
  const list = [...win, ...and.filter(isAndroid)].sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const shown = list.filter(x => !x.draft);
  const newestWin = shown.find(x => !x.prerelease && !isAndroid(x)), newestAnd = shown.find(isAndroid);
  cl.innerHTML = shown.length ? shown.map(r => {
    const and = isAndroid(r), v = esc(String(r.tag_name).replace(and ? /^android-v?/ : /^v/, ''));
    const tag = r === newestWin || r === newestAnd ? '<span class="latest">LATEST</span>' : '';
    const file = and ? APK : ASSET;
    return `<article class="release">
      <header><h3>${and ? 'Lodestone for Android' : 'Lodestone'} ${v}${and && r.prerelease ? ' (beta)' : ''}${tag}</h3><time datetime="${esc(r.published_at)}">${fmtDate(r.published_at)}</time></header>
      <div class="body">${esc(r.body || 'No notes for this release.')}</div>
      <div class="assets">${(r.assets || []).filter(a => a.name === file).map(a => `<a class="btn btn-green btn-sm" href="${esc(a.browser_download_url)}">Download ${and ? 'APK ' : ''}${v} · ${Math.round(a.size / 1048576)} MB</a>`).join('')}<a class="btn btn-ghost btn-sm" href="${esc(r.html_url)}">On GitHub</a></div>
    </article>`;
  }).join('') : `<p class="sub">Couldn't load the releases right now. See them on <a href="${RELEASES}">GitHub</a>.</p>`;
});

/* Screenshot tour. */
const captions = {
  mods: 'Every mod, resource pack and shader on Modrinth, installed straight into the installation you pick.',
  installs: 'All your installations in one place, with history & undo, repair, desktop shortcuts and more behind the ⋯ menu.',
  map: 'A real map of any world, drawn from its files, with where you are, spawn and the seed.',
  stats: 'Your stats from every world on your PC, plus your time on servers.',
  servers: 'Popular servers with live player counts, your own list, and a ping when a friend\'s server comes online.',
  skins: 'Paint on the 3D model with brush sizes, then put the skin on your account.',
  light: 'Dark or light, with eight accent colours.',
};
const shot = document.getElementById('tourShot'), cap = document.getElementById('tourCaption');
document.querySelectorAll('[data-shot]').forEach(b => {
  const pre = new Image(); pre.loading = 'lazy'; pre.src = `/img/${b.dataset.shot}.jpg`;
  b.addEventListener('click', () => {
    document.querySelectorAll('[data-shot]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    shot.style.opacity = 0;
    setTimeout(() => { shot.src = `/img/${b.dataset.shot}.jpg`; shot.alt = `Lodestone Launcher: ${b.textContent}`; cap.textContent = captions[b.dataset.shot]; shot.style.opacity = 1; }, 160);
  });
});
