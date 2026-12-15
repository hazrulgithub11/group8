/** @vitest-environment jsdom */
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuoteDetail } from "@/components/quote/quote-detail";
import { requestReview, type SavedQuote } from "@/services/quoteService";
import type { QuoteStatus } from "@/types/quote";

vi.mock("@/services/quoteService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/quoteService")>();
  return {
    ...actual,
    buyQuote: vi.fn(),
    requestReview: vi.fn(),
  };
});

function makeQuote(status: QuoteStatus, overrides: Partial<SavedQuote> = {}): SavedQuote {
  return {
    id: `Q-${status}`,
    cafeName: "Test Café",
    createdAt: "1 Dec 2026",
    input: { buildingType: "CONCRETE", staffCount: 3, hasFryer: true, annualRevenue: 200_000 },
    status,
    price: 1200,
    factors: [{ label: "Kitchen with a fryer", amount: 200 }],
    referReasons: status === "REFERRED" ? ["Fryer in a wooden building"] : [],
    underwriterNote:
      status === "APPROVED" || status === "COUNTER_OFFERED" || status === "DECLINED"
        ? "Sample underwriter note."
        : undefined,
    underwriterPrice: status === "COUNTER_OFFERED" ? 1400 : status === "APPROVED" ? 1200 : undefined,
    purchasedAt: status === "BOUGHT" ? "2 Dec 2026" : undefined,
    ...overrides,
  };
}

describe("QuoteDetail status actions", () => {
  it("QUOTED shows Buy", () => {
    render(<QuoteDetail initialQuote={makeQuote("QUOTED")} />);
    expect(screen.getByRole("button", { name: /Buy cover for/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy at new price/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Start a new quote/i })).not.toBeInTheDocument();
  });

  it("REFERRED shows estimate copy and no Buy", () => {
    render(<QuoteDetail initialQuote={makeQuote("REFERRED")} />);
    expect(screen.getByText(/expert check/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy cover for/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy at new price/i })).not.toBeInTheDocument();
  });

  it("shows the submitted state after a customer requests a review", async () => {
    const user = userEvent.setup();
    const quote = makeQuote("REFERRED");
    vi.mocked(requestReview).mockResolvedValue({
      ...quote,
      reviewRequestedAt: "2026-12-15T00:00:00.000Z",
    });
    render(<QuoteDetail initialQuote={quote} />);

    await user.click(screen.getByRole("button", { name: "Request review" }));

    expect(requestReview).toHaveBeenCalledWith(quote.id);
    expect(await screen.findByText("Review requested.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Request review" })).not.toBeInTheDocument();
  });

  it("APPROVED shows Buy", () => {
    render(<QuoteDetail initialQuote={makeQuote("APPROVED")} />);
    expect(screen.getByRole("button", { name: /Buy cover for/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy at new price/i })).not.toBeInTheDocument();
  });

  it("COUNTER_OFFERED shows Buy at new price and Back to home", () => {
    render(<QuoteDetail initialQuote={makeQuote("COUNTER_OFFERED")} />);
    expect(screen.getByRole("button", { name: /Buy at new price/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Back to home/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole("button", { name: /Buy cover for/i })).not.toBeInTheDocument();
  });

  it("DECLINED shows Start a new quote and no Buy", () => {
    render(<QuoteDetail initialQuote={makeQuote("DECLINED")} />);
    expect(screen.getByRole("link", { name: /Start a new quote/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy cover for/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy at new price/i })).not.toBeInTheDocument();
  });

  it("BOUGHT shows success and no Buy", () => {
    render(<QuoteDetail initialQuote={makeQuote("BOUGHT")} />);
    expect(screen.getByRole("heading", { name: /You're covered/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy cover for/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Buy at new price/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Start a new quote/i })).not.toBeInTheDocument();
  });
});
