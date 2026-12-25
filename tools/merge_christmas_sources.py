"""Merge only the two verified Christmas public-domain rows into existing weather catalog."""
from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/"music"/"sources.json"
old=json.loads(p.read_text(encoding="utf-8"))
christmas=json.loads((ROOT/"build"/"christmas-sources.json").read_text(encoding="utf-8"))
assert {x["file"] for x in christmas}=={"christmas-jingle-bells.ogg","christmas-silent-night.ogg"}
titles={"christmas-jingle-bells.ogg":"铃儿响叮当 · 1918 钟琴版","christmas-silent-night.ogg":"平安夜 · 钢片琴"}
for row in christmas:
    file=ROOT/"music"/row["file"]
    assert hashlib.sha256(file.read_bytes()).hexdigest()==row["packagedSHA256"]
    assert "Public domain" in row["license"]
    row["pool"]="christmas"
    row["displayTitle"]=titles[row["file"]]
    if row["file"]=="christmas-jingle-bells.ogg":
        assert row["source"]=="https://hymnary.org/hymn/SoS1918/139" and "1918" in row["license"] and len(row["scorePages"])==2
weather=[x for x in old if x.get("pool","weather")=="weather"]
assert len(weather)==3
p.write_text(json.dumps(weather+christmas,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("Verified 3 weather + 2 Christmas sources. Jingle Bells is 1918-score rendering.")
