#!/usr/bin/env python3
"""Monta o arquivo feed/bank.json do Meu painel a partir das respostas do Pluggy Passport.

Uso (os arquivos .json são as respostas das ferramentas do Pluggy, salvas em arquivo):
  python3 tools/bankfeed.py --out <repo-dados>/feed/bank.json \
      --connections conn.json --balances bal.json --cards cards.json --investments inv.json \
      --tx tx1.json tx2.json ...  [--window-from AAAA-MM-DD] [--log <repo-dados>/feed/sync-log.json]

As movimentações novas substituem as antigas a partir de --window-from (ou da data mais antiga
das páginas lidas); as anteriores ficam como estavam. Guarda no máximo 400 dias.
Nenhum dado fica neste repositório: o arquivo é escrito só no repositório privado de dados.

--log guarda, a cada execução, quando cada banco foi sincronizado pelo Open Finance
(lastUpdatedAt das conexões), para descobrir quantas vezes por dia os dados chegam.
"""
import argparse, json, os, sys, datetime as dt


def load(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--connections')
    ap.add_argument('--balances', required=True)
    ap.add_argument('--cards', required=True)
    ap.add_argument('--investments')
    ap.add_argument('--tx', nargs='*', default=[])
    ap.add_argument('--window-from')
    ap.add_argument('--log')
    a = ap.parse_args()

    old = {}
    if os.path.exists(a.out):
        try:
            old = load(a.out)
        except Exception:
            old = {}

    bal = load(a.balances).get('accounts', [])
    cards = {c['id']: c for c in load(a.cards).get('creditCards', [])}
    conns = load(a.connections).get('connections', []) if a.connections else []
    acc = []
    for x in bal:
        c = cards.get(x['id'], {})
        o = {'id': x['id'], 'inst': x.get('institution', ''), 'kind': 'card' if x.get('type') == 'CREDIT' else 'bank',
             'name': (x.get('name') or '').strip(), 'num': x.get('number') or '', 'bal': round(float(x.get('balance') or 0), 2)}
        if o['kind'] == 'card':
            o.update({'lim': c.get('creditLimit', x.get('creditLimit')), 'avail': c.get('availableCreditLimit', x.get('availableCreditLimit')),
                      'brand': c.get('brand'), 'level': c.get('level'), 'due': c.get('balanceDueDate'), 'close': c.get('balanceCloseDate'),
                      'bills': [{'d': b['dueDate'], 'v': round(float(b.get('totalAmount') or 0), 2), 'min': b.get('minimumPaymentAmount')} for b in c.get('bills', []) if b.get('dueDate')]})
        st = x.get('dataStatus') or c.get('dataStatus')
        if st and st.get('isUpdated') is False:
            o['stale'] = st.get('lastUpdatedAt') or True
        acc.append(o)

    inv = None
    if a.investments:
        inv = [{'inst': i.get('institution', ''), 'name': i.get('name', ''), 'type': i.get('type'), 'sub': i.get('subtype'), 'bal': round(float(i.get('balance') or 0), 2),
                'rate': i.get('rate'), 'rt': i.get('rateType'), 'due': i.get('dueDate')}
               for i in load(a.investments).get('investments', []) if i.get('status') != 'TOTAL_WITHDRAWAL' and float(i.get('balance') or 0) > 0]
    elif old.get('inv') is not None:
        inv = old['inv']

    new, froms = {}, []
    for p in a.tx:
        j = load(p)
        if j.get('from'):
            froms.append(j['from'])
        for t in j.get('transactions', []):
            v = t.get('amountInAccountCurrency') if t.get('amountInAccountCurrency') is not None else t.get('amount')
            new[t['id']] = {'id': t['id'], 'a': t['accountId'], 'd': (t.get('date') or '')[:10], 't': (t.get('description') or '').strip(),
                            'v': round(abs(float(v or 0)), 2), 'k': 'C' if t.get('type') == 'CREDIT' else 'D', 'c': t.get('category') or '',
                            **({'p': 1} if t.get('status') == 'PENDING' else {}), **({'m': t['merchant']} if t.get('merchant') else {})}
    wf = a.window_from or (min(froms) if froms else None)
    keep = [t for t in old.get('tx', []) if wf and t.get('d', '') < wf and t['id'] not in new] if new else old.get('tx', [])
    tx = keep + list(new.values())
    lim = (dt.date.today() - dt.timedelta(days=400)).isoformat()
    tx = sorted((t for t in tx if t.get('d', '') >= lim), key=lambda t: (t['d'], t['id']), reverse=True)

    out = {'v': 1, 'src': 'pluggy', 'upd': dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
           'conn': [{'inst': c.get('institution'), 'st': c.get('status'), 'at': c.get('lastUpdatedAt')} for c in conns] or old.get('conn', []),
           'from': min((t['d'] for t in tx), default=None), 'acc': acc, 'inv': inv, 'tx': tx}
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    if a.log:
        log = []
        if os.path.exists(a.log):
            try:
                log = load(a.log)
            except Exception:
                log = []
        snap = {c['inst']: c['at'] for c in out['conn'] if c.get('inst')}
        prev = log[-1]['conn'] if log else {}
        log.append({'t': out['upd'], 'conn': snap, 'novo': sorted(k for k, v in snap.items() if prev.get(k) != v)})
        with open(a.log, 'w', encoding='utf-8') as f:
            json.dump(log[-800:], f, ensure_ascii=False, indent=0)
    print(f"ok: {len(acc)} contas, {len(tx)} movimentações (desde {out['from']}), {len(inv or [])} investimentos ativos, {os.path.getsize(a.out)//1024} KB", file=sys.stderr)


if __name__ == '__main__':
    main()
