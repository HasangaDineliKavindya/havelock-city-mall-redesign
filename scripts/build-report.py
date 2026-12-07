import json
from collections import Counter

with open("tenant-directory.json", "r", encoding="utf-8") as source:
    directory = json.load(source)

tenants = directory["tenants"]
counts = Counter(shop["category"] for shop in tenants)
report = {
    "total_original_records_retained": directory["originalRecordCount"],
    "deduplicated_original_tenants": directory["deduplicatedCount"],
    "new_verified_happenings_records": 3,
    "final_tenant_and_activity_count": len(tenants),
    "shops_with_official_websites": sum(bool(shop.get("website")) for shop in tenants),
    "shops_with_facebook_pages": sum(bool(shop.get("facebook")) for shop in tenants),
    "shops_with_instagram_pages": sum(bool(shop.get("instagram")) for shop in tenants),
    "shops_awaiting_social_verification": sum(not (shop.get("website") or shop.get("facebook") or shop.get("instagram")) for shop in tenants),
    "category_counts": dict(sorted(counts.items())),
}

with open("directory-quality-report.json", "w", encoding="utf-8") as output:
    json.dump(report, output, ensure_ascii=False, indent=2)

print(json.dumps(report, ensure_ascii=False, indent=2))
