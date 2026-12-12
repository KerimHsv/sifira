export interface PasswordRuleResult {
  id: string;
  label: string;
  passed: boolean;
}

export interface PasswordValidation {
  valid: boolean;
  score: number; // 0..5
  strengthLabel: "Zəif" | "Orta" | "Yaxşı" | "Güclü";
  rules: PasswordRuleResult[];
  firstError: string | null;
}

export function validatePassword(password: string): PasswordValidation {
  const rules: PasswordRuleResult[] = [
    {
      id: "length",
      label: "Ən azı 8 simvol",
      passed: password.length >= 8,
    },
    {
      id: "upper",
      label: "Ən azı 1 böyük hərf (A–Z)",
      passed: /[A-Z]/.test(password),
    },
    {
      id: "lower",
      label: "Ən azı 1 kiçik hərf (a–z)",
      passed: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "Ən azı 1 rəqəm (0–9)",
      passed: /[0-9]/.test(password),
    },
    {
      id: "special",
      label: "Ən azı 1 xüsusi simvol (!@#$%...)",
      passed: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const score = rules.filter((r) => r.passed).length;
  const valid = score === rules.length;

  let strengthLabel: PasswordValidation["strengthLabel"] = "Zəif";
  if (score >= 5) strengthLabel = "Güclü";
  else if (score === 4) strengthLabel = "Yaxşı";
  else if (score === 3) strengthLabel = "Orta";

  const failed = rules.find((r) => !r.passed);
  const firstError = failed
    ? `Şifrə tələbi ödənmir: ${failed.label.toLowerCase()}.`
    : null;

  return {
    valid,
    score,
    strengthLabel,
    rules,
    firstError,
  };
}
