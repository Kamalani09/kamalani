"""Run with Python 3 to refresh the public contribution snapshot before publishing."""
import datetime as dt
import json
import re
from pathlib import Path
from urllib.request import Request, urlopen

url = "https://github.com/users/Kamalani09/contributions"
with urlopen(Request(url, headers={"User-Agent": "Kamalani-Portfolio"}), timeout=25) as response:
    html = response.read().decode()
matches = re.findall(r'data-date="([\d-]+)"[^>]*></td>\s*<tool-tip [^>]+>(No|[\d,]+) contribution', html)
days = {dt.date.fromisoformat(day): 0 if count == "No" else int(count.replace(",", "")) for day, count in matches}
if len(days) < 360 or len(days) != (max(days)-min(days)).days + 1:
    raise ValueError("Unexpected GitHub calendar format. Keeping previous snapshot.")
data = {"start": str(min(days)), "counts": [days[k] for k in sorted(days)]}
Path(__file__).with_name("activity.js").write_text("const activity = " + json.dumps(data) + ";\n", encoding="utf-8")
print(min(days), max(days), sum(days.values()))
