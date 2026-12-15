/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NewQuoteForm } from "@/components/quote/new-quote-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
}));

const createQuote = vi.fn();

vi.mock("@/services/quoteService", () => ({
  createQuote: (...args: unknown[]) => createQuote(...args),
}));

describe("NewQuoteForm", () => {
  it("blocks Get quote until required answers are filled", async () => {
    const user = userEvent.setup();
    render(<NewQuoteForm />);

    expect(screen.getByRole("heading", { name: "Café questionnaire" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continue" })).toBeInTheDocument();

    // Jump to the last step where Get quote lives.
    await user.click(screen.getByRole("button", { name: /E\s*Cover/i }));

    const submit = screen.getByRole("button", { name: "Get quote" });
    expect(submit).toBeDisabled();

    await user.click(submit);
    expect(createQuote).not.toHaveBeenCalled();
  });
});
