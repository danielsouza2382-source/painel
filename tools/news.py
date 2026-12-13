#!/usr/bin/env python3
"""Coleta manchetes de fontes jornalísticas conhecidas (RSS) e grava um news.json
para a central de notícias do Meu painel. Roda no GitHub Actions a cada 30 min.
Só guarda título, link, fonte, horário, um resumo curto que o próprio feed oferece e o endereço
da foto de capa (a do feed ou, se faltar, a que a própria página divulga em og:image, como numa
prévia de link). As fotos não são copiadas: o app as carrega direto do site do jornal."""
import json, os, re, sys, html, time, unicodedata
import urllib.request
from urllib.parse import urljoin, quote
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone, timedelta

FEEDS = [
    # (fonte, seção, url)
    ('G1', 'brasil', 'https://g1.globo.com/rss/g1/'),
    ('Folha', 'brasil', 'https://feeds.folha.uol.com.br/emcimadahora/rss091.xml'),
    ('Agência Brasil', 'brasil', 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml'),
    ('CNN Brasil', 'brasil', 'https://www.cnnbrasil.com.br/feed/'),
    ('Poder360', 'brasil', 'https://www.poder360.com.br/feed/'),
    ('Estadão', 'brasil', 'https://www.estadao.com.br/arc/outboundfeeds/feeds/rss/sections/brasil/'),
    ('BBC News Brasil', 'mundo', 'https://feeds.bbci.co.uk/portuguese/rss.xml'),
    ('DW Brasil', 'mundo', 'https://rss.dw.com/rdf/rss-br-all'),
    ('G1', 'mundo', 'https://g1.globo.com/rss/g1/mundo/'),
    ('Folha', 'mundo', 'https://feeds.folha.uol.com.br/mundo/rss091.xml'),
    ('G1', 'rio', 'https://g1.globo.com/rss/g1/rj/rio-de-janeiro/'),
    ('G1', 'economia', 'https://g1.globo.com/rss/g1/economia/'),
    ('Folha', 'economia', 'https://feeds.folha.uol.com.br/mercado/rss091.xml'),
    ('G1', 'saude', 'https://g1.globo.com/rss/g1/ciencia-e-saude/'),
    ('Folha', 'saude', 'https://feeds.folha.uol.com.br/equilibrioesaude/rss091.xml'),
    ('Agência Brasil', 'saude', 'https://agenciabrasil.ebc.com.br/rss/saude/feed.xml'),
]
SECS = [['brasil', 'Brasil'], ['mundo', 'Mundo'], ['rio', 'Rio'], ['economia', 'Economia'], ['saude', 'Ciência e saúde']]
SKIP = re.compile(r'receita|horóscopo|horoscopo|/receitas/|gshow|/horoscopo|palpite', re.I)
UA = 'Mozilla/5.0 (compatible; MeuPainelNoticias/1.0; +https://github.com/danielsouza2382-source/painel)'
CACHE_URL = 'https://raw.githubusercontent.com/danielsouza2382-source/painel/news/imgcache.json'
BADIMG = re.compile(r'logo|\.svg(\?|$)|\.gif(\?|$)|placeholder|default[-_]?(image|img|share|og)|/avatar|sprite|blank|1x1|favicon|icon[-_]', re.I)
OG = [re.compile(r'<meta\b[^>]*?(?:property|name)\s*=\s*["\'](?:og:image(?::secure_url|:url)?|twitter:image(?::src)?)["\'][^>]*?content\s*=\s*["\']([^"\']+)', re.I),
      re.compile(r'<meta\b[^>]*?content\s*=\s*["\']([^"\']+)["\'][^>]*?(?:property|name)\s*=\s*["\'](?:og:image(?::secure_url|:url)?|twitter:image(?::src)?)["\']', re.I),
      re.compile(r'<link\b[^>]*?rel\s*=\s*["\']image_src["\'][^>]*?href\s*=\s*["\']([^"\']+)', re.I)]


def good_img(u):
    return bool(u) and u.startswith('https://') and not BADIMG.search(u)


def bigger(u):
    """Pede ao próprio site uma versão maior quando o endereço tem o tamanho embutido."""
    u = re.sub(r'(ichef\.bbci\.co\.uk/(?:ace/)?(?:ws|standard)/)\d+/', r'\g<1>800/', u)
    return u


def real_url(u):
    """Folha: redir.folha.com.br/.../*https://www1.folha.uol.com.br/... -> endereço da matéria."""
    m = re.search(r'\*(https?://.+)$', u)
    return m.group(1) if m and 'redir.folha' in u else u


def page_img(u):
    # endereços com acento (DW) precisam ir codificados na requisição
    req = urllib.request.Request(quote(u, safe=":/?&=%#+,;@!$'()*~"), headers={'User-Agent': UA, 'Accept': 'text/html,*/*;q=0.8', 'Accept-Language': 'pt-BR,pt;q=0.9'})
    with urllib.request.urlopen(req, timeout=10) as r:
        txt = r.read(500_000).decode('utf-8', 'replace')
    for rx in OG:
        for m in rx.finditer(txt):
            v = urljoin(u, html.unescape(m.group(1).strip()))
            if v.startswith('http://'):
                v = 'https://' + v[7:]
            if good_img(v):
                return bigger(v)
    return ''


def load_cache():
    try:
        with urllib.request.urlopen(urllib.request.Request(CACHE_URL, headers={'User-Agent': UA}), timeout=15) as r:
            c = json.loads(r.read())
        return c if isinstance(c, dict) else {}
    except Exception:
        return {}


def fill_images(objs, cache, now_ts):
    """Para as notícias sem foto no feed, busca a foto de capa (og:image) da página, com cache entre as coletas."""
    need, todo = [], {}
    for x in objs:
        if x.get('img'):
            continue
        c = cache.get(x['u'])
        if c and (c[0] or now_ts - c[1] < 3 * 3600):  # sem foto: tenta de novo depois de 3 h
            x['img'] = c[0] or None
            continue
        need.append(x)
        todo.setdefault(x['u'], None)
    urls = list(todo)[:120]
    t0 = time.time()

    def one(u):
        if time.time() - t0 > 90:
            return u, None
        try:
            return u, page_img(u)
        except Exception as e:
            print(f'sem foto {u[:90]}: {e}', file=sys.stderr)
            return u, ''
    with ThreadPoolExecutor(max_workers=10) as ex:
        for u, img in ex.map(one, urls):
            if img is None:
                continue
            todo[u] = img
            cache[u] = [img, now_ts]
    for x in need:
        x['img'] = todo.get(x['u']) or None
    print(f'fotos: {len(urls)} páginas consultadas, {sum(1 for u in urls if todo.get(u))} com foto', file=sys.stderr)
NS = {'media': 'http://search.yahoo.com/mrss/', 'atom': 'http://www.w3.org/2005/Atom', 'dc': 'http://purl.org/dc/elements/1.1/',
      'rss1': 'http://purl.org/rss/1.0/', 'content': 'http://purl.org/rss/1.0/modules/content/'}
STOP = set('''para pela pelo pelos pelas com sem sobre entre apos após ante ate até desde como quando onde porque porquê que qual quais quem cujo
uma umas uns num numa dos das nos nas aos ser sao são foi foram era eram estar esta está estão estao tem têm temos tinha
mais menos muito muita muitos muitas pouco depois antes ainda também tambem nao não sim seu sua seus suas ele ela eles elas
isso isto esse essa este esta aquele aquela diz dizem afirma veja video vídeo assista fotos foto ao vivo hoje ontem amanha amanhã
novo nova novos novas sera será podem pode deve devem vai vão após contra dia dias ano anos semana veja'''.split())


def clean(s, n=None):
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))
    s = re.sub(r'\s+', ' ', s).strip()
    if n and len(s) > n:
        s = s[:n].rsplit(' ', 1)[0].rstrip(',.;:') + '…'
    return s


def when(txt):
    txt = (txt or '').strip()
    if not txt:
        return None
    try:
        d = parsedate_to_datetime(txt)
        if d.tzinfo is None:  # "-0000" no RSS quer dizer UTC
            d = d.replace(tzinfo=timezone.utc)
    except Exception:
        try:
            d = datetime.fromisoformat(txt.replace('Z', '+00:00'))
        except Exception:
            return None
        if d.tzinfo is None:  # sem fuso: horário de Brasília
            d = d.replace(tzinfo=timezone(timedelta(hours=-3)))
    return d.astimezone(timezone.utc)


def first_img(el, desc_raw):
    for tag in ('media:content', 'media:thumbnail'):
        for m in el.findall(tag, NS):
            u = m.get('url')
            if u and (m.get('medium') in (None, 'image') or re.search(r'\.(jpe?g|png|webp)', u, re.I)):
                return u
    enc = el.find('enclosure')
    if enc is not None and (enc.get('type') or '').startswith('image'):
        return enc.get('url')
    m = re.search(r'<img[^>]+src=["\']([^"\']+)', desc_raw or '')
    return m.group(1) if m else None


def fetch(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/rss+xml, application/xml;q=0.9, */*;q=0.8'})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read()


def parse(raw):
    root = ET.fromstring(raw)
    out = []
    items = root.findall('.//item') or root.findall('.//rss1:item', NS) or root.findall('.//atom:entry', NS)
    for it in items:
        g = lambda *tags: next((x.text for t in tags for x in [it.find(t, NS)] if x is not None and x.text), '')
        title = clean(g('title', 'rss1:title', 'atom:title'))
        link = g('link', 'rss1:link').strip()
        if not link:
            le = it.find('atom:link', NS)
            link = le.get('href') if le is not None else ''
        desc_raw = g('description', 'rss1:description', 'atom:summary', 'content:encoded')
        d = when(g('pubDate', 'dc:date', 'atom:published', 'atom:updated'))
        if title and link.startswith('http'):
            img = (first_img(it, desc_raw) or '').strip()
            if img.startswith('http://'):
                img = 'https://' + img[7:]
            out.append({'t': title, 'u': real_url(link.strip()), 'd': d, 'x': clean(desc_raw, 170),
                        'img': bigger(img) if good_img(img) else None})
    return out


def toks(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return {w for w in re.findall(r'[a-z0-9]+', s) if len(w) >= 4 and w not in STOP and not w.isdigit()}


def main(path):
    now = datetime.now(timezone.utc)
    items, sources = [], {}
    for name, sec, url in FEEDS:
        st = sources.setdefault(name, {'name': name, 'ok': False, 'n': 0})
        try:
            got = parse(fetch(url))
        except Exception as e:
            print(f'falhou {name} {sec}: {e}', file=sys.stderr)
            continue
        st['ok'] = True
        keep = []
        for i, x in enumerate(got[:40]):
            if x['d'] is None:
                x['d'] = now - timedelta(minutes=10 * i)  # feed sem horário: mantém a ordem dele
            if now - x['d'] > timedelta(hours=36) or x['d'] - now > timedelta(hours=2):
                continue
            if SKIP.search(x['t']) or SKIP.search(x['u']):
                continue
            x.update(s=name, sec=sec)
            keep.append(x)
        st['n'] += len(keep)
        items += keep[:15]
        print(f'{name} {sec}: {len(keep)} itens', file=sys.stderr)
    # tira repetidos (mesmo link ou mesmo título na mesma seção)
    seen, uniq = set(), []
    for x in sorted(items, key=lambda x: x['d'], reverse=True):
        k1, k2 = x['u'].split('?')[0], (x['sec'], x['t'].lower())
        if k1 in seen or k2 in seen:
            continue
        seen.update([k1, k2])
        uniq.append(x)
    # principais: assuntos que várias fontes estão cobrindo nas últimas 18 h
    recent = [x for x in uniq if now - x['d'] <= timedelta(hours=18)]
    clusters = []
    for x in recent:
        tk = toks(x['t'])
        if len(tk) < 2:
            continue
        best = None
        for c in clusters:
            inter = len(tk & c['tk'])
            if inter >= 2 and inter / min(len(tk), len(c['tk'])) >= 0.45:
                best = c
                break
        if best:
            best['items'].append(x)
            best['tk'] |= tk
        else:
            clusters.append({'tk': set(tk), 'items': [x]})
    rank = {'BBC News Brasil': 0, 'Folha': 1, 'G1': 2, 'Estadão': 3, 'Agência Brasil': 4, 'DW Brasil': 5, 'CNN Brasil': 6, 'Poder360': 7}
    top = []
    for c in clusters:
        srcs = sorted({i['s'] for i in c['items']}, key=lambda s: rank.get(s, 9))
        if len(srcs) < 2:
            continue
        lead = sorted(c['items'], key=lambda i: (rank.get(i['s'], 9), -i['d'].timestamp()))[0]
        newest = max(i['d'] for i in c['items'])
        score = len(srcs) * 3 - (now - newest).total_seconds() / 3600 * 0.25
        top.append({'t': lead['t'], 'u': lead['u'], 's': lead['s'], 'x': lead['x'], 'img': lead['img'], 'd': newest, 'mem': c['items'],
                    'also': [{'s': s, 'u': next(i['u'] for i in c['items'] if i['s'] == s)} for s in srcs if s != lead['s']][:4],
                    'n': len(srcs), 'score': score})
    top.sort(key=lambda c: c['score'], reverse=True)
    top = top[:8]
    if len(top) < 5:  # dia calmo: completa com as mais recentes das capas
        have = {c['u'] for c in top}
        for x in uniq:
            if x['sec'] == 'brasil' and x['u'] not in have:
                top.append({'t': x['t'], 'u': x['u'], 's': x['s'], 'x': x['x'], 'img': x['img'], 'd': x['d'], 'also': [], 'n': 1})
                have.add(x['u'])
            if len(top) >= 6:
                break
    iso = lambda d: d.strftime('%Y-%m-%dT%H:%M:%SZ')
    per, per_src = {}, {}
    chosen = []
    for x in uniq:  # até 20 por seção, no máximo 7 da mesma fonte, para misturar os jornais
        if per.get(x['sec'], 0) >= 20 or per_src.get((x['sec'], x['s']), 0) >= 7:
            continue
        per[x['sec']] = per.get(x['sec'], 0) + 1
        per_src[(x['sec'], x['s'])] = per_src.get((x['sec'], x['s']), 0) + 1
        chosen.append(x)
    # fotos: primeiro as das principais (e de quem mais cobriu o assunto), depois o resto
    cache = load_cache()
    now_ts = int(now.timestamp())
    fill_images(top + [m for c in top for m in c.get('mem', [])] + chosen, cache, now_ts)
    for c in top:
        if not c.get('img'):
            c['img'] = next((m['img'] for m in sorted(c.get('mem', []), key=lambda i: rank.get(i['s'], 9)) if m.get('img')), None)
        c.pop('mem', None)
    out_items = []
    for x in chosen:
        o = {'t': x['t'], 'u': x['u'], 's': x['s'], 'sec': x['sec'], 'd': iso(x['d'])}
        if x['img']:
            o['img'] = x['img']
        if x['x'] and x['x'] != x['t']:
            o['x'] = x['x']
        out_items.append(o)
    data = {'updated': iso(now), 'secs': SECS,
            'top': [{k: (iso(v) if k == 'd' else v) for k, v in c.items() if k != 'score' and v not in (None, '')} for c in top],
            'items': out_items, 'sources': list(sources.values())}
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    cache = {u: v for u, v in cache.items() if isinstance(v, list) and len(v) == 2 and now_ts - v[1] < 48 * 3600}
    with open(os.path.join(os.path.dirname(os.path.abspath(path)), 'imgcache.json'), 'w', encoding='utf-8') as f:
        json.dump(cache, f, ensure_ascii=False, separators=(',', ':'))
    print(f'com foto: {sum(1 for o in out_items if o.get("img"))}/{len(out_items)} notícias, '
          f'{sum(1 for c in data["top"] if c.get("img"))}/{len(data["top"])} principais', file=sys.stderr)
    ok = sum(1 for s in sources.values() if s['ok'])
    print(f'{len(out_items)} notícias, {len(data["top"])} principais, {ok}/{len(sources)} fontes', file=sys.stderr)
    if not out_items:
        sys.exit(1)  # não publica um arquivo vazio por cima do anterior


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'news.json')
