import os as _os
HERE=_os.path.dirname(_os.path.abspath(__file__))
import json,sys
sys.path.insert(0,HERE)
from build import main
res=main(report=False)
rows=[];ri={}
lists={}
for l,entries in res.items():
    out=[]
    for word,r in entries:
        k=tuple(r)
        if k not in ri: ri[k]=len(rows); rows.append(list(r))
        out.append([ri[k],word.strip()])
    lists[l]=out
data={'source':'OpenSubtitles 2018 (hermitdave/FrequencyWords), lematizado y curado','rows':rows,'lists':lists}
json.dump(data,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(rows),{l:len(v) for l,v in lists.items()})
