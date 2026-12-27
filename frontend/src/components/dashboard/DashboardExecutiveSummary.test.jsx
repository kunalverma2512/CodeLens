import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import DashboardExecutiveSummary from "./DashboardExecutiveSummary";

const mockGetDashboardSummary = vi.fn();
const mockRefreshDashboardSummary = vi.fn();

vi.mock("../../services/aiService", () => ({
  getDashboardSummary: (...args) => mockGetDashboardSummary(...args),
  refreshDashboardSummary: (...args) => mockRefreshDashboardSummary(...args),
}));

vi.mock("../plates/CausticSilkPlate", () => ({
  default: ({ children, className }) => (
    <div data-testid="caustic-plate" className={className}>
      {children}
    </div>
  ),
}));

const SAMPLE_RESPONSE = {
  success: true,
  data: {
    status: "ready",
    summary: "Rating stalled at 1410.",
    cached: true,
    generatedAt: new Date().toISOString(),
    connectedPlatforms: { codeforces: true, github: false },
    syncedAt: { codeforces: new Date().toISOString(), github: null },
    report: {
      headline: "Rating stalled at 1410 because 18 of 23 recent solves sit below 1300.",
      coverageNote: "Codeforces metadata synced.",
      realityChecks: [
        {
          label: "Comfort-zone drift",
          severity: "warning",
          evidence: "18 / 23 solves",
          finding: "Most recent accepted submissions sit under your rating band.",
        },
      ],
      blindSpots: [
        {
          title: "Dynamic programming gap",
          metric: "DP · 47d idle",
          detail: "No accepted dp problem since last month.",
          apexPrompt: "Build a 5-problem dp restart set at 1400-1500.",
        },
      ],
      next7Days: [
        {
          step: "Solve five 1400-1500 dp problems before checking editorials.",
          target: "5 problems · dp",
          why: "Restores pattern recall in your oldest core tag.",
        },
      ],
    },
  },
};

describe("DashboardExecutiveSummary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not call getDashboardSummary while platform link status is loading", () => {
    render(
      <MemoryRouter>
        <DashboardExecutiveSummary cfLoading={true} ghLoading={false} />
      </MemoryRouter>
    );

    expect(mockGetDashboardSummary).not.toHaveBeenCalled();
    expect(screen.getByText(/checking links/i)).toBeInTheDocument();
  });

  it("renders Signal Calibration Plate without calling Gemini when 0 platforms are linked", async () => {
    const onConnect = vi.fn();
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <DashboardExecutiveSummary
          cfConnected={false}
          ghConnected={false}
          cfLoading={false}
          ghLoading={false}
          onConnectCodeforces={onConnect}
        />
      </MemoryRouter>
    );

    expect(mockGetDashboardSummary).not.toHaveBeenCalled();
    expect(screen.getByText(/connect your engineering signal/i)).toBeInTheDocument();
    expect(screen.getByText(/0 \/ 2 linked/i)).toBeInTheDocument();
    expect(screen.getByText(/no gemini call made until a channel is linked/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /connect handle/i }));
    expect(onConnect).toHaveBeenCalledTimes(1);
  });

  it("renders structured reality dossier and supports Re-analyze when a platform is linked", async () => {
    mockGetDashboardSummary.mockResolvedValueOnce(SAMPLE_RESPONSE);
    mockRefreshDashboardSummary.mockResolvedValueOnce({
      ...SAMPLE_RESPONSE,
      data: { ...SAMPLE_RESPONSE.data, cached: false },
    });

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <DashboardExecutiveSummary
          cfConnected={true}
          ghConnected={false}
          cfLoading={false}
          ghLoading={false}
          cfHandle="kunal_cf"
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(mockGetDashboardSummary).toHaveBeenCalledTimes(1);
    });

    expect(
      await screen.findByText(/rating stalled at 1410 because 18 of 23 recent solves/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/comfort-zone drift/i)).toBeInTheDocument();
    expect(screen.getByText(/dynamic programming gap/i)).toBeInTheDocument();
    expect(screen.getByText(/dp · 47d idle/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ask apex/i })).toBeInTheDocument();
    expect(screen.getByText(/cf only/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /re-analyze telemetry report/i }));
    await waitFor(() => {
      expect(mockRefreshDashboardSummary).toHaveBeenCalledTimes(1);
    });
  });
});
