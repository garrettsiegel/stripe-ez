import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CodeBlock } from "../CodeBlock";

let execCommandMock: ReturnType<typeof vi.fn>;

describe("CodeBlock", () => {
  beforeEach(() => {
    execCommandMock = vi.fn().mockReturnValue(true);
    (document.execCommand as unknown as typeof execCommandMock) = execCommandMock;
  });

  it("copies code to clipboard and updates button state", async () => {
    const user = userEvent.setup();

    render(<CodeBlock code="npm i stripe-ez" copyable />);

    const copyButton = screen.getByRole("button", { name: "Copy" });
    await user.click(copyButton);

    expect(execCommandMock).toHaveBeenCalledWith("copy");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    });
  });
});
