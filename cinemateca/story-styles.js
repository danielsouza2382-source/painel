// Estilos de story por tipo de filme. Cada estilo desenha num canvas 1080x1920.
// d = {t,y,dir,dur,g,n,c,sin,cast,tag,img,bd,acc,acc2,dark}
const SW = 1080, SH = 1920;
const NOTA = n => String(n).replace('.', ',');
function cover(x, im, X, Y, W, H) { if (!im) return; const s = Math.max(W / im.width, H / im.height); x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.drawImage(im, X + (W - im.width * s) / 2, Y + (H - im.height * s) / 2, im.width * s, im.height * s); x.restore(); }
function wrap(x, t, mw) { const w = String(t || '').split(/\s+/).filter(Boolean), L = []; let c = ''; for (const p of w) { const n = c ? c + ' ' + p : p; if (x.measureText(n).width > mw && c) { L.push(c); c = p } else c = n } if (c) L.push(c); return L; }
function clampLines(L, n) { if (L.length <= n) return L; L = L.slice(0, n); L[n - 1] = L[n - 1].replace(/\s*\S*$/, '') + '…'; return L; }
function fit(x, t, font, mw, maxL, big, small) { let s = big, L; do { x.font = font(s); L = wrap(x, t, mw); s -= 3 } while (L.length > maxL && s > small); return { s: s + 3, L: clampLines(L, maxL) }; }
function starP(x, cx, cy, R) { x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * .45 : R; x.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)) } x.closePath(); }
function heartP(x, cx, cy, s) { x.beginPath(); x.moveTo(cx, cy + s * .55); x.bezierCurveTo(cx - s * 1.2, cy - s * .2, cx - s * .55, cy - s * .95, cx, cy - s * .35); x.bezierCurveTo(cx + s * .55, cy - s * .95, cx + s * 1.2, cy - s * .2, cx, cy + s * .55); x.closePath(); }
function rating(x, n, cx, cy, size, gap, on, off, shape) { const tot = gap * 4; for (let k = 0; k < 5; k++) { const px = cx - tot / 2 + k * gap; const path = () => shape === 'heart' ? heartP(x, px, cy, size) : starP(x, px, cy, size); path(); x.fillStyle = off; x.fill(); const f = Math.max(0, Math.min(1, n - k)); if (f > 0) { x.save(); x.beginPath(); x.rect(px - size * 1.3, cy - size * 1.3, size * 2.6 * f, size * 2.6); x.clip(); path(); x.fillStyle = on; x.fill(); x.restore() } } }
function grain(x, a, seed) { let s = seed || 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.save(); for (let i = 0; i < 6000; i++) { x.globalAlpha = r() * a; x.fillStyle = r() > .5 ? '#fff' : '#000'; x.fillRect(r() * SW, r() * SH, 2, 2) } x.restore(); }
function blurImg(x, im, X, Y, W, H, k) { if (!im) return; const c = document.createElement('canvas'); c.width = Math.max(4, W / (k || 40)); c.height = Math.max(4, H / (k || 40)); cover(c.getContext('2d'), im, 0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(c, X, Y, W, H); }
function shadow(x, c, b, ox, oy) { x.shadowColor = c; x.shadowBlur = b; x.shadowOffsetX = ox || 0; x.shadowOffsetY = oy || 0; }
function noShadow(x) { shadow(x, 'transparent', 0) }

const STYLES = {
  // 1. Terror — fita VHS
  vhs(x, d) {
    x.fillStyle = '#050304'; x.fillRect(0, 0, SW, SH);
    x.globalAlpha = .5; cover(x, d.bd || d.img, 0, 0, SW, SH); x.globalAlpha = 1;
    x.fillStyle = 'rgba(80,0,10,.55)'; x.fillRect(0, 0, SW, SH);
    const g = x.createRadialGradient(SW / 2, SH * .45, 200, SW / 2, SH * .45, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    // cartaz com aberração cromática
    const pw = 560, ph = 840, px = (SW - pw) / 2, py = 300;
    x.save(); x.translate(SW / 2, py + ph / 2); x.rotate(-.025); x.translate(-SW / 2, -(py + ph / 2));
    cover(x, d.img, px, py, pw, ph);
    if (d.img) { const tint = c => { const t = document.createElement('canvas'); t.width = pw; t.height = ph; const q = t.getContext('2d'); cover(q, d.img, 0, 0, pw, ph); q.globalCompositeOperation = 'multiply'; q.fillStyle = c; q.fillRect(0, 0, pw, ph); return t };
      x.save(); x.beginPath(); x.rect(px, py, pw, ph); x.clip(); x.globalCompositeOperation = 'screen'; x.globalAlpha = .55; x.drawImage(tint('#ff0000'), px - 10, py); x.drawImage(tint('#00ffff'), px + 10, py); x.restore(); }
    x.strokeStyle = 'rgba(255,255,255,.15)'; x.lineWidth = 3; x.strokeRect(px, py, pw, ph);
    x.restore();
    // faixa de ruído
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1400; i++) { x.globalAlpha = r() * .6; x.fillStyle = '#fff'; x.fillRect(r() * SW, py + ph * .7 + r() * 30, r() * 18, 2) } x.globalAlpha = 1;
    // linhas de varredura
    x.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < SH; y += 5) x.fillRect(0, y, SW, 2);
    // HUD VHS
    x.font = '64px VT323'; x.fillStyle = '#e8e8e8'; shadow(x, '#ff2a2a', 0, 3, 0); x.textAlign = 'left'; x.fillText('▶ PLAY', 70, 230); x.textAlign = 'right'; x.fillText('SP 03:13', SW - 70, 230); noShadow(x);
    x.fillStyle = '#ff2a2a'; x.beginPath(); x.arc(SW - 92, 1830, 14, 0, 7); x.fill(); x.textAlign = 'right'; x.font = '52px VT323'; x.fillStyle = '#e8e8e8'; x.fillText('REC', SW - 120, 1847);
    // título com gotas
    x.textAlign = 'center'; const T = fit(x, d.t.toUpperCase(), s => s + 'px Creepster', SW - 120, 2, 140, 70);
    let y = py + ph + 70 + T.s * .8; x.fillStyle = '#e0101e'; shadow(x, '#ff0000', 30);
    T.L.forEach((l, i) => x.fillText(l, SW / 2, y + i * T.s * .95)); noShadow(x);
    const ty = y + (T.L.length - 1) * T.s * .95; for (let i = 0; i < 9; i++) { const dx = SW / 2 + (r() - .5) * (SW - 300), h = 20 + r() * 70; x.fillStyle = '#c3000f'; x.beginPath(); x.roundRect(dx - 5, ty + 2, 10, h, 5); x.fill(); x.beginPath(); x.arc(dx, ty + h, 9, 0, 7); x.fill() }
    y = ty + 110;
    if (d.n) { rating(x, d.n, SW / 2, y, 34, 84, '#ff2a2a', 'rgba(255,255,255,.15)'); y += 80 }
    x.font = '46px VT323'; x.fillStyle = '#d9d9d9'; clampLines(wrap(x, [d.y, d.dir, (d.g || []).slice(0, 2).join(' / ')].filter(Boolean).join('  ·  ').toUpperCase(), SW - 160), 2).forEach(l => { x.fillText(l, SW / 2, y); y += 48 });
    if (d.cast && d.cast.length) { clampLines(wrap(x, ('ELENCO: ' + d.cast.join(', ')).toUpperCase(), SW - 160), 2).forEach(l => { x.fillText(l, SW / 2, y); y += 48 }) } y += 22;
    const q = d.c ? '"' + d.c + '"' : d.sin; const room = Math.min(3, Math.floor((1790 - y) / 50)); if (q && room > 0) { x.font = '48px VT323'; x.fillStyle = '#fff'; clampLines(wrap(x, q.toUpperCase(), SW - 180), room).forEach((l, i) => x.fillText(l, SW / 2, y + i * 50)) }
    x.textAlign = 'left'; x.font = '52px VT323'; x.fillStyle = '#e8e8e8'; x.fillText('MINHA CINEMATECA', 70, 1847);
  },
  // 2. Ficção científica — painel de nave
  hud(x, d) {
    x.fillStyle = '#020611'; x.fillRect(0, 0, SW, SH); x.globalAlpha = .55; blurImg(x, d.bd || d.img, 0, 0, SW, SH, 30); x.globalAlpha = 1;
    x.fillStyle = 'rgba(2,10,30,.55)'; x.fillRect(0, 0, SW, SH);
    const C = '#5fe8ff'; x.strokeStyle = 'rgba(95,232,255,.16)'; x.lineWidth = 1; for (let i = 0; i < SW; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, SH); x.stroke() } for (let i = 0; i < SH; i += 60) { x.beginPath(); x.moveTo(0, i); x.lineTo(SW, i); x.stroke() }
    let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.fillStyle = '#fff'; for (let i = 0; i < 260; i++) { x.globalAlpha = r(); x.fillRect(r() * SW, r() * SH, 2, 2) } x.globalAlpha = 1;
    const pw = 520, ph = 780, px = (SW - pw) / 2, py = 300; shadow(x, C, 50); x.fillStyle = '#000'; x.fillRect(px, py, pw, ph); noShadow(x); cover(x, d.img, px, py, pw, ph);
    x.strokeStyle = C; x.lineWidth = 5; const b = 60, o = 22; [[px - o, py - o, 1, 1], [px + pw + o, py - o, -1, 1], [px - o, py + ph + o, 1, -1], [px + pw + o, py + ph + o, -1, -1]].forEach(([X, Y, a, c]) => { x.beginPath(); x.moveTo(X + a * b, Y); x.lineTo(X, Y); x.lineTo(X, Y + c * b); x.stroke() });
    x.font = '30px "Share Tech Mono"'; x.fillStyle = C; x.textAlign = 'left'; x.fillText('ARQ // ' + (d.y || '----'), px - o, py - o - 22); x.textAlign = 'right'; x.fillText('SINAL ●●●●○', px + pw + o, py - o - 22);
    x.textAlign = 'center'; const T = fit(x, d.t.toUpperCase(), s => '900 ' + s + 'px Orbitron', SW - 120, 2, 96, 50); let y = py + ph + 60 + T.s;
    x.fillStyle = '#eafcff'; shadow(x, C, 26); T.L.forEach((l, i) => x.fillText(l, SW / 2, y + i * T.s * 1.1)); noShadow(x); y += (T.L.length - 1) * T.s * 1.1 + 70;
    if (d.n) { x.font = '30px "Share Tech Mono"'; x.fillStyle = C; x.fillText('AVALIAÇÃO DA TRIPULAÇÃO  ' + NOTA(d.n) + '/5', SW / 2, y); y += 26; const segW = 70, gap = 10, tot = segW * 10 + gap * 9; for (let k = 0; k < 10; k++) { x.fillStyle = k < Math.round(d.n * 2) ? C : 'rgba(95,232,255,.18)'; if (k < Math.round(d.n * 2)) shadow(x, C, 14); x.fillRect(SW / 2 - tot / 2 + k * (segW + gap), y, segW, 22); noShadow(x) } y += 80 }
    x.font = '32px "Share Tech Mono"'; x.textAlign = 'left'; const row = (k, v) => { if (!v) return; const L = clampLines(wrap(x, v, 560), 2); x.fillStyle = 'rgba(234,252,255,.6)'; x.fillText(k, 110, y); x.fillStyle = '#eafcff'; L.forEach((l, i) => x.fillText(l, 400, y + i * 40)); y += 40 * L.length + 10 };
    row('DIREÇÃO', d.dir); row('DURAÇÃO', d.dur ? d.dur + ' MIN' : ''); row('ELENCO', (d.cast || []).join(', ')); row('SETOR', (d.g || []).join(' / '));
    const q = d.c || d.sin; const room = Math.min(3, Math.floor((1790 - y - 20) / 42)); if (q && room > 0) { y += 20; x.fillStyle = C; clampLines(wrap(x, '> ' + q + '_', SW - 220), room).forEach((l, i) => x.fillText(l, 110, y + i * 42)) }
    x.textAlign = 'center'; x.font = '700 36px Orbitron'; x.fillStyle = C; x.fillText('MINHA CINEMATECA', SW / 2, 1850);
  },
  // 3. Romance — polaroid
  polaroid(x, d) {
    const g = x.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#f9e1e4'); g.addColorStop(1, '#f1c6cf'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { x.globalAlpha = .08 + r() * .12; x.fillStyle = '#d23c62'; heartP(x, r() * SW, r() * SH, 18 + r() * 50); x.fill() } x.globalAlpha = 1;
    x.save(); x.translate(SW / 2, 720); x.rotate(-.06); const fw = 640, fh = 800; shadow(x, 'rgba(80,20,40,.35)', 40, 0, 20); x.fillStyle = '#fffdf8'; x.fillRect(-fw / 2, -fh / 2, fw, fh); noShadow(x);
    cover(x, d.img, -fw / 2 + 36, -fh / 2 + 36, fw - 72, fh - 180);
    x.fillStyle = '#3a1d2a'; x.textAlign = 'center'; const T = fit(x, d.t, s => '700 ' + s + 'px Caveat', fw - 80, 1, 84, 44); x.fillText(T.L[0], 0, fh / 2 - 48);
    x.fillStyle = 'rgba(255,210,120,.75)'; x.save(); x.translate(-fw / 2 + 40, -fh / 2 - 6); x.rotate(-.5); x.fillRect(-70, -22, 160, 46); x.restore(); x.save(); x.translate(fw / 2 - 40, -fh / 2 - 6); x.rotate(.5); x.fillRect(-90, -22, 160, 46); x.restore();
    x.restore();
    let y = 1200; x.textAlign = 'center';
    if (d.n) { rating(x, d.n, SW / 2, y, 34, 88, '#d23c62', 'rgba(210,60,98,.2)', 'heart'); y += 70 }
    x.font = '600 32px Figtree'; x.fillStyle = '#7a3a52'; x.fillText([d.y, d.dir, (d.g || []).slice(0, 2).join(' · ')].filter(Boolean).join('  ·  '), SW / 2, y); y += 44;
    if (d.cast && d.cast.length) { x.fillText('com ' + d.cast.join(', '), SW / 2, y); y += 40 }
    const q = d.c || d.sin; if (q) { y += 40; x.save(); x.translate(SW / 2, y + 120); x.rotate(.025); shadow(x, 'rgba(80,20,40,.2)', 20, 0, 8); x.fillStyle = '#fff'; x.fillRect(-430, -140, 860, 320); noShadow(x); x.strokeStyle = 'rgba(210,60,98,.18)'; x.lineWidth = 2; for (let l = -66; l < 180; l += 62) { x.beginPath(); x.moveTo(-400, l + 12); x.lineTo(400, l + 12); x.stroke() } x.fillStyle = '#3a1d2a'; x.font = '700 46px Caveat'; clampLines(wrap(x, q, 780), 4).forEach((l, i) => x.fillText(l, 0, -66 + i * 62)); x.restore() }
    x.font = '700 50px Caveat'; x.fillStyle = '#d23c62'; x.fillText('minha cinemateca ♥', SW / 2, 1850);
  },
  // 4. Comédia — gibi
  gibi(x, d) {
    x.fillStyle = '#ffd400'; x.fillRect(0, 0, SW, SH); x.save(); x.translate(SW / 2, 640); x.fillStyle = '#ffb000'; for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); x.beginPath(); x.moveTo(0, 0); x.lineTo(1400, -110); x.lineTo(1400, 110); x.fill() } x.restore();
    x.fillStyle = 'rgba(230,40,90,.35)'; for (let yy = 0; yy < SH; yy += 26) for (let xx = (yy / 26 % 2) * 13; xx < SW; xx += 26) { const rr = 3 + 6 * (yy / SH); x.beginPath(); x.arc(xx, yy, rr, 0, 7); x.fill() }
    x.save(); x.translate(SW / 2, 650); x.rotate(.04); const pw = 560, ph = 760; x.fillStyle = '#000'; x.fillRect(-pw / 2 - 14, -ph / 2 - 14, pw + 28, ph + 28); x.fillRect(-pw / 2 + 4, -ph / 2 + 4, pw + 28, ph + 28); cover(x, d.img, -pw / 2, -ph / 2, pw, ph); x.restore();
    if (d.n) { x.save(); x.translate(860, 300); x.rotate(.15); x.fillStyle = '#e8285a'; x.strokeStyle = '#000'; x.lineWidth = 8; x.beginPath(); for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, q = k % 2 ? 105 : 150; x.lineTo(q * Math.cos(a), q * Math.sin(a)) } x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '110px Bangers'; x.lineWidth = 10; x.strokeText(NOTA(d.n), 0, 30); x.fillText(NOTA(d.n), 0, 30); x.font = '36px Bangers'; x.fillStyle = '#ffd400'; x.lineWidth = 6; x.strokeText('NOTA!', 0, -62); x.fillText('NOTA!', 0, -62); x.restore() }
    x.textAlign = 'center'; const T = fit(x, d.t.toUpperCase(), s => s + 'px Bangers', SW - 120, 2, 150, 80); let y = 1110 + T.s * .8;
    x.save(); x.translate(SW / 2, y); x.rotate(-.04); x.lineJoin = 'round'; T.L.forEach((l, i) => { x.lineWidth = 22; x.strokeStyle = '#000'; x.strokeText(l, 0, i * T.s * 1.04); x.fillStyle = '#fff'; x.fillText(l, 0, i * T.s * 1.04) }); x.restore(); y += (T.L.length - 1) * T.s * 1.04 + 70;
    if (d.n) { rating(x, d.n, SW / 2, y, 30, 74, '#e8285a', 'rgba(0,0,0,.15)'); y += 84 }
    x.font = '40px Bangers'; x.fillStyle = '#000'; clampLines(wrap(x, [d.y, d.dir, (d.cast || []).slice(0, 2).join(' & ')].filter(Boolean).join('  ★  ').toUpperCase(), SW - 160), 2).forEach(l => { x.fillText(l, SW / 2, y); y += 46 }); y -= 6;
    const q = d.c || d.sin; const room = Math.min(4, Math.floor((1790 - y - 120) / 46)); if (q && room > 0) { x.font = '600 36px Figtree'; const L = clampLines(wrap(x, q, 760), room); const bh = L.length * 46 + 60; y += 30; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 7; x.beginPath(); x.roundRect(110, y, 860, bh, 40); x.fill(); x.stroke(); x.beginPath(); x.moveTo(220, y + bh - 3); x.lineTo(180, y + bh + 60); x.lineTo(290, y + bh - 3); x.fill(); x.stroke(); x.fillRect(222, y + bh - 10, 64, 10); x.fillStyle = '#000'; L.forEach((l, i) => x.fillText(l, SW / 2, y + 56 + i * 46)) }
    x.font = '44px Bangers'; x.fillStyle = '#000'; x.fillText('MINHA CINEMATECA', SW / 2, 1860);
  },
  // 5. Suspense / crime — dossiê
  dossie(x, d) {
    const g = x.createLinearGradient(0, 0, SW, SH); g.addColorStop(0, '#2a1a10'); g.addColorStop(1, '#120a06'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    x.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(0, i * 50 + 10); x.bezierCurveTo(300, i * 50 + 30, 700, i * 50 - 10, SW, i * 50 + 15); x.stroke() }
    x.save(); x.translate(SW / 2, SH / 2); x.rotate(-.015); x.fillStyle = '#d8b878'; shadow(x, 'rgba(0,0,0,.6)', 50, 0, 20); x.fillRect(-470, -830, 940, 1660); noShadow(x); x.fillRect(-470, -880, 360, 60); x.fillStyle = '#5a4020'; x.font = '34px "Special Elite"'; x.textAlign = 'left'; x.fillText('CASO Nº ' + (d.y || '0000') + '-' + String(d.t.length * 7).padStart(3, '0'), -440, -838); x.restore();
    x.save(); x.translate(350, 610); x.rotate(-.06); shadow(x, 'rgba(0,0,0,.4)', 20, 0, 10); x.fillStyle = '#fff'; x.fillRect(-205, -290, 410, 580); noShadow(x); cover(x, d.img, -185, -270, 370, 540); x.restore();
    x.strokeStyle = '#999'; x.lineWidth = 8; x.beginPath(); x.roundRect(310, 280, 40, 120, 20); x.stroke();
    x.fillStyle = '#2b1f12'; x.textAlign = 'left'; x.font = '30px "Special Elite"'; let y = 380; const fld = (k, v, mw) => { if (!v) return; x.fillStyle = '#7a5a30'; x.fillText(k, 600, y); y += 40; x.fillStyle = '#1e140a'; clampLines(wrap(x, v, mw || 380), 2).forEach(l => { x.fillText(l, 600, y); y += 40 }); y += 18 };
    fld('ARQUIVO', d.t.toUpperCase()); fld('ANO', String(d.y || '')); fld('RESPONSÁVEL', d.dir); fld('SUSPEITOS', (d.cast || []).join(', '));
    y = 1020; x.font = '700 110px "Special Elite"'; x.fillStyle = '#1e140a'; const T = fit(x, d.t.toUpperCase(), s => s + 'px "Special Elite"', 840, 2, 96, 54); T.L.forEach((l, i) => x.fillText(l, 120, y + i * T.s)); y += (T.L.length - 1) * T.s + 70;
    x.font = '30px "Special Elite"'; x.fillStyle = '#7a5a30'; x.fillText('RELATÓRIO:', 120, y); y += 46; x.fillStyle = '#1e140a'; const q = d.c || d.sin || ''; const L = clampLines(wrap(x, q, 840), 5); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    L.forEach((l, i) => { x.fillText(l, 120, y + i * 44); if (!d.c && i === 1) { const w = x.measureText(l).width; x.fillStyle = '#111'; x.fillRect(120 + w * .35, y + i * 44 - 28, w * .3, 34); x.fillStyle = '#1e140a' } }); y += L.length * 44;
    x.save(); x.translate(760, 1600); x.rotate(-.18); x.strokeStyle = 'rgba(190,20,30,.85)'; x.fillStyle = 'rgba(190,20,30,.85)'; x.lineWidth = 8; x.strokeRect(-250, -100, 500, 190); x.textAlign = 'center'; x.font = '50px "Special Elite"'; x.fillText('CASO ENCERRADO', 0, -30); if (d.n) { x.font = '58px "Special Elite"'; x.fillText('NOTA ' + NOTA(d.n) + ' / 5', 0, 58) } x.restore();
    if (d.n) { x.textAlign = 'left'; rating(x, d.n, 300, 1600, 28, 66, '#1e140a', 'rgba(30,20,10,.2)') }
    x.textAlign = 'center'; x.font = '34px "Special Elite"'; x.fillStyle = '#d8b878'; x.fillText('MINHA CINEMATECA', SW / 2, 1890);
  },
  // 6. Drama — cinema clássico (letterbox)
  classico(x, d) {
    x.fillStyle = '#000'; x.fillRect(0, 0, SW, SH); const hy = 260, hh = 900;
    if (d.bd) cover(x, d.bd, 0, hy, SW, hh); else cover(x, d.img, 0, hy, SW, hh);
    const g = x.createLinearGradient(0, hy, 0, hy + hh); g.addColorStop(0, 'rgba(0,0,0,.2)'); g.addColorStop(.7, 'rgba(0,0,0,.1)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g; x.fillRect(0, hy, SW, hh);
    grain(x, .12, 4);
    x.fillStyle = '#c9a45c'; x.fillRect(SW / 2 - 60, hy + hh + 60, 120, 2);
    x.textAlign = 'center'; const T = fit(x, d.t, s => 'italic 700 ' + s + 'px "Playfair Display"', SW - 140, 3, 108, 60); let y = hy + hh + 90 + T.s; x.fillStyle = '#f5efe6'; T.L.forEach((l, i) => x.fillText(l, SW / 2, y + i * T.s * 1.05)); y += (T.L.length - 1) * T.s * 1.05 + 64;
    x.font = '400 30px "Playfair Display"'; x.fillStyle = '#c9a45c'; x.fillText([d.dir ? 'um filme de ' + d.dir : '', d.y].filter(Boolean).join('  ·  ').toUpperCase(), SW / 2, y); y += 56;
    if (d.n) { rating(x, d.n, SW / 2, y, 24, 62, '#c9a45c', 'rgba(201,164,92,.25)'); y += 56 }
    if (d.cast && d.cast.length) { x.font = 'italic 400 30px "Playfair Display"'; x.fillStyle = '#d8cfc2'; x.fillText('com ' + d.cast.join(', '), SW / 2, y); y += 60 }
    const q = d.c ? '“' + d.c + '”' : d.sin; const room = Math.min(3, Math.floor((1810 - y) / 48)); if (q && room > 0) { x.font = 'italic 400 36px "Playfair Display"'; x.fillStyle = '#f5efe6'; clampLines(wrap(x, q, SW - 220), room).forEach((l, i) => x.fillText(l, SW / 2, y + 10 + i * 48)) }
    x.font = '400 26px "Playfair Display"'; x.fillStyle = '#8c7a5c'; x.fillText('M I N H A   C I N E M A T E C A', SW / 2, 1860);
  },
  // 7. Musical — vinil
  vinil(x, d) {
    const g = x.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, d.dark); g.addColorStop(1, '#07040a'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    x.globalAlpha = .35; blurImg(x, d.img, 0, 0, SW, SH, 40); x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, SW, SH);
    const S = 600, sx = 150, sy = 320, cx = sx + S * .78, cy = sy + S / 2;
    shadow(x, 'rgba(0,0,0,.6)', 40, 10, 20); x.fillStyle = '#0b0b0b'; x.beginPath(); x.arc(cx + 120, cy, S / 2 - 10, 0, 7); x.fill(); noShadow(x);
    x.strokeStyle = 'rgba(255,255,255,.07)'; for (let rr = 70; rr < S / 2 - 14; rr += 9) { x.beginPath(); x.arc(cx + 120, cy, rr, 0, 7); x.stroke() }
    x.fillStyle = d.acc; x.beginPath(); x.arc(cx + 120, cy, 95, 0, 7); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(cx + 120, cy, 10, 0, 7); x.fill();
    shadow(x, 'rgba(0,0,0,.7)', 50, 0, 25); x.fillStyle = '#000'; x.fillRect(sx, sy, S, S); noShadow(x); x.save(); x.beginPath(); x.rect(sx, sy, S, S); x.clip(); cover(x, d.img, sx, sy, S, S * 1.5); x.restore();
    x.textAlign = 'left'; let y = sy + S + 130; const T = fit(x, d.t, s => 'italic 700 ' + s + 'px "Playfair Display"', SW - 220, 2, 104, 56); x.fillStyle = '#fff'; T.L.forEach((l, i) => x.fillText(l, 110, y + i * T.s * 1.05)); y += (T.L.length - 1) * T.s * 1.05 + 50;
    x.font = '600 30px Figtree'; x.fillStyle = d.acc2; clampLines(wrap(x, [d.dir, d.y, (d.g || []).slice(0, 2).join(' · ')].filter(Boolean).join('   ·   ').toUpperCase(), SW - 220), 2).forEach(l => { x.fillText(l, 110, y); y += 40 });
    x.strokeStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.moveTo(110, y); x.lineTo(SW - 110, y); x.stroke(); y += 58;
    const tr = (n, k, v) => { if (!v) return; x.font = '600 32px Figtree'; x.fillStyle = 'rgba(255,255,255,.45)'; x.fillText(n, 110, y); x.fillStyle = '#fff'; x.fillText(k, 180, y); x.textAlign = 'right'; x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '400 30px Figtree'; const vv = clampLines(wrap(x, v, 480), 1)[0]; x.fillText(vv, SW - 110, y); x.textAlign = 'left'; y += 58 };
    tr('01', 'Elenco', (d.cast || []).slice(0, 2).join(', ')); tr('02', 'Duração', d.dur ? Math.floor(d.dur / 60) + 'h' + String(d.dur % 60).padStart(2, '0') : ''); tr('03', 'Minha nota', d.n ? NOTA(d.n) + ' / 5' : '');
    if (d.n) { rating(x, d.n, 280, y + 10, 26, 64, d.acc, 'rgba(255,255,255,.15)'); y += 70 }
    const q = d.c ? '“' + d.c + '”' : ''; if (q) { x.font = 'italic 400 36px "Playfair Display"'; x.fillStyle = '#fff'; clampLines(wrap(x, q, SW - 220), 3).forEach((l, i) => x.fillText(l, 110, y + 20 + i * 46)) }
    x.textAlign = 'center'; x.font = '600 28px Figtree'; x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText('LADO A  ·  MINHA CINEMATECA', SW / 2, 1860);
  },
  // 8. Ação — explosão
  acao(x, d) {
    x.fillStyle = '#0a0503'; x.fillRect(0, 0, SW, SH); cover(x, d.bd || d.img, 0, 0, SW, SH);
    const g = x.createLinearGradient(0, 0, SW, SH); g.addColorStop(0, 'rgba(10,40,60,.75)'); g.addColorStop(.5, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(120,40,0,.75)'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    x.strokeStyle = 'rgba(255,200,80,.35)'; let s = 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 40; i++) { x.lineWidth = 1 + r() * 5; const yy = r() * SH; x.beginPath(); x.moveTo(-50, yy); x.lineTo(SW + 50, yy - 300); x.stroke() }
    x.fillStyle = '#ffb21c'; x.beginPath(); x.moveTo(0, 1040); x.lineTo(SW, 820); x.lineTo(SW, 860); x.lineTo(0, 1080); x.fill();
    x.save(); x.translate(720, 560); x.rotate(.07); shadow(x, 'rgba(0,0,0,.8)', 50, 0, 20); x.fillStyle = '#000'; x.fillRect(-250, -360, 500, 720); noShadow(x); cover(x, d.img, -250, -360, 500, 720); x.strokeStyle = '#ffb21c'; x.lineWidth = 8; x.strokeRect(-250, -360, 500, 720); x.restore();
    x.save(); x.textAlign = 'left'; x.transform(1, 0, -.12, 1, 160, 0); const T = fit(x, d.t.toUpperCase(), s => s + 'px Anton', 840, 3, 150, 76); let y = 1120 + T.s * .85; T.L.forEach((l, i) => { x.fillStyle = '#000'; x.fillText(l, 108, y + i * T.s * 1.1 + 8); x.fillStyle = i % 2 ? '#ffb21c' : '#fff'; x.fillText(l, 100, y + i * T.s * 1.1) }); x.restore(); y += (T.L.length - 1) * T.s * 1.1 + 80;
    x.textAlign = 'left'; if (d.n) { x.font = '130px Anton'; x.fillStyle = '#ffb21c'; x.fillText(NOTA(d.n), 80, y + 90); rating(x, d.n, 470, y + 40, 30, 70, '#ffb21c', 'rgba(255,255,255,.2)'); y += 140 }
    x.font = '700 32px Figtree'; x.fillStyle = '#fff'; clampLines(wrap(x, [d.y, d.dir, d.dur ? d.dur + ' min' : ''].filter(Boolean).join('  //  ').toUpperCase(), SW - 160), 2).forEach(l => { x.fillText(l, 80, y); y += 42 }); y += 4;
    if (d.cast && d.cast.length) { x.fillStyle = '#ffb21c'; clampLines(wrap(x, d.cast.join(' · ').toUpperCase(), SW - 160), 2).forEach(l => { x.fillText(l, 80, y); y += 42 }); y += 14 }
    const q = d.c || d.sin; const room = Math.min(3, Math.floor((1800 - y) / 42)); if (q && room > 0) { x.font = '600 32px Figtree'; x.fillStyle = 'rgba(255,255,255,.85)'; clampLines(wrap(x, q, SW - 170), room).forEach((l, i) => x.fillText(l, 80, y + i * 42)) }
    x.font = '40px Anton'; x.fillStyle = '#ffb21c'; x.textAlign = 'left'; x.fillText('MINHA CINEMATECA', 70, 170);
  },
  // 9. Animação — adesivos
  adesivo(x, d) {
    const g = x.createLinearGradient(0, 0, SW, SH); g.addColorStop(0, '#bfe9ff'); g.addColorStop(.5, '#ffd6f0'); g.addColorStop(1, '#fff2b8'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    let s = 21; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const C = ['#ff6fa8', '#6fc8ff', '#ffd23f', '#7be0a0', '#b28cff'];
    for (let i = 0; i < 22; i++) { x.globalAlpha = .35; x.fillStyle = C[i % 5]; x.beginPath(); x.arc(r() * SW, r() * SH, 20 + r() * 70, 0, 7); x.fill() } x.globalAlpha = 1;
    x.save(); x.translate(SW / 2, 700); x.rotate(-.05); const pw = 560, ph = 800; shadow(x, 'rgba(60,40,90,.35)', 30, 0, 16); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-pw / 2 - 22, -ph / 2 - 22, pw + 44, ph + 44, 50); x.fill(); noShadow(x);
    x.save(); x.beginPath(); x.roundRect(-pw / 2, -ph / 2, pw, ph, 34); x.clip(); cover(x, d.img, -pw / 2, -ph / 2, pw, ph); x.restore(); x.restore();
    const stk = (cx, cy, rot, col, txt) => { x.save(); x.translate(cx, cy); x.rotate(rot); shadow(x, 'rgba(0,0,0,.2)', 10, 0, 5); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 92, 0, 7); x.fill(); noShadow(x); x.fillStyle = col; x.beginPath(); x.arc(0, 0, 78, 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 ' + (txt.length > 3 ? 40 : 64) + 'px Fredoka'; x.fillText(txt, 0, txt.length > 3 ? 14 : 22); x.restore() };
    if (d.n) stk(870, 330, .2, '#ff6fa8', NOTA(d.n)); stk(200, 1060, -.25, '#6fc8ff', String(d.y || '♥'));
    x.textAlign = 'center'; const T = fit(x, d.t, s => '700 ' + s + 'px Fredoka', SW - 140, 2, 110, 60); let y = 1200 + T.s * .8;
    x.lineJoin = 'round'; T.L.forEach((l, i) => { x.lineWidth = 18; x.strokeStyle = '#fff'; x.strokeText(l, SW / 2, y + i * T.s); x.fillStyle = '#5a3d8c'; x.fillText(l, SW / 2, y + i * T.s) }); y += (T.L.length - 1) * T.s + 70;
    if (d.n) { rating(x, d.n, SW / 2, y, 32, 80, '#ffb800', 'rgba(90,61,140,.15)'); y += 66 }
    x.font = '600 34px Fredoka'; x.fillStyle = '#5a3d8c'; x.fillText([d.dir, (d.cast || []).slice(0, 2).join(', ')].filter(Boolean).join('  ·  '), SW / 2, y); y += 40;
    const q = d.c || d.sin; if (q) { x.font = '600 34px Fredoka'; const L = clampLines(wrap(x, q, 800), Math.max(1, Math.min(4, Math.floor((1780 - y) / 46) - 1))); const bh = L.length * 46 + 50; y += 24; x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.roundRect(110, y, 860, bh, 40); x.fill(); x.fillStyle = '#5a3d8c'; L.forEach((l, i) => x.fillText(l, SW / 2, y + 52 + i * 46)) }
    x.font = '700 40px Fredoka'; x.fillStyle = '#5a3d8c'; x.fillText('minha cinemateca', SW / 2, 1860);
  },
  // 10. Documentário — jornal
  jornal(x, d) {
    x.fillStyle = '#f2ede1'; x.fillRect(0, 0, SW, SH); grain(x, .08, 9);
    x.fillStyle = '#1b1b1b'; x.textAlign = 'center'; x.font = '700 64px "Playfair Display"'; x.fillText('A Gazeta da Cinemateca', SW / 2, 250);
    x.fillRect(70, 280, SW - 140, 5); x.fillRect(70, 292, SW - 140, 2); x.font = '400 26px "Playfair Display"'; x.fillText(['EDIÇÃO ESPECIAL', d.y ? 'ANO ' + d.y : '', 'DOCUMENTÁRIO'].filter(Boolean).join('   ·   '), SW / 2, 336); x.fillRect(70, 356, SW - 140, 2);
    const T = fit(x, d.t, s => '700 ' + s + 'px "Playfair Display"', SW - 160, 3, 100, 56); let y = 420 + T.s * .8; T.L.forEach((l, i) => x.fillText(l, SW / 2, y + i * T.s * 1.05)); y += (T.L.length - 1) * T.s * 1.05 + 50;
    x.font = 'italic 400 32px "Playfair Display"'; x.fillStyle = '#444'; x.fillText(d.dir ? 'Por ' + d.dir : 'Reportagem especial', SW / 2, y); y += 40;
    const ph = Math.round(Math.min(820, 1600 - y - 180)), pw = Math.round(ph * .7), px = 90; if (d.img) { const t = document.createElement('canvas'); t.width = pw; t.height = ph; const q = t.getContext('2d'); cover(q, d.img, 0, 0, pw, ph); const id = q.getImageData(0, 0, pw, ph); try { for (let i = 0; i < id.data.length; i += 4) { const v = id.data[i] * .3 + id.data[i + 1] * .59 + id.data[i + 2] * .11; id.data[i] = id.data[i + 1] = id.data[i + 2] = v } q.putImageData(id, 0, 0) } catch (e) { } x.drawImage(t, px, y + 10) }
    x.strokeStyle = '#1b1b1b'; x.lineWidth = 2; x.strokeRect(px, y + 10, pw, ph); x.textAlign = 'left'; x.font = 'italic 400 22px "Playfair Display"'; x.fillStyle = '#555'; x.fillText('Cena do filme. Foto: divulgação.', px, y + ph + 44);
    const cx = px + pw + 40, cw = SW - 90 - cx; let cy = y + 40; x.font = '700 30px "Playfair Display"'; x.fillStyle = '#1b1b1b'; x.fillText('A crítica', cx, cy); cy += 20;
    if (d.n) { rating(x, d.n, cx + 110, cy + 36, 22, 54, '#1b1b1b', 'rgba(0,0,0,.15)'); cy += 90 }
    x.fillStyle = '#1b1b1b'; x.font = '400 29px "Playfair Display"'; const body = (d.c ? '“' + d.c + '” ' : '') + (d.sin || ''); clampLines(wrap(x, body, cw), Math.max(2, Math.floor((y + ph - cy) / 40))).forEach((l, i) => x.fillText(l, cx, cy + 30 + i * 40));
    y += ph + 90; x.fillStyle = '#1b1b1b'; x.fillRect(70, y, SW - 140, 2); y += 56; x.textAlign = 'center'; x.font = '400 30px "Playfair Display"'; if (d.cast && d.cast.length) { x.fillText('Com ' + d.cast.join(', '), SW / 2, y); y += 44 } x.fillText([d.dur ? d.dur + ' minutos' : '', (d.g || []).slice(0, 2).join(' · ')].filter(Boolean).join('   ·   '), SW / 2, y);
    x.font = '700 32px "Playfair Display"'; x.fillText('MINHA CINEMATECA', SW / 2, 1860);
  },
  // 11. Fantasia — conto encantado
  conto(x, d) {
    const g = x.createRadialGradient(SW / 2, 700, 100, SW / 2, 800, 1300); g.addColorStop(0, '#1f4a52'); g.addColorStop(1, '#06141a'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    x.globalAlpha = .3; blurImg(x, d.bd || d.img, 0, 0, SW, SH, 36); x.globalAlpha = 1;
    let s = 17; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 140; i++) { const rr = 1 + r() * 4; x.globalAlpha = .3 + r() * .7; x.fillStyle = r() > .3 ? '#ffe7a3' : '#fff'; shadow(x, '#ffd46b', 12); x.beginPath(); x.arc(r() * SW, r() * SH, rr, 0, 7); x.fill() } noShadow(x); x.globalAlpha = 1;
    const G = '#e6c36a', pw = 560, ph = 800, px = (SW - pw) / 2, py = 300, arch = () => { x.beginPath(); x.moveTo(px, py + ph); x.lineTo(px, py + pw / 2); x.arc(px + pw / 2, py + pw / 2, pw / 2, Math.PI, 0); x.lineTo(px + pw, py + ph); x.closePath() };
    shadow(x, '#ffd46b', 50); x.fillStyle = '#000'; arch(); x.fill(); noShadow(x); x.save(); arch(); x.clip(); cover(x, d.img, px, py, pw, ph); x.restore();
    x.strokeStyle = G; x.lineWidth = 6; arch(); x.stroke(); x.lineWidth = 2; x.save(); x.translate(SW / 2, py + ph / 2); x.scale(1.06, 1.04); x.translate(-SW / 2, -(py + ph / 2)); arch(); x.stroke(); x.restore();
    x.fillStyle = G; [[px - 10, py + ph], [px + pw + 10, py + ph]].forEach(([X, Y]) => { x.beginPath(); x.moveTo(X, Y - 20); x.lineTo(X + 12, Y); x.lineTo(X, Y + 20); x.lineTo(X - 12, Y); x.fill() });
    x.textAlign = 'center'; x.font = '400 30px Cinzel'; x.fillStyle = G; x.fillText('ERA UMA VEZ…', SW / 2, py + ph + 80);
    const T = fit(x, d.t.toUpperCase(), s => '700 ' + s + 'px Cinzel', SW - 140, 2, 92, 50); let y = py + ph + 110 + T.s; x.fillStyle = '#fff6dc'; shadow(x, '#ffd46b', 24); T.L.forEach((l, i) => x.fillText(l, SW / 2, y + i * T.s * 1.1)); noShadow(x); y += (T.L.length - 1) * T.s * 1.1 + 64;
    if (d.n) { rating(x, d.n, SW / 2, y, 28, 70, G, 'rgba(230,195,106,.2)'); y += 62 }
    x.font = 'italic 400 30px "Playfair Display"'; x.fillStyle = '#e8dcc0'; x.fillText([d.dir ? 'contado por ' + d.dir : '', d.y].filter(Boolean).join('  ·  '), SW / 2, y); y += 44; if (d.cast && d.cast.length) { x.fillText('com ' + d.cast.join(', '), SW / 2, y); y += 50 }
    const q = d.c ? '“' + d.c + '”' : d.sin; if (q) { x.font = 'italic 400 34px "Playfair Display"'; x.fillStyle = '#fff6dc'; clampLines(wrap(x, q, SW - 200), Math.max(1, Math.min(3, Math.floor((1790 - y) / 46)))).forEach((l, i) => x.fillText(l, SW / 2, y + 10 + i * 46)) }
    x.font = '700 30px Cinzel'; x.fillStyle = G; x.fillText('MINHA CINEMATECA', SW / 2, 1860);
  },

  // 12. Neon anos 80 (terror/sci-fi/suspense)
  neon(x, d) {
    const g = x.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#12002b'); g.addColorStop(.55, '#3a0050'); g.addColorStop(1, '#05000f'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    const sun = x.createLinearGradient(0, 330, 0, 900); sun.addColorStop(0, '#ffe066'); sun.addColorStop(1, '#ff2e88'); x.fillStyle = sun; x.beginPath(); x.arc(SW / 2, 700, 380, Math.PI, 0); x.fill();
    x.fillStyle = '#3a0050'; for (let k = 0; k < 8; k++) x.fillRect(SW / 2 - 400, 470 + k * 30 + k * k * 2, 800, 6 + k * 2);
    x.strokeStyle = 'rgba(255,46,200,.7)'; x.lineWidth = 2; for (let k = 0; k < 13; k++) { x.beginPath(); x.moveTo(SW / 2, 700); x.lineTo(-700 + k * 205, SH); x.stroke() } for (let k = 1; k < 12; k++) { const y = 700 + Math.pow(k / 12, 2) * (SH - 700); x.beginPath(); x.moveTo(0, y); x.lineTo(SW, y); x.stroke() }
    const pw = 400, ph = 600, px = (SW - pw) / 2, py = 250; shadow(x, '#ff2ec8', 60); x.fillStyle = '#000'; x.fillRect(px, py, pw, ph); noShadow(x); cover(x, d.img, px, py, pw, ph); x.strokeStyle = '#00f0ff'; x.lineWidth = 6; shadow(x, '#00f0ff', 24); x.strokeRect(px, py, pw, ph); noShadow(x);
    info(x, d, { y: py + ph + 50, title: { font: s => s + 'px Monoton', color: '#fff', glow: '#ff2ec8', big: 96, small: 50, lines: 3, lh: 1.25, upper: true }, meta: { font: '600 32px Figtree', color: '#00f0ff' }, rating: { on: '#ffe066', off: 'rgba(255,255,255,.18)', size: 32 }, cast: { font: '600 30px Figtree', color: '#ffb3f0' }, quote: { font: 'italic 600 32px Figtree', color: '#fff' }, bottom: 1790 });
    x.textAlign = 'center'; x.font = '40px Monoton'; x.fillStyle = '#00f0ff'; shadow(x, '#00f0ff', 18); x.fillText('CINEMATECA', SW / 2, 1862); noShadow(x);
  },
  // 13. Pulp retrô (sci-fi/aventura)
  pulp(x, d) {
    x.fillStyle = '#f3e3c2'; x.fillRect(0, 0, SW, SH); grain(x, .1, 31);
    x.fillStyle = '#c62f24'; x.fillRect(0, 0, SW, 360); x.fillStyle = '#f3e3c2'; x.textAlign = 'left'; x.font = '150px Bungee'; x.fillText('PULP', 60, 270); x.font = '30px Bungee'; x.fillText('HISTÓRIAS', 600, 170); x.fillText('INCRÍVEIS', 600, 210); x.font = '600 26px Figtree'; x.fillText('Nº ' + (d.y || '1') + '  ·  ' + ((d.g || [])[0] || 'AVENTURA').toUpperCase(), 600, 260);
    x.save(); x.translate(SW / 2, 820); x.rotate(-.03); const pw = 700, ph = 820; x.fillStyle = '#1d1d1d'; x.fillRect(-pw / 2 - 10, -ph / 2 - 10, pw + 20, ph + 20); cover(x, d.img, -pw / 2, -ph / 2, pw, ph); x.restore();
    x.fillStyle = 'rgba(243,227,194,.0)';
    if (d.n) { x.save(); x.translate(880, 1150); x.rotate(.12); x.fillStyle = '#ffd23f'; x.strokeStyle = '#1d1d1d'; x.lineWidth = 6; x.beginPath(); x.arc(0, 0, 110, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#1d1d1d'; x.textAlign = 'center'; x.font = '78px Bungee'; x.fillText(NOTA(d.n), 0, 26); x.font = '22px Bungee'; x.fillText('NOTA', 0, -50); x.restore() }
    info(x, d, { y: 1290, title: { font: s => s + 'px Bungee', color: '#c62f24', big: 92, small: 48, lines: 2, lh: 1.05, upper: true }, meta: { font: '700 30px Figtree', color: '#1d1d1d' }, rating: d.n ? null : undefined, cast: { font: '600 30px Figtree', color: '#5a3b1a' }, quote: { font: 'italic 600 30px Figtree', color: '#1d1d1d' }, bottom: 1800 });
    x.textAlign = 'center'; x.font = '30px Bungee'; x.fillStyle = '#c62f24'; x.fillText('MINHA CINEMATECA', SW / 2, 1868);
  },
  // 14. Carta de amor (romance)
  carta(x, d) {
    x.fillStyle = '#7a2638'; x.fillRect(0, 0, SW, SH); let s = 41; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 30; i++) { heartP(x, r() * SW, r() * SH, 20 + r() * 50); x.fill() }
    x.save(); x.translate(SW / 2, SH / 2 + 20); x.rotate(.02); shadow(x, 'rgba(0,0,0,.45)', 40, 0, 18); x.fillStyle = '#fbf4e6'; x.fillRect(-440, -780, 880, 1560); noShadow(x); x.restore();
    x.save(); x.translate(SW / 2, 560); x.rotate(-.04); shadow(x, 'rgba(0,0,0,.3)', 20, 0, 8); x.fillStyle = '#fff'; x.fillRect(-230, -300, 460, 600); noShadow(x); cover(x, d.img, -210, -280, 420, 560); x.restore();
    x.fillStyle = '#b3122e'; x.beginPath(); x.arc(760, 820, 62, 0, 7); x.fill(); x.fillStyle = '#8c0c22'; heartP(x, 760, 822, 30); x.fill();
    x.textAlign = 'center'; x.fillStyle = '#7a2638'; x.font = '700 44px "Dancing Script"'; x.fillText('Querido diário,', SW / 2, 960);
    info(x, d, { y: 990, title: { font: s => '700 ' + s + 'px "Dancing Script"', color: '#4a1220', big: 100, small: 56, lines: 2, lh: 1.05 }, meta: { font: 'italic 400 30px "Playfair Display"', color: '#7a2638' }, rating: { on: '#b3122e', off: 'rgba(179,18,46,.18)', size: 30, shape: 'heart' }, cast: { font: 'italic 400 30px "Playfair Display"', color: '#7a2638' }, quote: { font: '700 42px "Dancing Script"', color: '#4a1220', lh: 50, w: 740 }, bottom: 1720 });
    x.font = '700 40px "Dancing Script"'; x.fillStyle = '#fbf4e6'; x.fillText('com amor, minha cinemateca', SW / 2, 1872);
  },
  // 15. Revista (documentário/biografia/comédia)
  revista(x, d) {
    cover(x, d.bd || d.img, 0, 0, SW, SH); const g = x.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(.5, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g; x.fillRect(0, 0, SW, SH);
    x.textAlign = 'center'; x.font = '900 230px "Playfair Display"'; x.fillStyle = d.acc; x.fillText('CINE', SW / 2, 420); x.font = '700 28px Figtree'; x.fillStyle = '#fff'; x.fillText('EDIÇÃO ' + (d.y || '') + '  ·  ' + String((d.g || [])[0] || 'ESPECIAL').toUpperCase(), SW / 2, 470);
    x.textAlign = 'left'; x.font = '700 30px Figtree'; let ly = 640; const side = ['EXCLUSIVO', d.dir ? 'Por trás das câmeras com ' + d.dir : '', d.cast && d.cast[0] ? d.cast[0] + ' em grande forma' : ''].filter(Boolean); side.forEach((t, i) => { x.fillStyle = i ? '#fff' : d.acc; clampLines(wrap(x, t, 330), 2).forEach(l => { x.fillText(l, 70, ly); ly += 38 }); ly += 24 });
    if (d.n) { x.save(); x.translate(900, 700); x.rotate(.1); x.fillStyle = d.acc; x.beginPath(); x.arc(0, 0, 105, 0, 7); x.fill(); x.fillStyle = '#000'; x.textAlign = 'center'; x.font = '900 70px "Playfair Display"'; x.fillText(NOTA(d.n), 0, 20); x.font = '700 22px Figtree'; x.fillText('DE 5', 0, 56); x.restore() }
    info(x, d, { y: 1280, align: 'left', x: 70, w: SW - 140, title: { font: s => '900 ' + s + 'px "Playfair Display"', color: '#fff', big: 112, small: 58, lines: 2, lh: 1.02 }, meta: { font: '700 30px Figtree', color: d.acc }, rating: { on: d.acc, off: 'rgba(255,255,255,.2)', size: 26 }, cast: null, quote: { font: 'italic 400 32px "Playfair Display"', color: '#fff' }, bottom: 1810 });
    x.textAlign = 'right'; x.font = '700 26px Figtree'; x.fillStyle = '#fff'; x.fillText('MINHA CINEMATECA', SW - 70, 1870);
  },
  // 16. Arcade (ação/animação/comédia)
  arcade(x, d) {
    x.fillStyle = '#000'; x.fillRect(0, 0, SW, SH); x.fillStyle = '#14123a'; x.fillRect(40, 150, SW - 80, 1660); x.strokeStyle = '#7b5cff'; x.lineWidth = 10; x.strokeRect(40, 150, SW - 80, 1660);
    x.textAlign = 'left'; x.font = '26px "Press Start 2P"'; x.fillStyle = '#fff'; x.fillText('1UP', 90, 230); x.textAlign = 'right'; x.fillText('HI-SCORE', SW - 90, 230); x.textAlign = 'left'; x.fillStyle = '#ff4d6d'; x.fillText(String(Math.round((d.n || 0) * 20000)).padStart(6, '0'), 90, 272); x.textAlign = 'right'; x.fillText('100000', SW - 90, 272);
    const pw = 440, ph = 640, px = (SW - pw) / 2, py = 330; const t = document.createElement('canvas'); t.width = pw / 8; t.height = ph / 8; cover(t.getContext('2d'), d.img, 0, 0, t.width, t.height); x.imageSmoothingEnabled = false; x.drawImage(t, px, py, pw, ph); x.imageSmoothingEnabled = true; x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(px, py, pw, ph);
    x.textAlign = 'center'; const T = fit(x, d.t.toUpperCase(), s => s + 'px "Press Start 2P"', SW - 180, 3, 56, 30); let y = py + ph + 90; x.fillStyle = '#ffe14d'; T.L.forEach((l, i) => x.fillText(l, SW / 2, y + i * T.s * 1.4)); y += (T.L.length - 1) * T.s * 1.4 + 70;
    if (d.n) { x.font = '24px "Press Start 2P"'; x.fillStyle = '#fff'; x.textAlign = 'left'; x.fillText('HP', 140, y); const bw = 640, filled = Math.round(d.n * 2) / 10; x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(220, y - 30, bw, 36); x.fillStyle = d.n >= 3 ? '#4dff88' : '#ff4d6d'; x.fillRect(226, y - 24, (bw - 12) * filled, 24); x.textAlign = 'right'; x.fillStyle = '#fff'; x.fillText(NOTA(d.n), SW - 100, y); y += 80 }
    x.textAlign = 'center'; x.font = '20px "Press Start 2P"'; x.fillStyle = '#9bd1ff'; const meta = [d.y, d.dir].filter(Boolean).join(' - ').toUpperCase(); clampLines(wrap(x, meta, SW - 200), 2).forEach(l => { x.fillText(l, SW / 2, y); y += 34 }); y += 10;
    if (d.cast && d.cast.length) { x.fillStyle = '#fff'; clampLines(wrap(x, ('PLAYERS: ' + d.cast.join(', ')).toUpperCase(), SW - 200), 2).forEach(l => { x.fillText(l, SW / 2, y); y += 34 }); y += 20 }
    const q = d.c || d.sin; if (q) { x.font = '700 32px Figtree'; x.fillStyle = '#fff'; clampLines(wrap(x, '“' + q + '”', SW - 220), Math.max(1, Math.min(4, Math.floor((1720 - y) / 42) + 1))).forEach(l => { x.fillText(l, SW / 2, y + 10); y += 42 }) }
    x.font = '22px "Press Start 2P"'; x.fillStyle = '#ffe14d'; x.fillText('INSERT COIN · MINHA CINEMATECA', SW / 2, 1868);
  },
  // 17. Propaganda (guerra)
  propaganda(x, d) {
    x.fillStyle = '#efe4cf'; x.fillRect(0, 0, SW, SH); grain(x, .1, 51); x.save(); x.translate(SW / 2, 700); x.fillStyle = '#b5121b'; for (let k = 0; k < 12; k++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(1500, -130); x.lineTo(1500, 130); x.fill() } x.restore();
    x.fillStyle = '#111'; x.beginPath(); x.moveTo(0, 1060); x.lineTo(SW, 900); x.lineTo(SW, SH); x.lineTo(0, SH); x.fill();
    x.save(); x.translate(SW / 2, 650); x.rotate(-.06); x.fillStyle = '#111'; x.fillRect(-268, -378, 536, 756); const t = document.createElement('canvas'); t.width = 500; t.height = 720; const q = t.getContext('2d'); cover(q, d.img, 0, 0, 500, 720); try { const id = q.getImageData(0, 0, 500, 720); for (let i = 0; i < id.data.length; i += 4) { const v = id.data[i] * .3 + id.data[i + 1] * .59 + id.data[i + 2] * .11; id.data[i] = Math.min(255, v * 1.15); id.data[i + 1] = id.data[i + 2] = v * .85 } q.putImageData(id, 0, 0) } catch (e) { } x.drawImage(t, -250, -360); x.restore();
    info(x, d, { y: 1100, align: 'left', x: 80, w: SW - 160, title: { font: s => s + 'px "Alfa Slab One"', color: '#efe4cf', big: 110, small: 56, lines: 3, lh: 1.02, upper: true }, meta: { font: '700 30px Figtree', color: '#b5121b' }, rating: { on: '#b5121b', off: 'rgba(239,228,207,.2)', size: 30 }, cast: { font: '700 30px Figtree', color: '#efe4cf' }, quote: { font: '600 31px Figtree', color: '#d8ccb4' }, bottom: 1800 });
    x.textAlign = 'right'; x.font = '30px "Alfa Slab One"'; x.fillStyle = '#b5121b'; x.fillText('MINHA CINEMATECA', SW - 80, 1870);
  },
  // 18. Procurado (faroeste)
  procurado(x, d) {
    x.fillStyle = '#3b2414'; x.fillRect(0, 0, SW, SH); for (let k = 0; k < 9; k++) { x.fillStyle = k % 2 ? '#43291a' : '#352010'; x.fillRect(0, k * 215, SW, 210) }
    x.save(); x.translate(SW / 2, SH / 2); x.rotate(-.012); shadow(x, 'rgba(0,0,0,.6)', 40, 0, 16); x.fillStyle = '#e8d3a3'; x.fillRect(-460, -860, 920, 1700); noShadow(x); grain(x, 0, 1); x.restore();
    x.fillStyle = '#4a2e14'; [[150, 200], [930, 200], [150, 1720], [930, 1720]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 12, 0, 7); x.fill() });
    x.textAlign = 'center'; x.fillStyle = '#3a2210'; let fs = 150; do { x.font = fs + 'px Rye'; fs -= 4 } while (x.measureText('PROCURADO').width > 820); x.fillText('PROCURADO', SW / 2, 360); x.font = '40px Rye'; x.fillText('VISTO OU NÃO VISTO', SW / 2, 420);
    const pw = 500, ph = 620, px = (SW - pw) / 2, py = 460; const t = document.createElement('canvas'); t.width = pw; t.height = ph; const q = t.getContext('2d'); cover(q, d.img, 0, 0, pw, ph); try { const id = q.getImageData(0, 0, pw, ph); for (let i = 0; i < id.data.length; i += 4) { const v = id.data[i] * .3 + id.data[i + 1] * .59 + id.data[i + 2] * .11; id.data[i] = v * 1.05; id.data[i + 1] = v * .88; id.data[i + 2] = v * .65 } q.putImageData(id, 0, 0) } catch (e) { } x.drawImage(t, px, py); x.strokeStyle = '#3a2210'; x.lineWidth = 6; x.strokeRect(px, py, pw, ph);
    info(x, d, { y: py + ph + 30, title: { font: s => s + 'px Rye', color: '#3a2210', big: 84, small: 44, lines: 2, lh: 1.08, upper: true }, meta: { font: '400 30px "Special Elite"', color: '#5a3a1a' }, rating: { on: '#7a1e10', off: 'rgba(58,34,16,.18)', size: 30 }, cast: { font: '400 30px "Special Elite"', color: '#3a2210', prefix: 'Bando: ' }, quote: { font: '400 30px "Special Elite"', color: '#3a2210' }, bottom: 1690 });
    x.font = '44px Rye'; x.fillStyle = '#3a2210'; x.fillText('RECOMPENSA: ' + (d.n ? NOTA(d.n) + ' ESTRELAS' : 'A DEFINIR'), SW / 2, 1760); x.font = '34px Rye'; x.fillStyle = '#e8d3a3'; x.fillText('MINHA CINEMATECA', SW / 2, 1880);
  },
  // 19. Mangá (anime)
  manga(x, d) {
    x.fillStyle = '#fff'; x.fillRect(0, 0, SW, SH); x.strokeStyle = 'rgba(0,0,0,.85)'; let s = 61; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 160; k++) { const a = r() * Math.PI * 2, r0 = 380 + r() * 120; x.lineWidth = 1 + r() * 4; x.beginPath(); x.moveTo(SW / 2 + Math.cos(a) * r0, 700 + Math.sin(a) * r0); x.lineTo(SW / 2 + Math.cos(a) * 1500, 700 + Math.sin(a) * 1500); x.stroke() }
    x.fillStyle = '#000'; x.fillRect(0, 0, SW, 190); x.fillRect(0, 1230, SW, SH - 1230);
    x.save(); x.beginPath(); x.moveTo(170, 300); x.lineTo(930, 250); x.lineTo(900, 1150); x.lineTo(190, 1190); x.closePath(); x.lineWidth = 12; x.strokeStyle = '#000'; x.stroke(); x.clip(); cover(x, d.img, 160, 240, 780, 960); x.restore();
    x.fillStyle = '#e8285a'; x.save(); x.translate(960, 380); x.rotate(.1); x.fillRect(-60, -120, 120, 460); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '44px Bangers'; ['V', 'I', 'S', 'T', 'O'].forEach((c, i) => x.fillText(c, 0, -60 + i * 70)); x.restore();
    x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '40px Bangers'; x.fillText('VOL. ' + (d.y || '1') + '  ·  ' + String((d.g || [])[0] || 'ANIME').toUpperCase(), 60, 120);
    info(x, d, { y: 1260, align: 'left', x: 70, w: SW - 140, title: { font: s => s + 'px Bangers', color: '#fff', big: 120, small: 60, lines: 2, lh: .98, upper: true }, meta: { font: '700 30px Figtree', color: '#e8285a' }, rating: { on: '#e8285a', off: 'rgba(255,255,255,.2)', size: 30 }, cast: { font: '600 30px Figtree', color: '#fff' }, quote: { font: 'italic 600 31px Figtree', color: '#ddd' }, bottom: 1810 });
    x.textAlign = 'right'; x.font = '34px Bangers'; x.fillStyle = '#fff'; x.fillText('MINHA CINEMATECA', SW - 70, 1872);
  },
  // 20. Pergaminho (fantasia/história)
  pergaminho(x, d) {
    x.fillStyle = '#1a120b'; x.fillRect(0, 0, SW, SH); x.globalAlpha = .4; blurImg(x, d.bd || d.img, 0, 0, SW, SH, 40); x.globalAlpha = 1;
    const pg = x.createLinearGradient(0, 0, SW, 0); pg.addColorStop(0, '#d9bf8c'); pg.addColorStop(.5, '#f0dcb0'); pg.addColorStop(1, '#d4b47e'); x.fillStyle = pg; x.fillRect(110, 200, SW - 220, 1560);
    ['#8a6a3a', '#6e522a'].forEach((c, k) => { x.fillStyle = c; x.beginPath(); x.roundRect(80, 160 + k * 0, SW - 160, 70, 35); x.fill(); x.beginPath(); x.roundRect(80, 1730, SW - 160, 70, 35); x.fill() });
    x.strokeStyle = '#6e522a'; x.lineWidth = 3; x.strokeRect(150, 270, SW - 300, 1420);
    const pw = 460, ph = 640, px = (SW - pw) / 2, py = 320; x.save(); x.beginPath(); x.ellipse(SW / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, 7); x.clip(); cover(x, d.img, px, py, pw, ph); x.restore(); x.strokeStyle = '#6e522a'; x.lineWidth = 8; x.beginPath(); x.ellipse(SW / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, 7); x.stroke();
    info(x, d, { y: py + ph + 40, w: SW - 360, title: { font: s => s + 'px MedievalSharp', color: '#3a2610', big: 92, small: 50, lines: 2, lh: 1.08 }, meta: { font: 'italic 400 30px "Playfair Display"', color: '#5a3a18' }, rating: { on: '#8a1c1c', off: 'rgba(58,38,16,.18)', size: 28 }, cast: { font: 'italic 400 30px "Playfair Display"', color: '#5a3a18' }, quote: { font: '30px MedievalSharp', color: '#3a2610' }, bottom: 1660 });
    x.textAlign = 'center'; x.font = '34px MedievalSharp'; x.fillStyle = '#f0dcb0'; x.fillText('Minha Cinemateca', SW / 2, 1880);
  },
  // 21. Ingresso (drama/musical/qualquer)
  ingresso(x, d) {
    x.fillStyle = d.dark; x.fillRect(0, 0, SW, SH); x.globalAlpha = .5; blurImg(x, d.bd || d.img, 0, 0, SW, SH, 36); x.globalAlpha = 1; x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, SW, SH);
    const tx = 110, ty = 200, tw = SW - 220, th = 1520, cut = 1140; x.save(); shadow(x, 'rgba(0,0,0,.5)', 40, 0, 20); x.fillStyle = '#f7f1e3'; x.beginPath(); x.roundRect(tx, ty, tw, th, 30); x.fill(); noShadow(x);
    x.globalCompositeOperation = 'destination-out'; [tx, tx + tw].forEach(cx => { x.beginPath(); x.arc(cx, ty + cut, 40, 0, 7); x.fill() }); x.restore();
    x.strokeStyle = 'rgba(0,0,0,.35)'; x.setLineDash([14, 12]); x.lineWidth = 3; x.beginPath(); x.moveTo(tx + 50, ty + cut); x.lineTo(tx + tw - 50, ty + cut); x.stroke(); x.setLineDash([]);
    x.save(); x.beginPath(); x.roundRect(tx + 40, ty + 40, tw - 80, 600, 18); x.clip(); cover(x, d.bd || d.img, tx + 40, ty + 40, tw - 80, 600); x.restore();
    x.fillStyle = d.acc; x.fillRect(tx + 40, ty + 670, 180, 8);
    info(x, d, { y: ty + 700, align: 'left', x: tx + 40, w: tw - 80, title: { font: s => s + 'px Anton', color: '#1d1d1d', big: 96, small: 50, lines: 2, lh: 1.02, upper: true }, meta: { font: '700 28px Figtree', color: '#555' }, rating: { on: '#e0a400', off: 'rgba(0,0,0,.12)', size: 28 }, cast: { font: '600 28px Figtree', color: '#333' }, quote: null, bottom: ty + cut - 30 });
    const q = d.c ? '“' + d.c + '”' : d.sin; x.textAlign = 'left'; if (q) { x.font = 'italic 600 30px Figtree'; x.fillStyle = '#333'; clampLines(wrap(x, q, tw - 80), 4).forEach((l, i) => x.fillText(l, tx + 40, ty + cut + 70 + i * 40)) }
    x.font = '700 24px Figtree'; x.fillStyle = '#777'; x.fillText('ADMITE 1  ·  ' + (d.y || '') + (d.dur ? '  ·  ' + d.dur + ' MIN' : ''), tx + 40, ty + th - 50); for (let k = 0; k < 34; k++) { x.fillStyle = '#1d1d1d'; x.fillRect(tx + tw - 380 + k * 10, ty + th - 110, k % 3 ? 4 : 7, 70) }
    x.textAlign = 'center'; x.font = '700 28px Figtree'; x.fillStyle = '#f7f1e3'; x.fillText('MINHA CINEMATECA', SW / 2, 1860);
  },
  // 22. Cinema mudo (filmes antigos)
  mudo(x, d) {
    x.fillStyle = '#0b0b0b'; x.fillRect(0, 0, SW, SH);
    const t = document.createElement('canvas'); t.width = 760; t.height = 900; const q = t.getContext('2d'); cover(q, d.bd || d.img, 0, 0, 760, 900); try { const id = q.getImageData(0, 0, 760, 900); for (let i = 0; i < id.data.length; i += 4) { const v = id.data[i] * .3 + id.data[i + 1] * .59 + id.data[i + 2] * .11; id.data[i] = id.data[i + 1] = id.data[i + 2] = v } q.putImageData(id, 0, 0) } catch (e) { } x.drawImage(t, 160, 230);
    const vg = x.createRadialGradient(SW / 2, 680, 200, SW / 2, 680, 600); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); x.fillStyle = vg; x.fillRect(160, 230, 760, 900); grain(x, .14, 71);
    x.strokeStyle = '#d8c9a3'; x.lineWidth = 4; x.strokeRect(120, 190, 840, 1620); x.lineWidth = 2; x.strokeRect(140, 210, 800, 1580); [[120, 190], [960, 190], [120, 1810], [960, 1810]].forEach(([a, b]) => { x.fillStyle = '#d8c9a3'; x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillRect(-14, -14, 28, 28); x.restore() });
    info(x, d, { y: 1170, w: SW - 360, title: { font: s => s + 'px Limelight', color: '#f1e6c8', big: 88, small: 48, lines: 2, lh: 1.1 }, meta: { font: 'italic 400 30px "Playfair Display"', color: '#d8c9a3' }, rating: { on: '#d8c9a3', off: 'rgba(216,201,163,.2)', size: 26 }, cast: { font: 'italic 400 30px "Playfair Display"', color: '#d8c9a3', prefix: 'estrelando ' }, quote: { font: 'italic 400 32px "Playfair Display"', color: '#f1e6c8' }, bottom: 1760 });
    x.textAlign = 'center'; x.font = '30px Limelight'; x.fillStyle = '#d8c9a3'; x.fillText('FIM  ·  MINHA CINEMATECA', SW / 2, 1880);
  },
  // 23. Cordel (nacional)
  cordel(x, d) {
    x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, SW, SH); grain(x, .12, 81);
    x.fillStyle = '#1a1a1a'; x.fillRect(70, 160, SW - 140, 1640); x.fillStyle = '#e9dcc0'; x.fillRect(90, 180, SW - 180, 1600);
    for (let k = 0; k < 26; k++) { x.fillStyle = '#1a1a1a'; x.beginPath(); x.moveTo(90 + k * 35, 180); x.lineTo(107 + k * 35, 210); x.lineTo(125 + k * 35, 180); x.fill(); x.beginPath(); x.moveTo(90 + k * 35, 1780); x.lineTo(107 + k * 35, 1750); x.lineTo(125 + k * 35, 1780); x.fill() }
    const pw = 620, ph = 700, px = (SW - pw) / 2, py = 270; const t = document.createElement('canvas'); t.width = pw; t.height = ph; const q = t.getContext('2d'); cover(q, d.img, 0, 0, pw, ph); try { const id = q.getImageData(0, 0, pw, ph); for (let i = 0; i < id.data.length; i += 4) { const v = id.data[i] * .3 + id.data[i + 1] * .59 + id.data[i + 2] * .11; const o = v > 110 ? 233 : 26; id.data[i] = o; id.data[i + 1] = v > 110 ? 220 : 26; id.data[i + 2] = v > 110 ? 192 : 26 } q.putImageData(id, 0, 0) } catch (e) { } x.drawImage(t, px, py); x.strokeStyle = '#1a1a1a'; x.lineWidth = 8; x.strokeRect(px, py, pw, ph);
    x.textAlign = 'center'; x.font = '34px "Alfa Slab One"'; x.fillStyle = '#b5121b'; x.fillText('LITERATURA DE CINEMA', SW / 2, py + ph + 60);
    info(x, d, { y: py + ph + 80, w: SW - 280, title: { font: s => s + 'px "Alfa Slab One"', color: '#1a1a1a', big: 92, small: 48, lines: 2, lh: 1.05, upper: true }, meta: { font: '700 30px Figtree', color: '#1a1a1a' }, rating: { on: '#b5121b', off: 'rgba(26,26,26,.15)', size: 30 }, cast: { font: '600 30px Figtree', color: '#3a3a3a' }, quote: { font: 'italic 600 31px Figtree', color: '#1a1a1a' }, bottom: 1700 });
    x.font = '30px "Alfa Slab One"'; x.fillStyle = '#1a1a1a'; x.fillText('MINHA CINEMATECA', SW / 2, 1880);
  },
  // 24. Maratona (séries)
  maratona(x, d) {
    x.fillStyle = '#0d0d12'; x.fillRect(0, 0, SW, SH); cover(x, d.bd || d.img, 0, 0, SW, 1100); const g = x.createLinearGradient(0, 500, 0, 1120); g.addColorStop(0, 'rgba(13,13,18,0)'); g.addColorStop(1, 'rgba(13,13,18,1)'); x.fillStyle = g; x.fillRect(0, 500, SW, 620);
    x.textAlign = 'left'; x.font = '800 34px Figtree'; x.fillStyle = d.acc; x.fillText('S É R I E', 70, 230); x.fillStyle = '#fff'; x.font = '700 28px Figtree'; x.fillText('MARATONA CONCLUÍDA', 70, 272);
    info(x, d, { y: 900, align: 'left', x: 70, w: SW - 140, title: { font: s => '800 ' + s + 'px Figtree', color: '#fff', big: 110, small: 56, lines: 2, lh: 1.0 }, meta: { font: '700 30px Figtree', color: '#bbb' }, rating: { on: d.acc, off: 'rgba(255,255,255,.18)', size: 30 }, cast: { font: '600 30px Figtree', color: '#ddd' }, quote: { font: '400 31px Figtree', color: '#ccc' }, bottom: 1640 });
    x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(70, 1700, SW - 140, 10); x.fillStyle = d.acc; x.fillRect(70, 1700, SW - 140, 10); x.textAlign = 'left'; x.font = '700 26px Figtree'; x.fillStyle = '#fff'; x.fillText('100% assistido', 70, 1760); x.textAlign = 'right'; x.fillText('MINHA CINEMATECA', SW - 70, 1760);
  },
  // 25. Super-heróis (universos de heróis; automático para os filmes do universo Marvel)
  heroi(x, d) {
    x.fillStyle = '#070b24'; x.fillRect(0, 0, SW, SH); x.globalAlpha = .35; blurImg(x, d.bd || d.img, 0, 0, SW, SH, 30); x.globalAlpha = 1;
    x.save(); x.translate(SW / 2, 620); for (let k = 0; k < 28; k++) { x.rotate(Math.PI / 14); x.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : d.acc; x.globalAlpha = k % 2 ? 1 : .16; x.beginPath(); x.moveTo(0, 0); x.lineTo(1500, -90); x.lineTo(1500, 90); x.fill() } x.restore(); x.globalAlpha = 1;
    const cg = x.createRadialGradient(SW / 2, 620, 40, SW / 2, 620, 700); cg.addColorStop(0, 'rgba(255,255,255,.25)'); cg.addColorStop(1, 'rgba(7,11,36,0)'); x.fillStyle = cg; x.fillRect(0, 0, SW, SH);
    x.fillStyle = 'rgba(255,255,255,.07)'; for (let yy = 1100; yy < SH; yy += 22) for (let xx = (yy / 22 % 2) * 11; xx < SW; xx += 22) { x.beginPath(); x.arc(xx, yy, 2 + 5 * ((yy - 1100) / 820), 0, 7); x.fill() }
    if (d.saga) { x.font = '700 28px Figtree'; const t = 'SAGA · ' + d.saga.toUpperCase(); const L = clampLines(wrap(x, t, SW - 200), 1)[0]; const w = x.measureText(L).width + 44; x.fillStyle = d.acc; x.beginPath(); x.roundRect(70, 160, w, 52, 26); x.fill(); x.fillStyle = '#070b24'; x.textAlign = 'left'; x.fillText(L, 92, 196) }
    const panel = (im, cx, cy, w, h, rot) => { x.save(); x.translate(cx, cy); x.rotate(rot); shadow(x, 'rgba(0,0,0,.6)', 30, 0, 14); x.fillStyle = '#000'; x.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32); noShadow(x); x.fillStyle = '#fff'; x.fillRect(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20); cover(x, im, -w / 2, -h / 2, w, h); x.restore() };
    if (d.bd) panel(d.bd, 330, 560, 460, 300, -.12);
    panel(d.img, 600, 680, 470, 700, .05);
    x.save(); x.translate(870, 330); x.rotate(.18); x.fillStyle = '#ffd400'; x.strokeStyle = '#000'; x.lineWidth = 8; x.beginPath(); for (let k = 0; k < 22; k++) { const a = k * Math.PI / 11, q = k % 2 ? 85 : 130; x.lineTo(q * Math.cos(a), q * Math.sin(a) * .8) } x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#e4002b'; x.textAlign = 'center'; x.font = '62px Bangers'; x.lineWidth = 8; x.strokeText('VISTO!', 0, 20); x.fillText('VISTO!', 0, 20); x.restore();
    x.textAlign = 'center'; const T = fit(x, d.t.toUpperCase(), s => s + 'px Anton', SW - 140, 2, 140, 70); let y = 1130 + T.s * .82;
    T.L.forEach((l, i) => { const yy = y + i * T.s * 1.06; for (let k = 12; k > 0; k -= 2) { x.fillStyle = k > 6 ? '#3a0008' : '#8c0016'; x.fillText(l, SW / 2 + k * .6, yy + k) } x.lineWidth = 6; x.strokeStyle = '#000'; x.strokeText(l, SW / 2, yy); const g = x.createLinearGradient(0, yy - T.s * .8, 0, yy); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#d7dde8'); g.addColorStop(.55, '#9aa6ba'); g.addColorStop(1, '#eef2f8'); x.fillStyle = g; x.fillText(l, SW / 2, yy) });
    y += (T.L.length - 1) * T.s * 1.06 + 40;
    x.font = '700 30px Figtree'; x.fillStyle = '#c9d4ff'; const meta = [d.y, d.dir, d.dur ? d.dur + ' min' : ''].filter(Boolean).join('  ·  '); if (meta) { y += 30; clampLines(wrap(x, meta, SW - 160), 2).forEach(l => { x.fillText(l, SW / 2, y); y += 40 }); y -= 40 }
    if (d.n) { y += 60; x.font = '700 26px Figtree'; x.fillStyle = '#fff'; x.fillText('NÍVEL DE PODER', SW / 2, y); y += 50; const hx = (cx, cy, r) => { x.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) } x.closePath() }; const gap = 96, sx = SW / 2 - gap * 2 - 60;
      for (let k = 0; k < 5; k++) { const cx = sx + k * gap, f = Math.max(0, Math.min(1, d.n - k)); hx(cx, y, 38); x.fillStyle = 'rgba(255,255,255,.08)'; x.fill(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3; x.stroke(); if (f > 0) { x.save(); x.beginPath(); x.rect(cx - 40, y - 40, 80 * f, 80); x.clip(); hx(cx, y, 38); x.fillStyle = d.acc; shadow(x, d.acc, 24); x.fill(); x.restore() } }
      x.textAlign = 'left'; x.font = '84px Anton'; x.fillStyle = '#ffd400'; x.fillText(NOTA(d.n), sx + gap * 4 + 60, y + 30); x.textAlign = 'center'; y += 40 }
    if (d.cast && d.cast.length) { y += 56; x.font = '700 30px Figtree'; x.fillStyle = '#ffd400'; clampLines(wrap(x, 'ESQUADRÃO: ' + d.cast.join(', ').toUpperCase(), SW - 160), 2).forEach((l, i) => { x.fillText(l, SW / 2, y); y += 40 }); y -= 40 }
    const q = d.c ? d.c : d.sin; if (q) { x.font = '600 31px Figtree'; const room = Math.min(3, Math.floor((1790 - y - 70) / 40)); if (room > 0) { const L = clampLines(wrap(x, q, SW - 260), room); const bh = L.length * 40 + 40; y += 40; x.save(); x.translate(SW / 2, y + bh / 2); x.rotate(-.015); x.fillStyle = '#ffd400'; x.strokeStyle = '#000'; x.lineWidth = 5; x.fillRect(-440, -bh / 2, 880, bh); x.strokeRect(-440, -bh / 2, 880, bh); x.fillStyle = '#000'; L.forEach((l, i) => x.fillText(l, 0, -bh / 2 + 48 + i * 40)); x.restore() } }
    x.textAlign = 'center'; x.font = '40px Anton'; x.fillStyle = '#fff'; x.fillText('MINHA CINEMATECA', SW / 2, 1870);
  },
};
// Bloco padrão de informações (título, ficha, nota, elenco, texto), sem deixar nada encostar.
function info(x, d, o) {
  const al = o.align || 'center', X = al === 'center' ? SW / 2 : o.x, w = o.w || SW - 160; let y = o.y; x.textAlign = al; const bottom = o.bottom || 1800;
  const t = o.title; if (t) { const T = fit(x, t.upper ? d.t.toUpperCase() : d.t, t.font, w, t.lines || 2, t.big, t.small); y += T.s * .9; x.fillStyle = t.color; if (t.glow) shadow(x, t.glow, 26); T.L.forEach((l, i) => x.fillText(l, X, y + i * T.s * (t.lh || 1.05))); noShadow(x); y += (T.L.length - 1) * T.s * (t.lh || 1.05) + T.s * .35 }
  const m = o.meta; if (m) { const v = [d.y, d.dir, d.dur ? d.dur + ' min' : '', (d.g || []).slice(0, 2).join(' · ')].filter(Boolean).join('  ·  '); if (v) { x.font = m.font; x.fillStyle = m.color; const L = clampLines(wrap(x, v, w), 2); y += 44; L.forEach((l, i) => x.fillText(l, X, y + i * 40)); y += (L.length - 1) * 40 } }
  const r = o.rating; if (r && d.n) { const sz = r.size || 30, gap = sz * 2.4; y += sz + 30; const cx = al === 'center' ? SW / 2 : X + gap * 2 + sz; rating(x, d.n, cx, y, sz, gap, r.on, r.off, r.shape); y += sz }
  const c = o.cast; if (c && d.cast && d.cast.length) { x.font = c.font; x.fillStyle = c.color; const L = clampLines(wrap(x, (c.prefix || 'com ') + d.cast.join(', '), w), 2); y += 52; L.forEach((l, i) => x.fillText(l, X, y + i * 40)); y += (L.length - 1) * 40 }
  const q = o.quote; const txt = d.c ? '“' + d.c + '”' : d.sin; if (q && txt) { x.font = q.font; x.fillStyle = q.color; const lh = q.lh || 42; const room = Math.floor((bottom - y - 30) / lh); if (room >= 1) { const L = clampLines(wrap(x, txt, q.w || w), Math.min(4, room)); y += 30 + lh; L.forEach((l, i) => x.fillText(l, X, y + i * lh)); y += (L.length - 1) * lh } }
  return y;
}
const STYLE_NAMES = { heroi: 'Super-heróis', vhs: 'Fita VHS', neon: 'Neon anos 80', hud: 'Painel de nave', pulp: 'Revista pulp', polaroid: 'Polaroid', carta: 'Carta de amor', gibi: 'Gibi', revista: 'Capa de revista', dossie: 'Dossiê', classico: 'Cinema clássico', ingresso: 'Ingresso', vinil: 'Vinil', acao: 'Explosão', arcade: 'Fliperama', propaganda: 'Cartaz de guerra', procurado: 'Procurado', adesivo: 'Adesivos', manga: 'Mangá', jornal: 'Jornal', conto: 'Conto encantado', pergaminho: 'Pergaminho', mudo: 'Cinema mudo', cordel: 'Cordel', maratona: 'Maratona' };
function styleOptions(f) {
  const tx = f.tx || {}; if ((tx.pc || []).includes(420) || (tx.k || []).includes(180547)) return ['heroi'];
  const G = (f.g || []).map(g => String(g).toLowerCase()); let base = null;
  for (const t of G) {
    if (/anime/.test(t)) { base = ['manga', 'adesivo']; break }
    if (/terror|horror/.test(t)) { base = ['vhs', 'neon']; break }
    if (/fic[cç][aã]o|sci/.test(t)) { base = ['hud', 'pulp', 'neon']; break }
    if (/romance/.test(t)) { base = ['polaroid', 'carta']; break }
    if (/com[eé]dia/.test(t)) { base = ['gibi', 'revista', 'arcade']; break }
    if (/suspense|thriller|crime|mist[eé]rio|policial/.test(t)) { base = ['dossie', 'neon']; break }
    if (/musical|m[uú]sica/.test(t)) { base = ['vinil', 'ingresso']; break }
    if (/anima|fam[ií]lia|infantil|kids/.test(t)) { base = ['adesivo', 'arcade']; break }
    if (/guerra/.test(t)) { base = ['propaganda', 'acao']; break }
    if (/faroeste|western/.test(t)) { base = ['procurado']; break }
    if (/a[cç][aã]o|aventura/.test(t)) { base = ['acao', 'arcade', 'pulp']; break }
    if (/document|jornalismo|biografia/.test(t)) { base = ['jornal', 'revista']; break }
    if (/fantasia/.test(t)) { base = ['conto', 'pergaminho']; break }
    if (/hist[oó]ria/.test(t)) { base = ['pergaminho', 'jornal']; break }
  }
  base = base || ['classico', 'ingresso'];
  const ex = []; if ((tx.k || []).includes(9715) || G.some(t => /super-?her/.test(t))) ex.push('heroi'); if (G.some(t => /nacional|brasil/.test(t))) ex.push('cordel'); if (f.y && f.y < 1965) ex.push('mudo'); if (f.tipo === 'serie') ex.push('maratona');
  return [...new Set([...ex, ...base])];
}
function styleFor(f) { const o = styleOptions(f); let h = 0; for (const c of String(f.id || f.t || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return o[h % o.length]; }
const STYLE_FONTS = { vhs: ['40px Creepster', '40px VT323'], neon: ['40px Monoton'], hud: ['900 40px Orbitron', '700 40px Orbitron', '40px "Share Tech Mono"'], pulp: ['40px Bungee'], polaroid: ['700 40px Caveat'], carta: ['700 40px "Dancing Script"', 'italic 400 40px "Playfair Display"'], gibi: ['40px Bangers'], revista: ['900 40px "Playfair Display"', 'italic 400 40px "Playfair Display"'], dossie: ['40px "Special Elite"'], classico: ['italic 700 40px "Playfair Display"', '400 40px "Playfair Display"', 'italic 400 40px "Playfair Display"'], ingresso: ['40px Anton'], vinil: ['italic 700 40px "Playfair Display"', 'italic 400 40px "Playfair Display"'], acao: ['40px Anton'], arcade: ['40px "Press Start 2P"'], propaganda: ['40px "Alfa Slab One"'], procurado: ['40px Rye', '40px "Special Elite"'], adesivo: ['700 40px Fredoka', '600 40px Fredoka'], manga: ['40px Bangers'], jornal: ['700 40px "Playfair Display"', '400 40px "Playfair Display"', 'italic 400 40px "Playfair Display"'], conto: ['700 40px Cinzel', '400 40px Cinzel', 'italic 400 40px "Playfair Display"'], pergaminho: ['40px MedievalSharp', 'italic 400 40px "Playfair Display"'], mudo: ['40px Limelight', 'italic 400 40px "Playfair Display"'], cordel: ['40px "Alfa Slab One"'], maratona: ['800 40px Figtree', '700 40px Figtree'], heroi: ['40px Anton', '40px Bangers', '700 40px Figtree'] };
