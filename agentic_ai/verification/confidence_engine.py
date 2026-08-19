def overall_confidence(advisories, conflicts, evidence_ok_ratio):
    base = 0.9 if advisories else 0.4
    penalty = 0.12 * len(conflicts)
    return round(max(0.2, min(0.98, base * evidence_ok_ratio - penalty)), 2)
