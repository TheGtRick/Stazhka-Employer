// Password strength for employer signup. Simple rules, no extra libraries.
export type Strength = "weak" | "normal" | "strong";

const COMMON = [
  "password", "passw0rd", "qwerty", "qwertyuiop", "123456", "12345678", "123456789", "1234567890",
  "111111", "000000", "abc123", "iloveyou", "admin", "welcome", "letmein", "monkey", "dragon",
  "football", "stazhka", "parol", "пароль", "йцукен",
];

export interface PasswordCheck {
  strength: Strength;
  checks: { key: string; ok: boolean }[];
  problem: string | null; // why it is weak, if a special reason
}

export function checkPassword(pw: string, personal: string[] = []): PasswordCheck {
  const lower = /[a-zа-яәіңғүұқөһё]/.test(pw);
  const upper = /[A-ZА-ЯӘІҢҒҮҰҚӨҺЁ]/.test(pw);
  const digit = /[0-9]/.test(pw);
  const symbol = /[^A-Za-z0-9А-Яа-яӘәІіҢңҒғҮүҰұҚқӨөҺһЁё]/.test(pw);
  const classes = [lower, upper, digit, symbol].filter(Boolean).length;
  const low = pw.toLowerCase();

  let problem: string | null = null;
  if (COMMON.some((c) => low === c || (c.length >= 6 && low.includes(c)))) problem = "This password is too common.";
  else if (/^(.)\1+$/.test(pw)) problem = "Do not repeat one character.";
  else if (personal.some((p) => p && p.length >= 3 && low.includes(p.toLowerCase())))
    problem = "Do not use your email or company name in the password.";

  let strength: Strength;
  if (problem || pw.length < 8 || classes < 2) strength = "weak";
  else if ((pw.length >= 12 && classes >= 3) || pw.length >= 16) strength = "strong";
  else strength = "normal";

  return {
    strength,
    problem,
    checks: [
      { key: "At least 8 characters", ok: pw.length >= 8 },
      { key: "Upper and lower case letters", ok: lower && upper },
      { key: "A number", ok: digit },
      { key: "A symbol, e.g. ! ? # %", ok: symbol },
      { key: "12 characters or more for a strong password", ok: pw.length >= 12 },
    ],
  };
}
