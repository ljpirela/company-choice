VALID_COUNTRIES = ["US", "ES"]

VALID_CARRIERS = {
    "US": {"UPS", "FEDEX", "DHL_US"},
    "ES": {"MRW", "SEUR", "DHL_ES", "LOCAL_ES"},
}
ALL_CARRIERS = VALID_CARRIERS["US"] | VALID_CARRIERS["ES"]

VALID_CATEGORIES = [
    "LOST_PARCEL",
    "DELAYED_DELIVERY",
    "WRONG_ADDRESS",
    "RETURN_REQUEST",
    "DAMAGE",
]

VALID_STATUSES = ["OPEN", "CLOSED", "DISCARDED"]

INVALID_RULES = {
    "invalid_country": "Invalid or missing country",
    "carrier_mismatch": "Carrier/country mismatch",
    "invalid_tracking": "Invalid tracking number",
    "invalid_category": "Invalid or missing category",
    "invalid_description": "Invalid or missing description",
    "invalid_status": "Invalid or missing status",
    "invalid_email": "Invalid or missing email",
    "closed_no_score": "Closed incident, no score",
    "score_out_of_range": "Score out of range",
}


def clean(value):
    """Devuelve el valor sin espacios a los lados ('' si viene vacío)."""
    return (value or "").strip()


def validate_record(row):
    """Devuelve la lista de reglas que rompe un registro ([] si es válido)."""
    errors = []

    country = clean(row.get("country"))
    carrier = clean(row.get("carrier"))
    tracking = clean(row.get("tracking_number"))
    category = clean(row.get("category"))
    description = clean(row.get("description"))
    status = clean(row.get("status"))
    email = clean(row.get("customer_email"))
    score_text = clean(row.get("satisfaction_score"))

    if country not in VALID_COUNTRIES:
        errors.append("invalid_country")

    if country in VALID_CARRIERS:
        if carrier not in VALID_CARRIERS[country]:
            errors.append("carrier_mismatch")
    elif carrier not in ALL_CARRIERS:
        errors.append("carrier_mismatch")

    if len(tracking) < 8:
        errors.append("invalid_tracking")

    if category not in VALID_CATEGORIES:
        errors.append("invalid_category")

    if len(description) < 5:
        errors.append("invalid_description")

    if status not in VALID_STATUSES:
        errors.append("invalid_status")

    if "@" not in email:
        errors.append("invalid_email")

    if score_text == "":
        if status == "CLOSED":
            errors.append("closed_no_score")
    else:
        try:
            score = float(score_text)
            in_range = score.is_integer() and 1 <= score <= 5
        except ValueError:
            in_range = False
        if not in_range:
            errors.append("score_out_of_range")

    return errors


def count_by(rows, field, allowed_values):
    """Cuenta cuántas filas hay por cada valor permitido de un campo."""
    counts = {value: 0 for value in allowed_values}
    for row in rows:
        counts[clean(row.get(field))] += 1
    return counts


def satisfaction_summary(valid_rows):
    """Calcula distribución y promedio de satisfacción de los CLOSED."""
    closed_rows = [
        row for row in valid_rows if clean(row.get("status")) == "CLOSED"
    ]

    distribution = {score: 0 for score in range(1, 6)}
    for row in closed_rows:
        score_text = clean(row.get("satisfaction_score"))
        if score_text:
            distribution[int(float(score_text))] += 1

    scored = sum(distribution.values())
    total_points = sum(score * count for score, count in distribution.items())
    average = round(total_points / scored, 2) if scored else 0.0

    return {
        "closed": len(closed_rows),
        "scored": scored,
        "average": average,
        "distribution": distribution,
    }


def analyze_records(rows):
    """Valida todas las filas y devuelve el resumen completo del análisis."""
    valid_rows = []
    invalid_count = 0
    rule_counts = {rule: 0 for rule in INVALID_RULES}

    for row in rows:
        errors = validate_record(row)
        if errors:
            invalid_count += 1
            for rule in errors:
                rule_counts[rule] += 1
        else:
            valid_rows.append(row)

    return {
        "total": len(rows),
        "valid": len(valid_rows),
        "invalid": invalid_count,
        "invalid_by_rule": rule_counts,
        "by_category": count_by(valid_rows, "category", VALID_CATEGORIES),
        "by_status": count_by(valid_rows, "status", VALID_STATUSES),
        "by_country": count_by(valid_rows, "country", VALID_COUNTRIES),
        "satisfaction": satisfaction_summary(valid_rows),
    }



RESULT_FIELDS = ["section", "metric", "value", "percentage"]


def summary_to_rows(summary):
    """Convierte el resumen en filas para CSV: una fila por métrica."""
    valid = summary["valid"]
    rows = [
        {"section": "totals", "metric": "total_records",
         "value": summary["total"], "percentage": ""},
        {"section": "totals", "metric": "valid_records",
         "value": valid, "percentage": ""},
        {"section": "totals", "metric": "invalid_records",
         "value": summary["invalid"], "percentage": ""},
    ]

    for rule, count in summary["invalid_by_rule"].items():
        rows.append({"section": "invalid_by_rule", "metric": rule,
                     "value": count, "percentage": ""})

    for section in ("by_category", "by_status", "by_country"):
        for name, count in summary[section].items():
            pct = round(count / valid * 100, 1) if valid else 0.0
            rows.append({"section": section, "metric": name,
                         "value": count, "percentage": pct})

    satisfaction = summary["satisfaction"]
    rows.append({"section": "satisfaction", "metric": "closed_incidents",
                 "value": satisfaction["closed"], "percentage": ""})
    rows.append({"section": "satisfaction", "metric": "scored_incidents",
                 "value": satisfaction["scored"], "percentage": ""})
    rows.append({"section": "satisfaction", "metric": "average_score",
                 "value": satisfaction["average"], "percentage": ""})
    for score, count in satisfaction["distribution"].items():
        rows.append({"section": "satisfaction", "metric": f"score_{score}",
                     "value": count, "percentage": ""})

    return rows