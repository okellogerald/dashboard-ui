const PASSWORD_FIELD_PATTERN = /password|passwd|passcode/i;

type ReplayInputElement = Pick<HTMLElement, "getAttribute" | "id">;

export function maskPasswordInput(text: string, element?: ReplayInputElement) {
  if (!element) return "*".repeat(text.length);

  const type = element.getAttribute("type");
  const autocomplete = element.getAttribute("autocomplete");
  const name = element.getAttribute("name");

  const isPasswordField =
    type === "password" ||
    autocomplete === "current-password" ||
    autocomplete === "new-password" ||
    PASSWORD_FIELD_PATTERN.test(element.id) ||
    PASSWORD_FIELD_PATTERN.test(name ?? "");

  return isPasswordField ? "*".repeat(text.length) : text;
}
