#!/usr/bin/env python3
"""Coleta manchetes de fontes jornalísticas conhecidas (RSS) e grava um news.json
para a central de notícias do Meu painel. Roda no GitHub Actions a cada 30 min.
Só guarda título, link, fonte, horário e um resumo curto que o próprio feed oferece."""
import json, re, sys, html, time, unicodedata
import urllib.request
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
            out.append({'t': title, 'u': link.strip(), 'd': d, 'x': clean(desc_raw, 170), 'img': first_img(it, desc_raw)})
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
        top.append({'t': lead['t'], 'u': lead['u'], 's': lead['s'], 'x': lead['x'], 'img': lead['img'], 'd': newest,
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
    out_items = []
    for x in uniq:  # até 20 por seção, no máximo 7 da mesma fonte, para misturar os jornais
        if per.get(x['sec'], 0) >= 20 or per_src.get((x['sec'], x['s']), 0) >= 7:
            continue
        per[x['sec']] = per.get(x['sec'], 0) + 1
        per_src[(x['sec'], x['s'])] = per_src.get((x['sec'], x['s']), 0) + 1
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
    ok = sum(1 for s in sources.values() if s['ok'])
    print(f'{len(out_items)} notícias, {len(data["top"])} principais, {ok}/{len(sources)} fontes', file=sys.stderr)
    if not out_items:
        sys.exit(1)  # não publica um arquivo vazio por cima do anterior


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'news.json')
