const DEFAULT_API_BASE_URL = "https://gateway.temboplus.com/dashboard";
const DEFAULT_PDF_MAKER_BASE_URL = "https://api.afloat.money/pdf-maker";

function getEnvValue(name: string) {
  const value = process.env[name]?.trim();

  return value ? value : undefined;
}

export function getApiBaseUrl() {
  return getAuthApiBaseUrl();
}

export function getAuthApiBaseUrl() {
  return getEnvValue("API_BASE_URL") ?? DEFAULT_API_BASE_URL;
}

export function getDataApiBaseUrl() {
  return getEnvValue("DATA_API_BASE_URL") ?? getAuthApiBaseUrl();
}

export function getDataApiHeaders() {
  const accountId = getEnvValue("DATA_API_ACCOUNT_ID");
  const secretKey = getEnvValue("DATA_API_SECRET_KEY");

  return Object.fromEntries(
    Object.entries({
      "x-account-id": accountId,
      "x-secret-key": secretKey,
    }).filter(([, value]) => Boolean(value)),
  ) as Record<string, string>;
}

export function getPdfMakerBaseUrl() {
  return getEnvValue("PDF_MAKER_BASE_URL") ?? DEFAULT_PDF_MAKER_BASE_URL;
}
