const DEFAULT_API_BASE_URL = "https://gateway.temboplus.com/dashboard";
const DEFAULT_PDF_MAKER_BASE_URL = "https://api.afloat.money/pdf-maker";
const DEFAULT_POSTHOG_PROJECT_TOKEN = "phc_paELzvnsQK8uQxxgg7tWa5Vs6bhVW4GoMRYpniRgLqwR";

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

export function getPostHogProjectToken() {
  return getEnvValue("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN") ?? DEFAULT_POSTHOG_PROJECT_TOKEN;
}

export function getNodeEnv() {
  const value = process.env.NODE_ENV;

  return value === "production" || value === "test" ? value : "development";
}
