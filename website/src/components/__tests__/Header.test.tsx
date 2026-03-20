import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Header } from "../Header";

describe("Header", () => {
  it("renders theme toggle and calls handler on click", async () => {
    const user = userEvent.setup();
    const onToggleTheme = vi.fn();

    render(<Header theme="dark" onToggleTheme={onToggleTheme} />);

    const toggle = screen.getByRole("button", { name: "Switch to light theme" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
  });
});
