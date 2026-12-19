import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__))
import json,re,sys,glob
COLS=['es','en','de','it','pt','fr']
ART={'es':r'(el|la|los|las) ','de':r'(der|die|das) ','it':r"(il |lo |la |i |gli |le |l')",'pt':r'(o|a|os|as) ','fr':r"(le |la |les |l')",'en':r'$^'}
def alts(cell,l):
    out=[]
    for a in cell.split(' / '):
        a=re.sub(r'\s*\(.*?\)','',a).strip()
        a=re.sub('^'+ART[l],'',a) if len(a.split(' ',1))>1 or l in('it','fr') else a
        out.append(a.casefold())
    return out
def load_rows():
    rows=[]
    for f in ['en']+[x for x in ['es','de','it','pt','fr'] if glob.glob(f'{HERE}/lists/{x}.txt')]:
        for line in open(f'{HERE}/lists/{f}.txt',encoding='utf8'):
            line=line.rstrip('\n')
            p=line.split("|"); rows.append(p[1:] if len(p)==7 else p) if len(p)>1 else None
    return rows
def index(rows,l):
    i=COLS.index(l); idx={}
    for r in rows:
        for a in alts(r[i],l): idx.setdefault(a,r)
    return idx
if __name__=='__main__':
    l=sys.argv[1]; key={'pt':'pt'}.get(l,l)
    d=json.load(open(HERE+'/.cache/lemmas.json'))
    idx=index(load_rows(),l)
    n=int(sys.argv[2]) if len(sys.argv)>2 else 1300
    print(' '.join(('='+k if k.casefold() in idx else k)+('' if f[0][0]==k else f'({f[0][0]})') for k,_,f in d[l][:n]))
