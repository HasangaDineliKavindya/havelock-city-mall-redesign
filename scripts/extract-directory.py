import html
import json
import re

with open("brands-all.txt", "r", encoding="utf-8-sig") as source:
    payload = json.loads(source.read())

content = payload["brands_data"]
names = re.findall(r'<h1 class="brand_title">(.*?)</h1>', content, re.S)
codes = re.findall(r'<h1 class="brand_code">\((.*?)\)</h1>', content, re.S)
images = re.findall(r'<img src="(.*?)" class="sub_category_image">', content, re.S)

shops = []
for index, name in enumerate(names):
    shops.append({
        "name": html.unescape(re.sub(r"\s+", " ", name).strip()),
        "shopCode": html.unescape(codes[index].strip()) if index < len(codes) else "",
        "logo": html.unescape(images[index]) if index < len(images) else "",
    })

with open("official-directory.json", "w", encoding="utf-8") as output:
    json.dump(shops, output, ensure_ascii=False, indent=2)

print(json.dumps({"count": len(shops), "shops": shops}, ensure_ascii=False, indent=2))
