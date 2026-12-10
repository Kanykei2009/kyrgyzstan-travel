/** ISO 3166-1 codes offered in sign-up. Names are localised at runtime with Intl.DisplayNames. */
export const countryCodes = ["KG", "KZ", "UZ", "TJ", "RU", "CN", "KR", "JP", "IN", "TR", "AE", "SA", "DE", "FR", "IT", "ES", "PT", "NL", "GB", "US", "CA", "AU", "PL", "BR", "MX", "IL", "IR", "AF", "PK", "MN", "TM", "AZ", "GE", "AM", "UA", "BY", "SE", "NO", "FI", "CH", "AT", "BE", "CZ", "SG", "MY", "TH", "VN", "ID", "EG", "OTHER"];

export function countryName(code: string, locale: string) {
  if (code === "OTHER") return "—";
  try { return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code; } catch { return code; }
}
