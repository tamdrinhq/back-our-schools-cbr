import json, csv, sys
out = sys.argv[1]
past = json.loads(r'''{"ainslie":{"2023":{"enrol":480,"total":4516854,"base":4201417,"equity":315438},"2024":{"enrol":441,"total":4429232,"base":4199815,"equity":229417},"2025":{"enrol":386,"total":4369484,"base":3968013,"equity":401471},"2026":{"enrol":371,"projActual":5153299,"total":5171136,"base":4005426,"equity":407102,"oneOff":758608}},"black mountain":{"2023":{"enrol":132,"total":7024007,"base":3131269,"equity":3892739},"2024":{"enrol":115,"total":7209071,"base":3494684,"equity":3714387},"2025":{"enrol":109,"total":7184029,"base":3637262,"equity":3546767},"2026":{"enrol":117,"projActual":10275069,"total":10975820,"base":3832162,"equity":3852168,"oneOff":3291490}},"campbell high":{"2023":{"enrol":590,"total":6894268,"base":6279457,"equity":614811},"2024":{"enrol":461,"total":6033891,"base":5465734,"equity":568157},"2025":{"enrol":414,"total":6000173,"base":5400935,"equity":599238},"2026":{"enrol":413,"projActual":6227683,"total":6491200,"base":5614942,"equity":530050,"oneOff":346209}},"campbell":{"2023":{"enrol":336,"total":3389557,"base":3173942,"equity":215615},"2024":{"enrol":328,"total":3479034,"base":3295095,"equity":183939},"2025":{"enrol":308,"total":3531061,"base":3353221,"equity":177840},"2026":{"enrol":289,"projActual":3813221,"total":3766902,"base":3323129,"equity":202130,"oneOff":241642}},"dickson college":{"2023":{"enrol":846,"total":9294045,"base":7453867,"equity":1840178},"2024":{"enrol":841,"total":9664216,"base":7801352,"equity":1862863},"2025":{"enrol":915,"total":10581945,"base":8837299,"equity":1744647},"2026":{"enrol":989,"projActual":11090524,"total":11694874,"base":9793044,"equity":1701225,"oneOff":200606}},"lyneham high":{"2023":{"enrol":1061,"total":10989087,"base":10168946,"equity":820141},"2024":{"enrol":1050,"total":11411646,"base":10606575,"equity":805071},"2025":{"enrol":1042,"total":12129571,"base":10943939,"equity":1185632},"2026":{"enrol":1029,"projActual":13088955,"total":13684423,"base":11159988,"equity":1183131,"oneOff":1341304}},"lyneham":{"2023":{"enrol":528,"total":4906020,"base":4404591,"equity":501429},"2024":{"enrol":533,"total":5099028,"base":4610275,"equity":488753},"2025":{"enrol":536,"total":5577820,"base":4984169,"equity":593651},"2026":{"enrol":545,"projActual":6378146,"total":6073408,"base":5135440,"equity":648619,"oneOff":289349}},"majura":{"2023":{"enrol":793,"total":6704747,"base":6160457,"equity":544290},"2024":{"enrol":796,"total":7226924,"base":6778163,"equity":448760},"2025":{"enrol":778,"total":7351906,"base":6834674,"equity":517232},"2026":{"enrol":748,"projActual":9186419,"total":9782700,"base":6621212,"equity":514581,"oneOff":2646907}},"north ainslie":{"2023":{"enrol":633,"total":5945668,"base":5200265,"equity":745403},"2024":{"enrol":613,"total":5872481,"base":5098340,"equity":774141},"2025":{"enrol":562,"total":5878885,"base":5089707,"equity":789178},"2026":{"enrol":570,"projActual":6650246,"total":6549289,"base":5348407,"equity":834674,"oneOff":366208}},"o'connor cooperative":{"2023":{"enrol":67,"total":1242554,"base":1191013,"equity":51541},"2024":{"enrol":81,"total":1352626,"base":1286460,"equity":66166},"2025":{"enrol":83,"total":1422244,"base":1387421,"equity":34824},"2026":{"enrol":78,"projActual":1583300,"total":1477026,"base":1390382,"equity":73125,"oneOff":13519}},"turner":{"2023":{"enrol":451,"total":5674053,"base":4324706,"equity":1349347},"2024":{"enrol":397,"total":5206921,"base":4242891,"equity":964030},"2025":{"enrol":355,"total":4813993,"base":4113722,"equity":700272},"2026":{"enrol":323,"projActual":5176074,"total":5804884,"base":3991694,"equity":684901,"oneOff":1128289}}}''')
y27 = {  # key: (enrol2026, total, base, equity, exceptions)
 "ainslie":(371,4720046,4137238,582807,0),"north ainslie":(570,6756040,5467443,1288597,0),
 "campbell":(289,3860826,3436747,424079,0),"campbell high":(413,6091828,5722007,369821,0),
 "majura":(748,7955895,6972511,701488,281896),"lyneham":(545,6469939,5350464,1119475,0),
 "lyneham high":(1029,13139576,11606696,1532880,0),"turner":(323,4855416,4039723,815693,0),
 "o'connor cooperative":(78,1595817,1436058,159760,0),"dickson college":(989,11169078,9602064,1567014,0),
 "black mountain":(117,11440397,4086336,7354061,0)}
meta = { # id, name, type, years, suburb, lat, lon, osm, act_rank (of 92 by % change vs 2026 projected actual; 1 = largest cut)
 "ainslie":("ainslie-primary","Ainslie Primary School","Primary (P–6)","Braddon",-35.2733784,149.1395941,"way/547147145",9),
 "north ainslie":("north-ainslie-primary","North Ainslie Primary School","Primary (P–6)","Ainslie",-35.2547957,149.1471574,"way/51318373",58),
 "campbell":("campbell-primary","Campbell Primary School","Primary (P–6)","Campbell",-35.2899448,149.1565619,"way/53072779",54),
 "campbell high":("campbell-high","Campbell High School","High (7–10)","Campbell",-35.2777040,149.1468083,"way/51537581",29),
 "majura":("majura-primary","Majura Primary School","Primary (P–6)","Watson",-35.2381569,149.1551360,"way/15881039",1),
 "lyneham":("lyneham-primary","Lyneham Primary School","Primary (P–6)","Lyneham",-35.2515840,149.1260377,"relation/13931980",56),
 "lyneham high":("lyneham-high","Lyneham High School","High (7–10)","Lyneham",-35.2521400,149.1295787,"way/20211272",43),
 "turner":("turner-school","Turner School","Primary (P–6)","Turner",-35.2646881,149.1259577,"way/19853797",15),
 "o'connor cooperative":("oconnor-cooperative","O'Connor Cooperative School","Early childhood (P–2)","O'Connor",-35.2610554,149.1201815,"way/695887698",47),
 "dickson college":("dickson-college","Dickson College","College (11–12)","Dickson",-35.2488795,149.1532008,"way/57922282",45),
 "black mountain":("black-mountain","Black Mountain School","Specialist (7–12)","O'Connor",-35.2648595,149.1130609,"way/51372028",83)}

fpast = json.loads(r'''{"amaroo":{"2023":[1829,18192046,15526844,2665201],"2024":[1802,18914501,16258164,2656338],"2025":[1683,19118658,16430542,2688116],"2026":[1606,20680695,22212287,16206205,2893467,3112615]},"aunty agnes shea":{"2025":[81,3499984,3401429,98554],"2026":[181,3847487,4002698,3505283,238373,259043]},"franklin":{"2023":[490,4883380,4348799,534581],"2024":[534,5644227,4608082,1036145],"2025":[543,6031226,4964604,1066622],"2026":[549,7116264,6615817,5186050,1203391,226376]},"gold creek":{"2023":[1308,14107064,11734447,2372617],"2024":[1342,14807792,12461697,2346095],"2025":[1344,15618109,13086411,2531698],"2026":[1339,17490913,18197682,13630257,2873194,1694231]},"gungahlin college":{"2023":[1161,11232162,10297465,934697],"2024":[1118,11342869,10294058,1048811],"2025":[1114,12107687,10776807,1330880],"2026":[1137,12738746,12951615,11463645,1487970,0]},"harrison":{"2023":[1602,15687450,13530794,2156657],"2024":[1514,15275041,13459859,1815182],"2025":[1427,15261905,13498835,1763070],"2026":[1386,17060886,18006581,13680817,1869989,2455775]},"margaret hendry":{"2023":[641,6338678,5635605,703073],"2024":[688,6822701,6027356,795345],"2025":[735,7820915,6687247,1133668],"2026":[818,9632323,10430299,7270364,1232961,1926975]},"neville bonner":{"2023":[787,6971782,6111416,860366],"2024":[737,6981023,6116814,864209],"2025":[695,7127103,6301770,825333],"2026":[657,7954544,8286029,6088390,901195,1296445]},"ngunnawal":{"2023":[745,7499742,6044635,1455107],"2024":[742,7783328,6298496,1484832],"2025":[749,8214857,6623844,1591012],"2026":[731,9125864,9279356,6850461,1625159,803736]},"palmerston":{"2023":[782,7085520,6227888,857632],"2024":[768,7372361,6474880,897481],"2025":[737,7649577,6548692,1100885],"2026":[691,9789878,10241305,6447598,1143352,2650356]},"shirley smith":{"2024":[78,3423995,3286512,137483],"2025":[188,3698924,3389582,309342],"2026":[323,5536611,5722134,4760086,493327,468722]},"throsby":{"2023":[322,4049905,3299151,750754],"2024":[351,4112414,3766971,345442],"2025":[398,4715725,4202451,513274],"2026":[375,5275510,5889586,4073025,469126,1347434]}}''')
for k,v in fpast.items():
    d={}
    for y,a in v.items():
        d[y]={"enrol":a[0],"projActual":a[1],"total":a[2],"base":a[3],"equity":a[4],"oneOff":a[5]} if y=="2026" else {"enrol":a[0],"total":a[1],"base":a[2],"equity":a[3]}
    past[k]=d
y27.update({"amaroo":(1606,20984079,17025573,3049863,908643),"aunty agnes shea":(181,3925052,3551732,373319,0),
 "franklin":(549,7174451,5465953,1708498,0),"gold creek":(1339,17872574,14626422,3246153,0),
 "gungahlin college":(1137,12912184,11349461,1562723,0),"harrison":(1386,16427376,14144963,2282413,0),
 "margaret hendry":(818,9516061,7676233,1839828,0),"neville bonner":(657,7694501,6354694,1339807,0),
 "ngunnawal":(731,9079820,7337298,1742522,0),"palmerston":(691,8813791,6891400,1395233,527158),
 "shirley smith":(323,5512216,4927027,585189,0),"throsby":(375,4861505,4220517,640988,0)})
fmeta={
 "amaroo":("amaroo","Amaroo School","Combined (P–10)","Amaroo",-35.165599,149.127458,"node/5183475363",57),
 "aunty agnes shea":("aunty-agnes-shea-high","Aunty Agnes Shea High School","High (7–10)","Taylor",-35.152100,149.109624,"way/762985171",62),
 "franklin":("franklin-primary","Franklin Primary School","Primary (P–6)","Franklin",-35.196246,149.144807,"way/221077611",48),
 "gold creek":("gold-creek","Gold Creek School","Combined (P–10)","Nicholls",-35.179954,149.095173,"relation/7265816",63),
 "gungahlin college":("gungahlin-college","Gungahlin College","College (11–12)","Gungahlin",-35.185457,149.129890,"way/147809718",55),
 "harrison":("harrison","Harrison School","Combined (P–10)","Harrison",-35.199758,149.152253,"way/23099945",23),
 "margaret hendry":("margaret-hendry","Margaret Hendry School","Primary (P–6)","Taylor",-35.152010,149.112419,"way/675336463",35),
 "neville bonner":("neville-bonner","Neville Bonner Primary School","Primary (P–6)","Bonner",-35.161903,149.140661,"way/227402402",26),
 "ngunnawal":("ngunnawal-primary","Ngunnawal Primary School","Primary (P–6)","Ngunnawal",-35.168807,149.110955,"way/895154137",40),
 "palmerston":("palmerston-primary","Palmerston District Primary School","Primary (P–6)","Palmerston",-35.196906,149.120819,"relation/9967179",6),
 "shirley smith":("shirley-smith-high","Shirley Smith High School","High (7–10)","Kenny",-35.210348,149.153726,"way/941998471",41),
 "throsby":("throsby","Throsby School","Primary (P–6)","Throsby",-35.192286,149.165600,"way/616094425",11)}
schools=[]
for k,m in list(meta.items())+list(fmeta.items()):
    p=past[k]; e,t,b,q,x=y27[k]
    d={"id":m[0],"name":m[1],"type":m[2],"suburb":m[3],"lat":m[4],"lon":m[5],"osm":m[6],"group":"inner-north" if k in meta else "feeder",
       "budgets":{y:p[y] for y in ["2023","2024","2025","2026"] if y in p}}
    d["budgets"]["2027"]={"enrol":e,"total":t,"base":b,"equity":q,"exceptions":x,"status":"projected"}
    pa=p["2026"]["projActual"]; tb=p["2026"]["total"]
    d["change"]={"vs2026ProjectedActual_$":t-pa,"vs2026ProjectedActual_pct":round((t/pa-1)*100,2),
                 "vs2026Budget_$":t-tb,"vs2026Budget_pct":round((t/tb-1)*100,2),
                 "vs2025Budget_pct":round((t/p["2025"]["total"]-1)*100,2) if "2025" in p else None,
                 "oneOff2026_$":p["2026"]["oneOff"],
                 "perStudent2026ProjActual":round(pa/p["2026"]["enrol"]),"perStudent2027":round(t/e),
                 "actRankOf92_byPctCut":m[7]}
    schools.append(d)
schools.sort(key=lambda s:s["change"]["vs2026ProjectedActual_pct"])
src={"budgets2027":"S1","budgetsPast":"S2","locations":"S20"}
with open(f"{out}/data/inner-north-schools.json","w",encoding="utf-8") as f:
    json.dump({"generated":"2026-12-07","captured":"7 Dec 2026, 03:30 AEDT-ish (S1 page is updated without notice)","feederDefinition":"Gungahlin public schools whose suburbs are in the shared Dickson College / Gungahlin College priority enrolment area, plus Shirley Smith High (shared high-school PEA with Watson and Downer). Source S27.","sources":src,"notes":"See data/METHODOLOGY.md","schools":schools},f,indent=1,ensure_ascii=False)
with open(f"{out}/data/inner-north-school-budgets.csv","w",newline="",encoding="utf-8") as f:
    w=csv.writer(f); w.writerow(["group","school","year","enrolments","total_budget","base_allocation","ses_equity","one_off_adjustment_2026","projected_actual_expenditure_2026","exceptions_2027","status","source"])
    for s in schools:
        for y,v in s["budgets"].items():
            w.writerow([s["group"],s["name"],y,v.get("enrol"),v.get("total"),v.get("base"),v.get("equity"),v.get("oneOff",""),v.get("projActual",""),v.get("exceptions",""),"projected" if y=="2027" else "published","S1" if y=="2027" else "S2"])
gj={"type":"FeatureCollection","features":[{"type":"Feature","geometry":{"type":"Point","coordinates":[s["lon"],s["lat"]]},"properties":{"id":s["id"],"group":s["group"],"name":s["name"],"type":s["type"],"suburb":s["suburb"],"osm":s["osm"],"pct_change_2027_vs_2026_projected_actual":s["change"]["vs2026ProjectedActual_pct"],"change_$":s["change"]["vs2026ProjectedActual_$"]}} for s in schools]}
with open(f"{out}/data/inner-north-schools.geojson","w",encoding="utf-8") as f:
    json.dump(gj,f,indent=1,ensure_ascii=False)
for s in schools:
    if s["group"]!="inner-north": continue
    c=s["change"]; print(f'{s["name"]:30} {c["vs2026ProjectedActual_$"]:>11,} {c["vs2026ProjectedActual_pct"]:>7}%  vsBudget {c["vs2026Budget_pct"]:>7}%  vs2025 {c["vs2025Budget_pct"]:>6}%  oneOff {c["oneOff2026_$"]:>10,}  $/st {c["perStudent2026ProjActual"]}->{c["perStudent2027"]}')
IN=[s for s in schools if s["group"]=="inner-north"]
tot27=sum(s["budgets"]["2027"]["total"] for s in IN); pa=sum(s["budgets"]["2026"]["projActual"] for s in IN); tb=sum(s["budgets"]["2026"]["total"] for s in IN)
print("TOTAL",tot27,pa,tot27-pa,round((tot27/pa-1)*100,2),"vs budget",tb,tot27-tb,round((tot27/tb-1)*100,2))
cuts=[s for s in IN if s["change"]["vs2026ProjectedActual_$"]<0]; print("cuts",len(cuts),sum(s["change"]["vs2026ProjectedActual_$"] for s in cuts))

F=[s for s in schools if s["group"]=="feeder"]
for s in F: print("F",s["name"],s["change"]["vs2026ProjectedActual_$"],s["change"]["vs2026ProjectedActual_pct"],s["change"]["actRankOf92_byPctCut"])
print("feeder total change", sum(s["change"]["vs2026ProjectedActual_$"] for s in F))
