# -*- coding: utf-8 -*-
# Reference simulator for Da Liu Ren nine gates, for cross-checking classical examples.
BR = "子丑寅卯辰巳午未申酉戌亥"
ST = "甲乙丙丁戊己庚辛壬癸"
B_ELEM = {"子":"水","丑":"土","寅":"木","卯":"木","辰":"土","巳":"火","午":"火","未":"土","申":"金","酉":"金","戌":"土","亥":"水"}
S_ELEM = {"甲":"木","乙":"木","丙":"火","丁":"火","戊":"土","己":"土","庚":"金","辛":"金","壬":"水","癸":"水"}
KE = {"木":"土","土":"水","水":"火","火":"金","金":"木"}
JI = {"甲":2,"乙":4,"丙":5,"丁":7,"戊":5,"己":7,"庚":8,"辛":10,"壬":11,"癸":1}
LODGED = {"寅":["甲"],"辰":["乙"],"巳":["丙","戊"],"未":["丁","己"],"申":["庚"],"戌":["辛"],"亥":["壬"],"丑":["癸"]}
YANG_BR = set("子寅辰午申戌")
YANG_ST = set("甲丙戊庚壬")
MENG = set("寅申巳亥"); ZHONG = set("子午卯酉"); JI_SEASON = set("辰戌丑未")
XING = {"寅":"巳","巳":"申","申":"寅","丑":"戌","戌":"未","未":"丑","子":"卯","卯":"子"}
SELF = set("辰午酉亥")
CHONG = {BR[i]:BR[(i+6)%12] for i in range(12)}
YIMA = {"申":"寅","子":"寅","辰":"寅","寅":"申","午":"申","戌":"申","巳":"亥","酉":"亥","丑":"亥","亥":"巳","卯":"巳","未":"巳"}
SANHE_NEXT = {"丑":"巳","巳":"酉","酉":"丑","未":"亥","亥":"卯","卯":"未","子":"辰","辰":"申","申":"子","寅":"午","午":"戌","戌":"寅"}
HE_ST = {"甲":"己","己":"甲","乙":"庚","庚":"乙","丙":"辛","辛":"丙","丁":"壬","壬":"丁","戊":"癸","癸":"戊"}

def elem_b(b): return B_ELEM[b]
def elem_s(s): return S_ELEM[s]
def up(g,off): return BR[(BR.index(g)+off)%12]
def down(u,off): return BR[(BR.index(u)-off)%12]

def courses(day, hb, yj):
    ds, db = day[0], day[1]
    off = (BR.index(yj)-BR.index(hb))%12
    k1 = up(BR[JI[ds]], off); k2 = up(k1, off)
    k3 = up(db, off); k4 = up(k3, off)
    # (idx, lower branch, upper branch, lower element, is_stem_lower)
    return off, [
        (0, BR[JI[ds]], k1, elem_s(ds), True),
        (1, k1, k2, elem_b(k1), False),
        (2, db, k3, elem_b(db), False),
        (3, k3, k4, elem_b(k3), False),
    ]

def rel(c, zei):
    # does this course have 下贼上 (zei=True) or 上克下 (zei=False)?
    _,_,u,le,_ = c
    ue = elem_b(u)
    if zei: return KE.get(le)==ue
    return KE.get(ue)==le

def shehai_depth(c, zei, include_start=False, include_end=False):
    _, d, u, le, _ = c
    ue = elem_b(u)
    di, ui = BR.index(d), BR.index(u)
    cnt = 0
    steps = (ui - di) % 12
    if steps == 0: steps = 12
    positions = []
    start = 0 if include_start else 1
    end = steps if include_end else steps-1
    for k in range(start, end+1):
        g = BR[(di+k)%12]
        items = [(g, elem_b(g))] + [(s, elem_s(s)) for s in LODGED.get(g, [])]
        for _name, e in items:
            if zei:
                if KE.get(e)==ue: cnt += 1
            else:
                if KE.get(ue)==e: cnt += 1
    return cnt

def dedupe(cs):
    seen=set(); out=[]
    for c in cs:
        key=c[2]  # upper god determines the course uniquely
        if key in seen: continue
        seen.add(key); out.append(c)
    return out

def resolve_kede(cs, zei, ds, off, sh_mode="daquan", include_start=False, dedupe_cands=True):
    hits=[c for c in cs if rel(c,zei)]
    if dedupe_cands: hits=dedupe(hits)
    if len(hits)==1:
        return hits[0][2], ("重审" if zei else "元首"), []
    yang = ds in YANG_ST
    bi=[c for c in hits if (c[2] in YANG_BR)==yang]
    if len(bi)==1:
        return bi[0][2], "知一", []
    pool = bi if bi else hits
    notes=[]
    if sh_mode=="daquan":
        scored=[(shehai_depth(c,zei,include_start),c) for c in pool]
        best=max(s for s,_ in scored); pool=[c for s,c in scored if s==best]
        if len(pool)==1: return pool[0][2], "涉害", [best]
    # rank 孟 > 仲 > 季 by down branch
    def rank(c):
        d=c[1]
        return 0 if d in MENG else (1 if d in ZHONG else 2)
    bestr=min(rank(c) for c in pool); pool=[c for c in pool if rank(c)==bestr]
    if len(pool)==1:
        return pool[0][2], "见机" if bestr==0 else ("察微" if bestr==1 else "涉害"), notes
    # 复等/缀瑕: 阳日干上神(course0 upper) else 支上神(course2 upper), fallback first course order
    pref = cs[0][2] if yang else cs[2][2]
    pick = next((c[2] for c in pool if c[2]==pref), pool[0][2])
    return pick, "缀瑕", notes

def fuyin(day, cs):
    ds, db = day[0], day[1]
    yang = ds in YANG_ST
    k1, k3 = cs[0][2], cs[2][2]
    # 有克 (only 乙/癸)
    has_zei=any(rel(c,True) for c in cs); has_ke=any(rel(c,False) for c in cs)
    if has_zei: chu = next(c[2] for c in cs if rel(c,True)); kind="伏吟有克"
    elif has_ke: chu = next(c[2] for c in cs if rel(c,False)); kind="不虞"
    else:
        chu = k1 if yang else k3; kind = "自任" if yang else "自信"
    # middle: if chu self-xing, take opposite axis (阳日支上神/阴日干上神); else chu's xing
    if chu in SELF:
        # 颠倒日辰：初传若是干上神则取支上神，若是支上神则取干上神。
        # 乙日有克，初传辰=干上神而自刑，亦取支上神（不因乙为阴日而仍取干上）。
        zhong = k3 if chu == k1 else k1
        if zhong == chu:
            zhong = CHONG[chu]
    else:
        zhong = XING[chu]
    # last: if zhong is xing target == chu (mutual 子卯), take chong(zhong); elif zhong self-xing, chong; else xing
    if zhong in SELF:
        mo = CHONG[zhong]
    elif XING.get(zhong) == chu:
        mo = CHONG[zhong]
    else:
        mo = XING[zhong]
    return [chu,zhong,mo], kind

def derive(day, hb, yj, sh_mode="daquan", include_start=False, dedupe_cands=True):
    ds, db = day[0], day[1]
    off, cs = courses(day,hb,yj)
    if off==0: return fuyin(day,cs)
    if off==6:
        zei=[c for c in cs if rel(c,True)]; ke=[c for c in cs if rel(c,False)]
        if zei or ke:
            chu,kind,_=resolve_kede(cs, bool(zei), ds, off, sh_mode, include_start, dedupe_cands)
            return [chu, up(chu,off), up(up(chu,off),off)], "返吟-"+kind
        return [YIMA[db], cs[2][2], cs[0][2]], "无亲"
    zei=any(rel(c,True) for c in cs); ke=any(rel(c,False) for c in cs)
    if zei or ke:
        chu,kind,notes=resolve_kede(cs, bool(zei), ds, off, sh_mode, include_start, dedupe_cands)
        return [chu, up(chu,off), up(up(chu,off),off)], kind
    # 八专 before 遥克
    if JI[ds]==BR.index(db):
        yang = ds in YANG_ST
        if yang: chu=BR[(BR.index(cs[0][2])+2)%12]
        else: chu=BR[(BR.index(cs[3][2])-2)%12]
        return [chu, cs[0][2], cs[0][2]], ("独足" if chu==cs[0][2] else "八专")
    # 遥克
    de = elem_s(ds)
    yao=[c for c in cs[1:] if KE.get(elem_b(c[2]))==de]  # 蒿矢: 神克日
    ykind="蒿矢"
    if not yao:
        yao=[c for c in cs[1:] if KE.get(de)==elem_b(c[2])]  # 弹射
        ykind="弹射"
    if yao:
        # multi: 比用 -> 涉害; single direct
        yao=dedupe(yao)
        if len(yao)==1:
            chu=yao[0][2]
        else:
            yang = ds in YANG_ST
            bi=[c for c in yao if (c[2] in YANG_BR)==yang]
            if len(bi)==1: chu=bi[0][2]
            else:
                pool=bi if bi else yao
                if sh_mode=="daquan":
                    scored=[(shehai_depth(c, ykind=="蒿矢", include_start),c) for c in pool]
                    best=max(s for s,_ in scored); pool=[c for s,c in scored if s==best]
                    if len(pool)==1: chu=pool[0][2]
                    else:
                        def rank(c):
                            d=c[1]; return 0 if d in MENG else (1 if d in ZHONG else 2)
                        br=min(rank(c) for c in pool); pool=[c for c in pool if rank(c)==br]
                        if len(pool)==1: chu=pool[0][2]
                        else:
                            pref=cs[0][2] if yang else cs[2][2]
                            chu=next((c[2] for c in pool if c[2]==pref), pool[0][2])
                else:
                    def rank(c):
                        d=c[1]; return 0 if d in MENG else (1 if d in ZHONG else 2)
                    br=min(rank(c) for c in pool); pool=[c for c in pool if rank(c)==br]
                    if len(pool)==1: chu=pool[0][2]
                    else:
                        pref=cs[0][2] if yang else cs[2][2]
                        chu=next((c[2] for c in pool if c[2]==pref), pool[0][2])
        return [chu, up(chu,off), up(up(chu,off),off)], ykind
    # distinct lessons
    distinct={(c[1],c[2]) for c in cs}
    if len(distinct)==3:
        yang = ds in YANG_ST
        if yang: chu=up(BR[JI[HE_ST[ds]]], off)
        else: chu=SANHE_NEXT[db]
        return [chu, cs[0][2], cs[0][2]], "别责"
    # 昴星
    yang = ds in YANG_ST
    if yang: return [up("酉",off), cs[2][2], cs[0][2]], "虎视"
    return [down("酉",off), cs[0][2], cs[2][2]], "冬蛇掩目"

if __name__=="__main__":
    tests=[
        ("甲子","卯","子"),("丁丑","子","申"),("丙戌","巳","申"),("壬辰","巳","辰"),
        ("丁卯","丑","亥"),("庚子","戌","申"),("庚戌","辰","申"),("甲午","辰","午"),
        ("壬辰","巳","申"),("壬申","申","亥"),("戊申","卯","辰"),("丁丑","辰","丑"),
        ("丙辰","卯","辰"),("甲寅","辰","丑"),("丁未","丑","辰"),("己未","未","酉"),
        ("癸巳","午","午"),("丙辰","申","申"),("丁丑","未","未"),("壬辰","酉","酉"),
        ("庚戌","寅","申"),("辛丑","巳","亥"),("戊寅","申","子"),("丁亥","子","卯"),
        ("辛酉","子","亥"),("丙辰","巳","午"),("己未","辰","午"),
    ]
    for day,hb,yj in tests:
        tr,kind=derive(day,hb,yj,sh_mode="daquan",include_start=True)
        print(day, "时"+hb, "将"+yj, "→", "".join(tr), kind)
