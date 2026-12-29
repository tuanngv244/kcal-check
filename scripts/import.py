"""Run against the extracted USDA SR Legacy April 2018 CSV directory."""
import csv, json, re, sys, collections
from pathlib import Path

base = Path(sys.argv[1])
def rows(table):
    with open(base / (table + '.csv'), encoding='utf-8') as stream:
        yield from csv.DictReader(stream)

foods = {r['fdc_id']:r['description'] for r in rows('food')}
energy = {r['fdc_id']:float(r['amount']) for r in rows('food_nutrient') if r['nutrient_id']=='1008'}
weights = collections.defaultdict(list)
for row in rows('food_portion'):
    weights[row['fdc_id']].append(row)
menu=[]
for line in Path('data/menu.txt').read_text().splitlines():
    if line.startswith('#'):
        group=line[1:]
        continue
    ids, names=line.split(' ',1)
    cat=group
    if group=='featured':
        cat,names=names.split(' ',1)
    for i,key in enumerate(re.split('[+/]',ids)):
        vi,en=names.split('|')
        if key!=ids:
            vi += (' nướng' if '/' in ids else ' luộc') if i else ' sống'
            en = (('Baked ' if '/' in ids else 'Boiled ') if i else 'Raw ') + en.lower()
        menu.append(dict(id=key,vi=vi,en=en,cat=cat))
if '--inspect' in sys.argv:
    for food in menu:
        key=food['id']
        if key.startswith('vn'):continue
        print(key,food['vi'], ' '.join(p['modifier'].split(',')[0][:12]+':'+p['seq_num'] for p in weights[key] if p['amount']=='1'))
    sys.exit()

# Dinh dưỡng thực hành, pp. 113–115. Energy per documented serving only.
recipes = {47:518,49:326,50:700,51:330,52:275,53:225,55:255,56:422,57:352,
           58:409,59:204,60:353,61:473,62:558,63:428,67:252}
labels={'cup':'cốc','fruit':'quả','slice':'lát','piece':'miếng','tbsp':'muỗng canh',
        'tsp':'muỗng cà phê','fillet':'phi lê','leaf':'lá','clove':'tép','container':'hộp',
        'stalk':'cọng','kernel':'hạt','medium':'quả vừa','large':'quả lớn','small':'quả nhỏ',
        'egg':'quả','croissant':'cái','root':'củ','wedge':'miếng','bunch':'bó'}
custom={'173424':(3,'egg'),'174987':(4,'croissant'),'171705':(4,'fruit'),'168482':(2,'root'),
        '168409':(2,'fruit'),'170457':(6,'medium'),'170393':(5,'root'),'170000':(1,'cup')}
for item in menu:
    key=item['id']
    if key.startswith('vn'):
        number=int(key[2:])
        unit=('tô','bowl') if number in (49,51,52,53,55,56,57) else ('ổ','sandwich') if number in (62,63) else ('phần','serving')
        item.update(kcal=recipes[number],source='Dinh dưỡng thực hành · #'+str(number),units=[[*unit,1]])
        continue
    choices={}
    for p in weights[key]:
        modifier=p['modifier'].lower()
        if not p['amount'] or float(p['amount'])<=0: continue
        if key=='174987' and p['seq_num']!='4': continue
        name=re.split('[ ,(]',modifier)[0].replace('tablespoon','tbsp')
        if key in custom and int(p['seq_num'])==custom[key][0]:
            name=custom[key][1]
        elif name in ('medium','small','large','fruit') and item['cat']!='fruit':
            if 'Trứng' in item['vi']: name='egg'
            else: continue
        if name not in labels or name in choices:continue
        if name=='cup' and any(x in modifier for x in ['mashed','pureed','mashed','cherry tomatoes']):continue
        if p['amount']!='1' and name not in ['cup','tbsp','tsp','fillet']:continue
        choices[name]=[labels[name],name,round(float(p['gram_weight'])/float(p['amount']),4),p['id'],modifier]
    order=['egg','medium','fruit','croissant','root','slice','container','piece','tbsp','tsp','cup','fillet','small','large']
    if key in custom: order.insert(0,custom[key][1])
    if item['cat']=='drink':order.insert(0,'cup')
    if item['cat'] in ['veg','carb'] and key not in custom:order.insert(0,'cup')
    units=sorted(choices.values(),key=lambda x:order.index(x[1]) if x[1] in order else 99)
    item.update(kcal=energy[key],source=foods[key],units=units)
assert len(set(i['id'] for i in menu))==len(menu)
# menu.txt covers the original bilingual subset. Preserve the translated names,
# independent SR records and portion recipes curated in the full catalog.
catalog = Path('data/catalog.json')
current = {item['id']: item for item in json.loads(catalog.read_text())}
for item in menu:
    current.setdefault(item['id'], {}).update(item)
menu = list(current.values())
for item in menu:
    if not all(item.get(lang) for lang in ('vi','en','zh','ja','ko','es')):
        raise ValueError('Missing translations for ' + item['id'])
    if 'parts' in item:
        item['kcal'] = round(sum(energy[key] * grams for key, grams in item['parts']) / 100, 2)
    elif item['id'].isdigit():
        item.update(kcal=energy[item['id']], source=foods[item['id']])
print(len(menu), 'foods,',sum(bool(i['units']) for i in menu),'with household units')
catalog.write_text('[\n'+',\n'.join(json.dumps(f,ensure_ascii=False,separators=(',',':')) for f in menu)+'\n]\n')
