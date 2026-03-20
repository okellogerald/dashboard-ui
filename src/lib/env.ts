const DEFAULT_API_BASE_URL = "https://gateway.temboplus.com/dashboard";
const DEFAULT_PDF_MAKER_BASE_URL = "https://api.afloat.money/pdf-maker";

export function getApiBaseUrl() {
  return process.env.API_BASE_URL ?? DEFAULT_API_BASE_URL;
}

export function getPdfMakerBaseUrl() {
  return process.env.PDF_MAKER_BASE_URL ?? DEFAULT_PDF_MAKER_BASE_URL;
}
