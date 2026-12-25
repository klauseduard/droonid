#!/usr/bin/env python3
"""Attacks by front sector in the morning statements of Ukraine's General Staff (Telegram, GeneralStaffZSU).

Reads data/raw/telegram-2026-10-11/genstaff.jsonl (not in the repository) and writes data/airwar/front-by-day.json: for
each day of 1 October to 30 November 2026 the statement's address, the total of combat clashes, and the attacks that it
names for each sector. A statement of 08:00 speaks of the day before. A day whose sentence gives no number is left out of
that sector's average, never counted as nought. Run: python3 -I tools/count-front.py
"""
import datetime as dt, json, re

WORDS = {'одну': 1, 'одна': 1, 'один': 1, 'одне': 1, 'дві': 2, 'два': 2, 'двічі': 2, 'двох': 2, 'три': 3, 'тричі': 3, 'трьох': 3, 'чотири': 4,
         'чотирьох': 4, 'п’ять': 5, 'шість': 6, 'сім': 7, 'вісім': 8, 'дев’ять': 9, 'десять': 10, 'одинадцять': 11, 'дванадцять': 12, 'тринадцять': 13,
         'чотирнадцять': 14, 'п’ятнадцять': 15, 'шістнадцять': 16, 'сімнадцять': 17, 'вісімнадцять': 18, 'дев’ятнадцять': 19, 'двадцять': 20,
         'тридцять': 30, 'сорок': 40, 'п’ятдесят': 50, 'шістдесят': 60}
SECTORS = {'Північно-Слобожанськ': 'n-slob', 'Південно-Слобожанськ': 's-slob', 'Куп’янськ': 'kupjansk', 'Лиманськ': 'loman', 'Слов’янськ': 'slovjansk',
           'Краматорськ': 'kramatorsk', 'Костянтинівськ': 'kostjan', 'Покровськ': 'pokrovsk', 'Олександрівськ': 'oleksandr', 'Гуляйпільськ': 'huljai',
           'Оріхівськ': 'orihhiv', 'Придніпровськ': 'dnipro'}
NONE = re.compile(r'не проводи|не намага|не зафіксован|не здійснюв|не вів|не атакува|без суттєвих|дій не')
NUM = re.compile(r'(?<![\w’])(\d+|' + '|'.join(sorted(map(re.escape, WORDS), key=len, reverse=True)) + r')(?![\w’])')
ONE = re.compile(r'(проводили|провели|здійснив|здійснили) атаку\b|зупинили спробу')


def number(low):
    x = [int(v) if v.isdigit() else WORDS[v] for v in NUM.findall(low)]
    if x: return x[0] + x[1] if len(x) > 1 and x[0] in (20, 30, 40, 50, 60) and x[1] < 10 and re.search(r'(двадцять|тридцять|сорок|десят) [\w’]+ (атак|раз|штурм|бо)', low) else x[0]
    return 1 if ONE.search(low) else None


days = {}
for line in open('data/raw/telegram-2026-10-11/genstaff.jsonl', encoding='utf8'):
    row = json.loads(line)
    t = re.sub(r'\s+', ' ', row['text']).replace("'", '’').replace('ʼ', '’')
    m = re.search(r'станом на 0?8[:.]00 (\d\d)\.(\d\d)\.2026', t)
    if not m: continue
    day = (dt.date(2026, int(m[2]), int(m[1])) - dt.timedelta(1)).isoformat()
    if not '2026-10-01' <= day <= '2026-11-30' or day in days: continue
    c = re.search(r'(\d+) бойов\w+ зіткнен', t)
    d = days[day] = {'date': day, 'statement': f"https://t.me/GeneralStaffZSU/{row['id']}", 'clashes': int(c[1]) if c else None, 'sectors': {}}
    for s in re.split(r'(?<=[.!]) (?=[А-ЯІЇЄ])', t):
        names = [v for k, v in SECTORS.items() if k in s]
        if 'напрямк' not in s or not names: continue
        low = s.lower()
        # «49 обстрілів» are shellings, not attacks; the attacks of such a day stand in another sentence, if at all
        if 'обстріл' in low and not re.search(r'атак|зіткнен|штурм|намага|наступальн', low): continue
        n = 0 if NONE.search(low) else number(low)
        # a number for two sectors together cannot be divided between them, so only «no attacks» is taken from such a sentence
        if n is None or (len(names) > 1 and n and 'курськ' not in low): continue
        for nm in names: d['sectors'].setdefault(nm, n)
out = {'source': "General Staff of the Armed Forces of Ukraine, morning statements, Telegram GeneralStaffZSU", 'period': ['2026-10-01', '2026-11-30'],
       'dayRule': 'the statement of 08:00 counts for the day before', 'days': [days[k] for k in sorted(days)]}
for d in out['days']:
    assert d['clashes'] is None or sum(d['sectors'].values()) <= d['clashes'], d
json.dump(out, open('data/airwar/front-by-day.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
T = sum(d['clashes'] or 0 for d in out['days']); S = {}
for d in out['days']:
    for k, v in d['sectors'].items(): S.setdefault(k, []).append(v)
print(len(out['days']), 'days,', T, 'clashes,', round(T / len(out['days'])), 'a day; by sector', sum(map(sum, S.values())), f'= {100 * sum(map(sum, S.values())) / T:.0f} %')
for k, v in sorted(S.items(), key=lambda x: -sum(x[1]) / len(x[1])): print(f'  {k:10} {len(v)} days, {sum(v) / len(v):.1f} a day, most {max(v)}')
