/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuoteDetail } from "@/components/quote/quote-detail";
import type { SavedQuote } from "@/services/quoteService";

const buyQuote = vi.fn();

vi.mock("@/services/quoteService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/quoteService")>();
  return {
    ...actual,
    buyQuote: (...args: unknown[]) => buyQuote(...args),
  };
});

const quoted: SavedQuote = {
  id: "Q-BUY",
  cafeName: "Test Café",
  createdAt: "1 Dec 2026",
  input: { buildingType: "CONCRETE", staffCount: 3, hasFryer: true, annualRevenue: 200_000 },
  status: "QUOTED",
  price: 1200,
  factors: [{ label: "Kitchen with a fryer", amount: 200 }],
  referReasons: [],
};

describe("QuoteDetail buy flow", () => {
  it("changes the status to BOUGHT after confirm", async () => {
    const user = userEvent.setup();
    buyQuote.mockResolvedValue({
      ...quoted,
      status: "BOUGHT",
      purchasedAt: "15 Dec 2026",
    } satisfies SavedQuote);

    render(<QuoteDetail initialQuote={quoted} />);

    await user.click(screen.getByRole("button", { name: /Buy cover for/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Confirm purchase/i }));

    await waitFor(() => {
      expect(buyQuote).toHaveBeenCalledWith("Q-BUY");
      expect(screen.getByRole("heading", { name: /You're covered/i })).toBeInTheDocument();
    });
  });
});
