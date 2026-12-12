"""NFZ money of the big private chains in 2025, from the NFZ 'Informator o umowach' API (all service types, 16 branches).

Matches providers whose name contains the brand. This is a lower bound: hospitals bought by a chain often keep their
own name (they are not counted). Writes data/private_players_nfz_2025.json: per player, total amount, by service type,
and the provider names that matched (so the match can be checked).
Usage: .venv/bin/python -m dash.nfz_players
"""
import json, time, urllib.parse
from collections import defaultdict
from pathlib import Path
from .nfz_contracts import get, API

R = Path(__file__).resolve().parents[1]
CACHE = R / "data/raw/dash/nfz_players"; CACHE.mkdir(parents=True, exist_ok=True)
YEAR = 2025
PLAYERS = {
    "luxmed": ["LUX MED", "LUX-MED", "LUXMED"],
    "medicover": ["MEDICOVER"],
    "pzu": ["PZU ZDROWIE"],
    "enelmed": ["ENEL-MED", "ENEL MED"],
    "diagnostyka": ["DIAGNOSTYKA S.A", "DIAGNOSTYKA SPÓŁKA AKCYJNA"],
}


# names that contain the brand but belong to unrelated small firms (checked by hand, 12.12.2026; a NIP/REGON
# whitelist would be stricter): LUX MEDICA / HALLUX-MED, the Lublin "Centrum Medyczne LUXMED", civil and general
# partnerships and family practices that use "Lux-Med" in their name
EXCLUDE = ["MEDICA", "HALLUX", "CENTRUM MEDYCZNE LUXMED", "S.C.", "SPÓŁKA JAWNA", "PARTNERZY", "TRZEMESZE", "LUX-MED SPÓŁKA"]


def agreements(name, branch):
    p = CACHE / f"{name.replace(' ', '_')}_{branch}.json"
    if p.exists():
        return json.loads(p.read_text())
    out, page = [], 1
    while True:
        q = urllib.parse.quote(name)
        d = get(f"{API}/agreements?year={YEAR}&branch={branch}&providerName={q}&page={page}&limit=25&format=json&api-version=1.2")
        out += [a["attributes"] for a in ((d.get("data") or {}).get("agreements") or [])]
        if not (d.get("links") or {}).get("next"):
            break
        page += 1; time.sleep(0.2)
    p.write_text(json.dumps(out, ensure_ascii=False))
    return out


def main():
    res = {}
    for pid, names in PLAYERS.items():
        seen, total, by_type, providers = set(), 0.0, defaultdict(float), defaultdict(float)
        for nm in names:
            for b in range(1, 17):
                for a in agreements(nm, f"{b:02d}"):
                    key = a["code"] + a["branch"]
                    if any(x in a["provider-name"].upper() for x in EXCLUDE):
                        continue
                    if key in seen:
                        continue
                    seen.add(key)
                    v = a.get("amount") or 0.0
                    total += v; by_type[a.get("service-name") or a.get("service-type")] += v
                    providers[a["provider-name"]] += v
        res[pid] = dict(amount_2025=round(total, 2), n_agreements=len(seen),
                        by_service=dict(sorted(((k, round(v, 2)) for k, v in by_type.items()), key=lambda kv: -kv[1])),
                        providers=dict(sorted(((k, round(v, 2)) for k, v in providers.items()), key=lambda kv: -kv[1])))
        print(pid, round(total / 1e6, 1), "mln zł,", len(seen), "agreements", flush=True)
    (R / "data/private_players_nfz_2025.json").write_text(json.dumps(
        dict(source="NFZ API app-umw-api, agreements 2025, provider name contains brand, unrelated look-alikes excluded (EXCLUDE); fetched 2026-12-12",
             players=res), ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
