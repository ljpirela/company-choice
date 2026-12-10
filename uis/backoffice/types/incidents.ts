export interface SatisfactionSummary {
  closed: number;
  scored: number;
  average: number;
  distribution: Record<string, number>;
}

export interface IncidentAnalysisResponse {
  filename: string;
  total: number;
  valid: number;
  invalid: number;
  invalid_by_rule: Record<string, number>;
  invalid_rule_labels: Record<string, string>;
  by_category: Record<string, number>;
  by_status: Record<string, number>;
  by_country: Record<string, number>;
  satisfaction: SatisfactionSummary;
}