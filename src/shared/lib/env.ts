const DEFAULT_API_BASE_URL = "https://gateway.temboplus.com/dashboard";
const DEFAULT_PDF_MAKER_BASE_URL = "https://api.afloat.money/pdf-maker";

function getEnvValue(name: string) {
  const value = process.env[name]?.trim();

  return value ? value : undefined;
}

export function getApiBaseUrl() {
  return getEnvValue("API_BASE_URL") ?? DEFAULT_API_BASE_URL;
}

export function getPdfMakerBaseUrl() {
  return getEnvValue("PDF_MAKER_BASE_URL") ?? DEFAULT_PDF_MAKER_BASE_URL;
}
