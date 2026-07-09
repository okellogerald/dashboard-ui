import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { maskPasswordInput } from "./privacy";

function input(attributes: Record<string, string> = {}) {
  return {
    id: attributes.id ?? "",
    getAttribute(name: string) {
      return attributes[name] ?? null;
    },
  };
}

describe("maskPasswordInput", () => {
  test("keeps non-password input values visible", () => {
    assert.equal(maskPasswordInput("Visible value", input({ type: "text" })), "Visible value");
  });

  test("masks password input values", () => {
    assert.equal(maskPasswordInput("secret", input({ type: "password" })), "******");
  });

  test("masks password fields when a show-password control changes their type", () => {
    assert.equal(
      maskPasswordInput("secret", input({ id: "account-password", type: "text" })),
      "******",
    );
  });

  test("masks fields identified by password autocomplete metadata", () => {
    assert.equal(
      maskPasswordInput("secret", input({ autocomplete: "new-password", type: "text" })),
      "******",
    );
  });

  test("masks values when PostHog does not provide the input element", () => {
    assert.equal(maskPasswordInput("secret"), "******");
  });
});
