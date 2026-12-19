import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__))
import sys, re, collections, simplemma, json
langs={'es':'es','en':'en','de':'de','it':'it','pt_br':'pt','fr':'fr'}
out={}
for f,l in langs.items():
    c=collections.Counter(); forms=collections.defaultdict(collections.Counter)
    for i,line in enumerate(open(f'{HERE}/.cache/{f}.txt',encoding='utf8')):
        if i>=20000: break
        w,n=line.split(); n=int(n)
        if not re.fullmatch(r"[^\W\d_]+(['-][^\W\d_]+)*",w): continue
        lem=simplemma.lemmatize(w,lang=l)
        if l!='de': lem=lem.lower()
        c[lem]+=n; forms[lem][w]+=n
    out[l]=[(k,v,forms[k].most_common(3)) for k,v in c.most_common(1600)]
json.dump(out,open(HERE+'/.cache/lemmas.json','w'),ensure_ascii=False)
for l in out: print(l, ' '.join(k for k,_,_ in out[l][:120]),'\n')
