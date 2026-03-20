import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConsentBanner } from "../ConsentBanner";

describe("ConsentBanner", () => {
  beforeEach(() => {
    localStorage.clear();
    window.enableAnalytics = undefined;
    window.disableAnalytics = undefined;
  });

  it("does not render when consent is already granted", () => {
    localStorage.setItem("analytics_consent", "granted");

    render(<ConsentBanner />);

    expect(screen.queryByLabelText("Cookie consent")).not.toBeInTheDocument();
  });

  it("calls enableAnalytics when user accepts", async () => {
    const user = userEvent.setup();
    window.enableAnalytics = vi.fn();

    render(<ConsentBanner />);

    await user.click(screen.getByRole("button", { name: "Accept" }));

    expect(window.enableAnalytics).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText("Cookie consent")).not.toBeInTheDocument();
  });

  it("calls disableAnalytics when user declines", async () => {
    const user = userEvent.setup();
    window.disableAnalytics = vi.fn();

    render(<ConsentBanner />);

    await user.click(screen.getByRole("button", { name: "Decline" }));

    expect(window.disableAnalytics).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText("Cookie consent")).not.toBeInTheDocument();
  });
});
