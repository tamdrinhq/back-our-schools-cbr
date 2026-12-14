"""Add each school's ACT-wide funding-per-student rank to the site data.

Reads data/act-2027-all-schools.csv (every school in the S1 2027 budget table:
2026 enrolments and 2027 total projected budget; Whitlam has no figures and is left out),
ranks all 92 schools by budget per student (1 = the most per student), and writes
change.actRankOf92_byPerStudent2027 into data/inner-north-schools.json, the CSV export and site/data.js.
Run from the repository root:  python3 data/add_per_student_rank.py
"""
import csv, json, re

rows = list(csv.DictReader(open('data/act-2027-all-schools.csv', encoding='utf-8')))
assert len(rows) == 92, len(rows)
ps = lambda r: int(r['total_projected_budget_2027']) / int(r['enrolments_2026'])
rows.sort(key=lambda r: -ps(r))

# S1 shortens some names ("Palmerston Dist Primary", "Margaret Hendry Primary"), so match on a simplified key.
def key(n):
    n = n.lower().replace('district', 'dist').replace('margaret hendry school', 'margaret hendry primary')
    n = re.sub(r'\b(school)\b', '', n)
    return re.sub(r'[^a-z]', '', n)
rank = {key(r['school']): i + 1 for i, r in enumerate(rows)}

path = 'data/inner-north-schools.json'
d = json.load(open(path, encoding='utf-8'))
for s in d['schools']:
    r = rank[key(s['name'])]
    # Our per-student figure must equal the one computed from the all-schools table.
    row = rows[r - 1]
    assert round(ps(row)) == round(s['change']['perStudent2027']), (s['name'], ps(row), s['change']['perStudent2027'])
    s['change']['actRankOf92_byPerStudent2027'] = r
json.dump(d, open(path, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

# site/data.js holds the same school list on one line.
js = 'site/data.js'
head = open(js, encoding='utf-8').read().split('window.SCHOOLS=', 1)[0]
open(js, 'w', encoding='utf-8').write(head + 'window.SCHOOLS=' + json.dumps(d['schools'], ensure_ascii=False) + ';\n')

# CSV export: add the column if it isn't there yet, then write the same file for the site's download link.
cp = 'data/inner-north-school-budgets.csv'
c = list(csv.reader(open(cp, encoding='utf-8')))
col = 'act_rank_of_92_per_student_2027'
if col not in c[0]:
    c[0].append(col)
    byname = {s['name']: s['change']['actRankOf92_byPerStudent2027'] for s in d['schools']}
    for line in c[1:]:
        line.append(str(byname[line[1]]))
for out in (cp, 'site/data/inner-north-school-budgets.csv'):
    with open(out, 'w', newline='', encoding='utf-8') as f:
        csv.writer(f).writerows(c)

for s in sorted(d['schools'], key=lambda s: s['change']['actRankOf92_byPerStudent2027']):
    print(s['change']['actRankOf92_byPerStudent2027'], s['name'])
