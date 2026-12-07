import json
import re

with open("directory-original-backup.json", "r", encoding="utf-8") as source:
    original = json.load(source)

category_keywords = {
    "ELECTRONICS & LIFESTYLE": ["Abans", "Samsung", "Singer", "Istudio", "iStudio", "Laser Mobile", "Apple", "LG", "Signature"],
    "FOOD & BEVERAGES": ["Cargills", "PappaRich", "Delifrance", "Coffee", "KFC", "Burger King", "Pizza Hut", "Subway", "Popeyes", "Dindigul", "Colombo Steak", "Layover", "Baskin", "Twisting", "Magic Corn", "Mamas", "Nuts", "Rancrisp", "Dunstans", "English Cake", "Winni", "Tea Tent", "Lumbini", "Crepe Runner", "Chatime", "Kombu", "Klassy", "Finch", "Mega Viticulture", "Food Studio", "Dragon", "Carnival", "MAIN"],
    "ENTERTAINMENT": ["Shooting Arena", "Toytopia", "Scope Cinemas", "Kids Walk", "Fitness Factory"],
    "ACCESSORIES": ["Swarovski", "Samsonite", "Jewellery", "GIVA", "Titan", "Moonstone", "Leather Collection", "Alluring", "Queen Kuweni", "Wimaladharma"],
    "BOOKS, GIFTS & NOVELTIES": ["Expographic", "Fireworks", "Mac Mart", "Flowers", "Miniso", "Pilot", "Bliss", "The Charm", "Hallmark"],
    "HEALTH, BEAUTY & WELLNESS": ["Healthguard", "Ancient Nutra", "Nail Spa", "WellnessFix", "Fitness Factory", "Roots", "Spa Ceylon", "Vision Care", "BeWAXed", "Revlon", "Viana", "EVANA", "NV Cosmetics", "Miami", "360"],
    "HOMEWARE": ["Signature", "Wimaladharma", "Seylan", "Homelux", "Cozy", "Nuts"],
    "CONVENIENCE & SERVICES": ["Bank", "ATM", "Cargills", "Healthguard"],
}

fashion_names = [
    "ODEL", "Skechers", "Us Polo", "LCY", "Cool Planet", "Levi", "UCB", "Hameedia",
    "Dilly", "Street 82", "DSI", "Carnage", "Jockey", "Spade", "Chamathka",
    "Deedat", "Dilshan", "AriElle", "Waves", "Chenara", "Baylee", "Mimosa",
    "Crocodile", "Hameedia", "Fabindia", "Midnight Divas", "Miika", "Kids Walk"
]

official_websites = {
    "ODEL": "https://www.odel.lk/", "Cool Planet": "https://www.coolplanet.lk/", "Cargills Food Hall": "https://www.cargillsfoodcity.com/",
    "Skechers": "https://www.skechers.com/", "PappaRich": "https://www.papparich.com/", "Fish & Co": "https://fish-co.com/",
    "Roots": "https://roots.lk/", "Delifrance": "https://www.delifrance.com/", "Fabindia": "https://www.fabindia.com/",
    "Levi's": "https://www.levi.com/", "Swarovski": "https://www.swarovski.com/", "Spa Ceylon": "https://lk.spaceylon.com/",
    "GIVA": "https://www.giva.co/", "Hameedia": "https://www.hameedia.com/", "House of Samsonite": "https://www.samsonite.com/",
    "DSI Premier": "https://www.dsi.lk/", "Jockey": "https://www.jockey.com/", "Vision Care": "https://visioncare.lk/",
    "Revlon": "https://www.revlon.com/", "Wimaladharma Brothers": "https://www.wimaladharmabrothers.lk/",
    "Swarovski": "https://www.swarovski.com/", "Titan": "https://www.titan.co.in/", "Expographic Books": "https://www.expographic.com/",
    "Abans": "https://abansgroup.com/", "Singer": "https://singersl.com/", "Istudio": "https://istudio.lk/",
    "Colombo Steak House": "https://colombosteakhouse.lk/", "Subway": "https://www.subway.com/", "Pizza Hut": "https://www.pizzahut.lk/",
    "KFC": "https://www.kfc.lk/", "Burger King": "https://www.burgerking.lk/", "Popeyes": "https://popeyes.lk/",
    "Dindigul Thalappakatti": "https://thalappakatti.com/", "Baskin Robbins": "https://www.baskinrobbins.com/",
    "Scope Cinemas": "https://www.scopecinemas.com/"
}

facebook_pages = {
    "ODEL": "https://www.facebook.com/ODELSriLanka/",
    "Cool Planet": "https://www.facebook.com/CoolPlanetSriLanka/",
    "PappaRich": "https://www.facebook.com/PappaRichSriLanka/",
}

instagram_pages = {
    "ODEL": "https://www.instagram.com/odelsl/",
    "Cool Planet": "https://www.instagram.com/coolplanetsl/",
    "Scope Cinemas": "https://www.instagram.com/scopecinemas/",
}

def category_for(name):
    for category, keywords in category_keywords.items():
        if any(keyword.lower() in name.lower() for keyword in keywords):
            return category
    if any(keyword.lower() in name.lower() for keyword in fashion_names):
        return "FASHION"
    return "FASHION"

merged = {}
for shop in original:
    name = re.sub(r"\s+", " ", shop["name"]).strip()
    key = name.lower()
    record = merged.setdefault(key, {
        "name": name,
        "category": category_for(name),
        "logo": shop["logo"],
        "locations": [],
        "website": official_websites.get(name, ""),
        "facebook": facebook_pages.get(name, ""),
        "instagram": instagram_pages.get(name, ""),
        "floor": "",
        "status": "Active",
        "verified": bool(official_websites.get(name) or facebook_pages.get(name) or instagram_pages.get(name)),
        "description": f"Visit {name} at Havelock City Mall.",
    })
    if shop["shopCode"] and shop["shopCode"] not in record["locations"]:
        record["locations"].append(shop["shopCode"])

for record in merged.values():
    if record["locations"]:
        detected_floors = set()
        for code in record["locations"]:
            if code.startswith("B-") or code.startswith("ST"):
                detected_floors.add("Basement")
            elif code.startswith("L01"):
                detected_floors.add("Level 01")
            elif code.startswith("L02"):
                detected_floors.add("Level 02")
            elif code.startswith("L03"):
                detected_floors.add("Level 03")
            elif code.startswith("L04"):
                detected_floors.add("Level 04")
            elif code.startswith("L05"):
                detected_floors.add("Level 05")
        record["floor"] = "Multiple levels" if len(detected_floors) > 1 else (next(iter(detected_floors)) if detected_floors else "Floor pending")
    record["shopCode"] = ", ".join(record["locations"])

tenants = sorted(merged.values(), key=lambda shop: (shop["category"], shop["name"].lower()))
deduplicated_original_count = len(tenants)
tenants.extend([
    {
        "name": "Mall Events",
        "category": "HAPPENINGS",
        "logo": "",
        "locations": [],
        "website": "https://havelockcitymall.lk/event-and-happenings/",
        "facebook": "https://www.facebook.com/Havelockcitymall",
        "instagram": "https://www.instagram.com/havelockcitymall/",
        "floor": "All levels",
        "status": "Active",
        "verified": True,
        "description": "Seasonal events, exhibitions and live performances at Havelock City Mall.",
        "shopCode": "Mall-wide",
    },
    {
        "name": "Smiles Privileges",
        "category": "HAPPENINGS",
        "logo": "",
        "locations": [],
        "website": "https://havelockcitymall.lk/loyalty/",
        "facebook": "https://www.facebook.com/Havelockcitymall",
        "instagram": "https://www.instagram.com/havelockcitymall/",
        "floor": "All levels",
        "status": "Active",
        "verified": True,
        "description": "Havelock City Mall's loyalty programme and member privileges.",
        "shopCode": "Mall-wide",
    },
    {
        "name": "Mall Promotions",
        "category": "HAPPENINGS",
        "logo": "",
        "locations": [],
        "website": "https://havelockcitymall.lk/",
        "facebook": "https://www.facebook.com/Havelockcitymall",
        "instagram": "https://www.instagram.com/havelockcitymall/",
        "floor": "All levels",
        "status": "Active",
        "verified": True,
        "description": "Current retail promotions, seasonal offers and mall campaigns.",
        "shopCode": "Mall-wide",
    },
])
with open("tenant-directory.json", "w", encoding="utf-8") as output:
    json.dump({
        "source": "Havelock City Mall official tenant directory",
        "originalRecordCount": len(original),
        "deduplicatedCount": deduplicated_original_count,
        "tenants": tenants,
    }, output, ensure_ascii=False, indent=2)

print(json.dumps({"original": len(original), "unique": len(tenants)}, indent=2))
