# -*- coding: utf-8 -*-
# 用 lr_sim.py（独立重写的 Python 第二实现）生成 720 课对照数据 sim720.json
# 720 课 = 60 日干支 × 12 种相对天地盘（月将相对占时的偏移 0..11）
# 运行：python p720.py   （同目录生成 sim720.json）
import json, os
from lr_sim import ST, BR, derive

days = [ST[i % 10] + BR[i % 12] for i in range(60)]
out = {}
for tag, mode, inc in [("inc", "daquan", True), ("exc", "daquan", False), ("znj", "zhinan", True)]:
    rows = []
    for day in days:
        for off in range(12):
            tr, kind = derive(day, "子", BR[off], mode, inc, True)
            rows.append("".join(tr) + "|" + kind)
    out[tag] = rows

here = os.path.dirname(os.path.abspath(__file__))
json.dump(out, open(os.path.join(here, "sim720.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("ok", {k: len(v) for k, v in out.items()})
