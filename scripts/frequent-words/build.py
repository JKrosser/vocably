import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__))
import json,re,sys
sys.path.insert(0,HERE)
from cov import COLS,alts
LANGS=['en','es','de','it','pt','fr']
def parse(l):
    skip=set();alias={};new={}
    try: lines=open(f'{HERE}/lists/{l}.txt',encoding='utf8').read().splitlines()
    except FileNotFoundError: return skip,alias,new,[]
    rows=[]
    for line in lines:
        if not line.strip(): continue
        if line.startswith('-'): skip.update(line[1:].split()); continue
        if '>' in line and '|' not in line:
            a,b=line.split('>',1)
            if b=='-': skip.add(a)
            else: alias[a]=b
            continue
        p=line.split('|')
        if l=='en': rows.append(p); continue
        assert len(p)==7,(l,line)
        new[p[0]]=p[1:]; rows.append(p[1:])
    return skip,alias,new,rows
def main(report=True):
    allrows=[];parsed={}
    for l in LANGS:
        parsed[l]=parse(l); allrows+=parsed[l][3]
    d=json.load(open(HERE+'/.cache/lemmas.json'))
    result={}
    for l in LANGS:
        if l=='en':
            result['en']=[(r[1],r) for r in parsed['en'][3]][:1000]; continue
        if not parsed[l][3] and not parsed[l][0]: continue
        skip,alias,new,_=parsed[l]; i=COLS.index(l)
        idx={}
        for r in allrows:
            for a,raw in zip(alts(r[i],l),r[i].split(' / ')): idx.setdefault(a,(r,raw))
        out=[];seen=set();missing=[]
        for k,_,f in d[l]:
            if len(out)>=1000: break
            if k in skip: continue
            if k in new: r=new[k]; hit=(r,r[i].split(' / ')[0])
            else:
                key=alias.get(k,k)
                hit=idx.get(alts(key,l)[0])
            if not hit: missing.append(k); continue
            r,raw=hit
            word=re.sub(r'\s*\((?!.*\)).*?\)','',raw).strip() if False else raw.strip()
            sig=(word.casefold(),)
            if sig in seen: continue
            seen.add(sig); out.append((word,r))
        result[l]=out
        if report: print(l,len(out),'missing:',' '.join(missing))
    return result
if __name__=='__main__': main()
