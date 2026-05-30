"use client";

import { useMemo, useState } from "react";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
} from "@/shared/components/ui/combobox";
import {
  TIMEZONE_OPTIONS,
  type TimezoneOption,
} from "@temboplus/frontend-core";

/**
 * Three-group timezone picker:
 *   - Where TemboPlus operates (always visible)
 *   - Reference zones (always visible)
 *   - Other (hidden until the user types — the full 445 IANA list only
 *     surfaces matches against the search string)
 *
 * Filtering is manual rather than via base-ui's `items` auto-filter,
 * because the "Other" group has dynamic visibility tied to whether the
 * input is non-empty.
 */
export function TimezonePicker({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (next: string) => void;
  className?: string;
}) {
  const [query, setQuery] = useState("");

  const selectedItem = useMemo(
    () => TIMEZONE_OPTIONS.find((opt) => opt.value === value) ?? null,
    [value],
  );

  const { operating, anchors, others } = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const matches = (opt: TimezoneOption) =>
      trimmed === "" ||
      opt.value.toLowerCase().includes(trimmed) ||
      opt.label.toLowerCase().includes(trimmed) ||
      (opt.marketLabel?.toLowerCase().includes(trimmed) ?? false);

    return {
      operating: TIMEZONE_OPTIONS.filter(
        (o) => o.group === "operating" && matches(o),
      ),
      anchors: TIMEZONE_OPTIONS.filter(
        (o) => o.group === "anchors" && matches(o),
      ),
      others:
        trimmed === ""
          ? []
          : TIMEZONE_OPTIONS.filter((o) => o.group === "others" && matches(o)),
    };
  }, [query]);

  const noMatches =
    operating.length === 0 && anchors.length === 0 && others.length === 0;

  return (
    <Combobox
      value={selectedItem}
      onValueChange={(next) => {
        const picked = next as TimezoneOption | null;
        if (picked) onChange(picked.value);
      }}
      onInputValueChange={setQuery}
      isItemEqualToValue={(a, b) =>
        (a as TimezoneOption | null)?.value ===
        (b as TimezoneOption | null)?.value
      }
      itemToStringLabel={(item) =>
        (item as TimezoneOption | null)?.value ?? ""
      }
    >
      <div className={className}>
        <ComboboxInput
          aria-label="Timezone"
          placeholder="Search timezones..."
        />
      </div>
      <ComboboxContent>
        <ComboboxList>
          {operating.length > 0 ? (
            <ComboboxGroup>
              <ComboboxLabel>TemboPlus operating market</ComboboxLabel>
              {operating.map((item) => (
                <ComboboxItem key={item.value} value={item}>
                  {item.marketLabel ?? item.label}
                </ComboboxItem>
              ))}
            </ComboboxGroup>
          ) : null}

          {anchors.length > 0 ? (
            <>
              {operating.length > 0 ? <ComboboxSeparator /> : null}
              <ComboboxGroup>
                <ComboboxLabel>Reference zones</ComboboxLabel>
                {anchors.map((item) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            </>
          ) : null}

          {others.length > 0 ? (
            <>
              {operating.length > 0 || anchors.length > 0 ? (
                <ComboboxSeparator />
              ) : null}
              <ComboboxGroup>
                <ComboboxLabel>Other</ComboboxLabel>
                {others.map((item) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            </>
          ) : null}
        </ComboboxList>
        {noMatches ? <ComboboxEmpty>No timezones match.</ComboboxEmpty> : null}
      </ComboboxContent>
    </Combobox>
  );
}
