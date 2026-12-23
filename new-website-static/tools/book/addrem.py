import json,sys
p='/home/user/work/site/removed.json'; d=json.load(open(p,encoding='utf-8'))
d[sys.argv[1]]=[sys.argv[2],sys.argv[3]]; json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=0)
