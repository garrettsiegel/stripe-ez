import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import App from "../../App";

describe("App accessibility", () => {
  it("has no critical accessibility violations", async () => {
    const { container } = render(<App />);
    const results = await axe(container, {
      rules: {
        // Color contrast checks are not reliable in jsdom; keep CI deterministic.
        "color-contrast": { enabled: false },
      },
    });

    expect(results.violations).toHaveLength(0);
  });
});