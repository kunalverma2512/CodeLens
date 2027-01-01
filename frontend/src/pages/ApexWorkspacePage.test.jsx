import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent, within, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ApexWorkspacePage from "./ApexWorkspacePage";

const mockListConversations = vi.fn();
const mockCreateConversation = vi.fn();
const mockLoadConversation = vi.fn();
const mockDeleteConversation = vi.fn();
const mockTogglePinConversation = vi.fn();
const mockSendMessage = vi.fn();
const mockGetAiKeyStatus = vi.fn();
const mockSaveAiKey = vi.fn();
const mockDeleteAiKey = vi.fn();

vi.mock("../services/userService", () => ({
  getAiKeyStatus: (...args) => mockGetAiKeyStatus(...args),
  saveAiKey: (...args) => mockSaveAiKey(...args),
  deleteAiKey: (...args) => mockDeleteAiKey(...args),
}));

vi.mock("../services/apexService", () => ({
  listConversations: (...args) => mockListConversations(...args),
  createConversation: (...args) => mockCreateConversation(...args),
  loadConversation: (...args) => mockLoadConversation(...args),
  deleteConversation: (...args) => mockDeleteConversation(...args),
  togglePinConversation: (...args) => mockTogglePinConversation(...args),
  sendMessage: (...args) => mockSendMessage(...args),
}));

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({
    user: { name: "Kunal Verma", email: "kunal@example.com" },
    isAuthenticated: true,
  }),
}));

const renderWorkspace = () =>
  render(
    <MemoryRouter initialEntries={["/apex-ai/workspace"]}>
      <ApexWorkspacePage />
    </MemoryRouter>
  );

describe("ApexWorkspacePage (BoardUI-inspired redesign)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockListConversations.mockResolvedValue({
      data: {
        data: {
          conversations: [
            {
              _id: "c1",
              title: "DP Practice Audit",
              pinned: false,
              updatedAt: new Date().toISOString(),
              lastMessagePreview: "Let's focus on 1400 dp",
            },
          ],
        },
      },
    });
    mockCreateConversation.mockResolvedValue({
      data: {
        data: {
          conversation: {
            _id: "c-new",
            title: "New Conversation",
            pinned: false,
            updatedAt: new Date().toISOString(),
          },
        },
      },
    });
    mockTogglePinConversation.mockResolvedValue({ data: { success: true } });
    mockDeleteConversation.mockResolvedValue({ data: { success: true } });
    mockSendMessage.mockImplementation(() => () => {});
    mockGetAiKeyStatus.mockResolvedValue({
      data: {
        mode: "platform",
        hasCustomKey: false,
        keyHint: null,
        status: null,
        limits: { apexMessagesPerHour: 20, summaryRefreshesPerHour: 5 },
      },
    });
    mockSaveAiKey.mockResolvedValue({
      data: {
        mode: "byok",
        hasCustomKey: true,
        keyHint: "AIza••••9xQp",
        status: "active",
        limits: { apexMessagesPerHour: 100, summaryRefreshesPerHour: 20 },
      },
    });
    mockDeleteAiKey.mockResolvedValue({
      data: {
        mode: "platform",
        hasCustomKey: false,
        keyHint: null,
        status: null,
        limits: { apexMessagesPerHour: 20, summaryRefreshesPerHour: 5 },
      },
    });
  });

  it("renders dynamic time-aware greeting, docked starter prompt strip, and an enabled composer", async () => {
    renderWorkspace();

    const heading = await screen.findByRole("heading", { level: 2 });
    expect(heading.textContent).toMatch(/Kunal/);
    expect(
      screen.getByText(/\d{2}:\d{2}\s*·\s*(EARLY SESSION|MORNING|AFTERNOON|EVENING|LATE SESSION)/)
    ).toBeInTheDocument();

    const dock = screen.getByLabelText("Suggested prompts");
    expect(within(dock).getByRole("button", { name: /Skill Audit/i })).toBeInTheDocument();
    expect(within(dock).getByRole("button", { name: /Project Direction/i })).toBeInTheDocument();
    expect(within(dock).getByRole("button", { name: /30-Day Plan/i })).toBeInTheDocument();
    expect(within(dock).getByRole("button", { name: /GitHub Review/i })).toBeInTheDocument();

    const textarea = screen.getByLabelText("Message APEX");
    expect(textarea).not.toBeDisabled();
    expect(await screen.findByText("DP Practice Audit")).toBeInTheDocument();
  });

  it("auto-creates a conversation when typing and sending directly from empty state", async () => {
    const user = userEvent.setup();
    renderWorkspace();

    const textarea = await screen.findByLabelText("Message APEX");
    await user.type(textarea, "Review my recent contests{Enter}");

    await waitFor(() => {
      expect(mockCreateConversation).toHaveBeenCalledTimes(1);
      expect(mockSendMessage).toHaveBeenCalledWith(
        "c-new",
        "Review my recent contests",
        expect.any(Function),
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      );
    });
  });

  it("streams assistant response and displays live AgentThinking tool status", async () => {
    const user = userEvent.setup();
    let capturedCallbacks = null;
    mockSendMessage.mockImplementation((_id, _msg, onChunk, onDone, _onError, onStatus) => {
      capturedCallbacks = { onChunk, onDone, onStatus };
      onStatus("Inspecting repository README...");
      return () => {};
    });

    renderWorkspace();
    const dock = await screen.findByLabelText("Suggested prompts");
    const starterBtn = within(dock).getByRole("button", { name: /Skill Audit/i });
    await user.click(starterBtn);

    await waitFor(() => {
      expect(screen.getAllByText("Inspecting repository README...").length).toBeGreaterThan(0);
    });

    act(() => {
      capturedCallbacks.onChunk("Here is your honest audit.");
      capturedCallbacks.onDone({ title: "Honest DSA Audit" });
    });

    expect(await screen.findByText("Here is your honest audit.")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByLabelText("Suggested prompts")).not.toBeInTheDocument();
    });
  });

  it("opens Command Palette on Cmd/Ctrl+K and filters conversations", async () => {
    const user = userEvent.setup();
    renderWorkspace();
    await screen.findByText("DP Practice Audit");

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const dialog = await screen.findByRole("dialog", { name: "Search APEX workspace" });
    const searchInput = within(dialog).getByLabelText("Search commands and conversations");
    await user.type(searchInput, "DP Practice");

    expect(within(dialog).getByText("DP Practice Audit")).toBeInTheDocument();
    expect(within(dialog).queryByText("New chat")).not.toBeInTheDocument();
  });

  it("pins and deletes a conversation from the sidebar", async () => {
    const user = userEvent.setup();
    renderWorkspace();
    await screen.findByText("DP Practice Audit");

    await user.click(screen.getByLabelText("Pin conversation: DP Practice Audit"));
    await waitFor(() => {
      expect(mockTogglePinConversation).toHaveBeenCalledWith("c1", true);
    });
    expect(await screen.findByText("Pinned")).toBeInTheDocument();

    await user.click(screen.getByLabelText("Delete conversation: DP Practice Audit"));
    await user.click(screen.getByLabelText("Confirm delete conversation: DP Practice Audit"));
    await waitFor(() => {
      expect(mockDeleteConversation).toHaveBeenCalledWith("c1");
    });
    expect(screen.queryByText("DP Practice Audit")).not.toBeInTheDocument();
  });

  it("opens optional BYOK modal, saves a personal Gemini key, and removes it back to shared key", async () => {
    const user = userEvent.setup();
    renderWorkspace();
    await screen.findByText("DP Practice Audit");

    await user.click(screen.getByLabelText("API key settings"));
    const dialog = await screen.findByRole("dialog", { name: "Gemini API Key Settings" });
    const keyInput = within(dialog).getByLabelText("Your Gemini API key");
    await user.type(keyInput, "AIzaSyTestFakeKey1234567890abcd9xQp");
    await user.click(within(dialog).getByRole("button", { name: "Verify & Save" }));

    await waitFor(() => {
      expect(mockSaveAiKey).toHaveBeenCalledWith("AIzaSyTestFakeKey1234567890abcd9xQp");
    });
    expect(await within(dialog).findByText("Using your personal key")).toBeInTheDocument();
    expect(await screen.findByText("Your key")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Remove key" }));
    await waitFor(() => {
      expect(mockDeleteAiKey).toHaveBeenCalledTimes(1);
    });
    expect(await within(dialog).findByText("Using CodeLens shared key")).toBeInTheDocument();
  });
});
