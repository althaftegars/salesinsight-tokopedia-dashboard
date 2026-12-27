"""python olah.py arsip-kaggle.zip"""
import csv, sys, io, zipfile, json, re
from datetime import datetime, timezone, timedelta
from collections import Counter
csv.field_size_limit(20000000)
source=zipfile.ZipFile(sys.argv[1]).open('tokopedia_products_with_review.csv')
rows=csv.DictReader(io.TextIOWrapper(source,encoding='utf-8-sig'))
seen=set()
out=[]
audit=Counter()
months=Counter()
zone=timezone(timedelta(hours=7))
for r in rows:
    audit['baris']+=1
    key=r['product_id']
    if key in seen:
        audit['duplikat']+=1
        continue
    seen.add(key)
    category=r['category'].split('|')[0].replace('_',' ').title() or 'Tanpa kategori'
    city=r['shop_location'].replace('Kota Administrasi ','').strip()
    sold=int(float(r['count_sold'])) if r['count_sold'] not in ('None','','nan') else None
    if sold is None: audit['terjual_kosong']+=1
    dates=re.findall(r'\d+',r['review_time'])
    ratings=re.findall(r'\d+',r['review_rating'])
    assert len(dates)==len(ratings)
    history={}
    for ts,star in zip(dates,ratings):
        m=datetime.fromtimestamp(int(ts),zone).strftime('%Y-%m')
        months[m]+=1
        history.setdefault(m,[0]*5)[int(star)-1]+=1
    out.append(dict(id=key,name=r['name'],cat=category,city=city,shop=r['shop_id'],price=int(float(r['price'])),sold=sold,official=r['is_official']=='True',history=history))
print(audit,len(out),len(set(o['shop'] for o in out)),sum(o['sold'] or 0 for o in out),min(months),max(months),sum(months.values()))
print(sorted(set(o['cat'] for o in out)),months.most_common(5))
with open('data/produk.json','w',encoding='utf8') as f:
    json.dump(out,f,ensure_ascii=False,separators=(',',':'))
