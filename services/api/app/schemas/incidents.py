from pydantic import BaseModel


class SatisfactionSummary(BaseModel):
    closed: int
    scored: int
    average: float
    distribution: dict[int, int]


class IncidentAnalysisResponse(BaseModel):
    filename: str
    total: int
    valid: int
    invalid: int
    invalid_by_rule: dict[str, int]
    invalid_rule_labels: dict[str, str]
    by_category: dict[str, int]
    by_status: dict[str, int]
    by_country: dict[str, int]
    satisfaction: SatisfactionSummary