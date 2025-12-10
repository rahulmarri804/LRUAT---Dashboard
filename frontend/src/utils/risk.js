export function riskLevel(risk) {
  if (risk >= 0.9) return "high";
  if (risk >= 0.75) return "med";
  return "low";
}