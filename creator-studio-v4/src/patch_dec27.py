# Dec 27, 2026 (Joy): 1) hide the Adventure tab  2) ask for less: no town, state, school or country.
# Runs last in build.py on the finished page `s`. To bring something back, take out its lines and build again.
import re
def once(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
once(",['adventure','Adventure','star']];","];/* Adventure tab hidden Dec 27, 2026 (../adventure/ is kept) */")
once("max-width:560px;margin:0 auto;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}","max-width:520px;margin:0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}")
a=s.index('    <div class="row" style="gap:10px;align-items:flex-end"><div class="field" style="flex:2;min-width:130px"><label for="ct">Town</label>')
z='<input id="cty" maxlength="40" autocomplete="off" value="USA" required></div>\n'
b=s.index(z,a)+len(z); s=s[:a]+s[b:]
once("co=g('cty')||'USA';","co='';")
m=re.search(r"\[ct,ctSel=='__other'\?'town name'.*?\[co,'country','cty'\],",s); assert m; s=s.replace(m.group(0),'')
once("${row('Town',v(S.city))}${row('School',v(S.school))}${row('State',v(S.state))}${row('Country',v(S.country))}","")
once("['Town',f(S.city)],['School',f(S.school)],['State',f(S.state)],['Country',f(S.country)],","")
