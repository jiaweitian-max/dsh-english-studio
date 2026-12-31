"""Build the shipped subset: python3 build_ecdict.py < ecdict.csv (UTF-8)."""
import csv
import gzip
import io
import json
import re
import sys
from pathlib import Path

out = Path(__file__).with_name('ecdict-mini.json.gz')
entries, forms = {}, {}
for row in csv.DictReader(io.TextIOWrapper(sys.stdin.buffer, encoding='utf-8-sig', newline='')):
    word = row['word']
    if not re.fullmatch(r"[a-z]+(?:[ '-][a-z]+)*", word) or len(word) > 48:
        continue
    if not (row['oxford'] == '1' or any(0 < int(row[k] or 0) <= 9000 for k in ('bnc', 'frq'))
            or {'cet4', 'cet6'}.intersection(row['tag'].split())):
        continue
    senses = [s.strip() for s in row['translation'].split(r'\n') if s.strip()]
    if not senses:
        continue
    entries[word] = [row['phonetic'].strip(), '\n'.join(senses[:5])[:480]]
    exchange = dict(item.split(':', 1) for item in row['exchange'].split('/') if ':' in item)
    if '0' not in exchange:
        for key in ('p', 'd', 'i', '3', 's', 'r', 't'):
            form = exchange.get(key)
            if form and form != word and re.fullmatch(r"[a-z]+(?:[ '-][a-z]+)*", form):
                forms.setdefault(form, word)

if len(entries) < 5000:
    raise SystemExit('Incomplete ECDICT input; did not write a resource.')
data = {'entries': entries, 'forms': forms}
encoded = json.dumps(data, ensure_ascii=False, separators=(',', ':'), sort_keys=True).encode()
out.write_bytes(gzip.compress(encoded, compresslevel=9, mtime=0))
print(f'{len(entries)} entries, {len(forms)} inflections, {out.stat().st_size} compressed bytes')
