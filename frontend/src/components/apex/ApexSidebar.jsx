import { useState } from "react";
// eslint-disable-next-line no-unused-vars -- used via <motion.*> JSX tags
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  MessageSquare,
  Pin,
  PinOff,
  Trash2,
  X,
  KeyRound,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function compactTimeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  if (hrs < 24) return `${hrs}h`;
  return `${days}d`;
}

function SidebarRow({ conv, isActive, onSelect, onDelete, onTogglePin }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <div
      className={`group relative flex items-center rounded-none transition-colors ${
        isActive
          ? "bg-white text-[#111317] shadow-[0_1px_2px_rgba(17,19,23,0.05)] border border-black/[0.08] border-l-2 border-l-[#111317]"
          : "border border-transparent text-[#3F3F46] hover:bg-black/[0.04]"
      }`}
    >
      <button
        type="button"
        onClick={() => {
          setConfirmingDelete(false);
          onSelect(conv._id);
        }}
        aria-current={isActive ? "true" : undefined}
        className={`flex min-w-0 flex-1 items-center gap-2 rounded-none px-2.5 py-2 text-left text-[13px] font-medium leading-snug focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111317]/20 cursor-pointer ${
          confirmingDelete ? "pr-1" : "pr-12"
        }`}
      >
        <span className="truncate flex-1">{conv.title || "Untitled conversation"}</span>
      </button>

      {confirmingDelete ? (
        <div className="flex shrink-0 items-center gap-1 pr-1.5">
          <button
            type="button"
            onClick={() => {
              setConfirmingDelete(false);
              onDelete(conv._id);
            }}
            aria-label={`Confirm delete conversation: ${conv.title}`}
            className="rounded-none bg-rose-600 px-2 py-0.5 text-[11px] font-medium text-white transition-colors hover:bg-rose-700 cursor-pointer"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            aria-label="Cancel delete"
            className="rounded-none p-1 text-[#71717A] transition-colors hover:bg-black/5 hover:text-[#111317] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 text-[11px] tabular-nums text-[#A1A1AA] transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0"
          >
            {compactTimeAgo(conv.updatedAt)}
          </span>
          <div className="absolute right-1.5 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
            <button
              type="button"
              onClick={() => onTogglePin(conv._id, !conv.pinned)}
              aria-label={
                conv.pinned
                  ? `Unpin conversation: ${conv.title}`
                  : `Pin conversation: ${conv.title}`
              }
              className={`rounded-none p-1 transition-colors hover:bg-black/[0.06] cursor-pointer ${
                conv.pinned ? "text-[#F15A29]" : "text-[#71717A] hover:text-[#111317]"
              }`}
            >
              {conv.pinned ? (
                <PinOff className="h-3.5 w-3.5" />
              ) : (
                <Pin className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete conversation: ${conv.title}`}
              className="rounded-none p-1 text-[#71717A] transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Floating rounded sidebar inspired by BoardUI's free Sidebar + Chat Starter rail.
 * Collapses smoothly to a 64px icon rail on desktop and slides over on mobile.
 */
export default function ApexSidebar({
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  conversations,
  loading,
  activeConvId,
  isCreating,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  onTogglePin,
  onOpenSearch,
  keyStatus,
  onOpenKeySettings,
}) {
  const { user } = useAuth();
  const isByokActive = keyStatus?.mode === "byok" && keyStatus?.status === "active";
  const isInvalidKey = keyStatus?.hasCustomKey && keyStatus?.status === "invalid";

  const pinnedConversations = conversations.filter((c) => Boolean(c.pinned));
  const recentConversations = conversations.filter((c) => !c.pinned);

  const userInitial = (user?.name || user?.email || "U").trim().charAt(0).toUpperCase();
  const userName = user?.name || "Developer";
  const userEmail = user?.email || "";

  const sidebarContent = (isDesktopCollapsed = false) => (
    <div className="flex h-full flex-col overflow-hidden p-2.5">
      {/* Header */}
      <div
        className={`flex h-10 shrink-0 items-center ${
          isDesktopCollapsed ? "justify-center" : "justify-between px-1.5"
        }`}
      >
        {!isDesktopCollapsed && (
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-none bg-[#111317] text-[11px] font-bold text-white">
              A
            </span>
            <span className="font-display text-[14px] font-semibold tracking-tight text-[#111317]">
              APEX
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isDesktopCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-7 w-7 items-center justify-center rounded-none text-[#71717A] transition-colors hover:bg-black/[0.05] hover:text-[#111317] md:inline-flex cursor-pointer"
        >
          {isDesktopCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="inline-flex h-7 w-7 items-center justify-center rounded-none text-[#71717A] transition-colors hover:bg-black/[0.05] hover:text-[#111317] md:hidden cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary actions */}
      <div className={`mt-2 flex flex-col gap-1.5 ${isDesktopCollapsed ? "items-center" : ""}`}>
        <button
          type="button"
          onClick={onNewChat}
          disabled={isCreating}
          title={isDesktopCollapsed ? "New chat" : undefined}
          aria-label="New chat"
          className={`inline-flex items-center justify-center gap-2 rounded-none border border-black/[0.09] bg-white text-[13px] font-medium text-[#111317] shadow-[0_1px_2px_rgba(17,19,23,0.04)] transition-all hover:bg-white/90 hover:border-black/[0.18] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${
            isDesktopCollapsed ? "h-10 w-10 p-0" : "h-9.5 w-full px-3 justify-start"
          }`}
        >
          {isCreating ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#71717A]" />
          ) : (
            <Plus className="h-4 w-4 text-[#111317]" />
          )}
          {!isDesktopCollapsed && <span>New chat</span>}
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          title={isDesktopCollapsed ? "Quick search (⌘K)" : undefined}
          aria-label="Quick search"
          className={`inline-flex items-center rounded-none bg-[#EAEAEE] text-[13px] text-[#52525B] transition-colors hover:bg-[#E1E1E7] hover:text-[#111317] cursor-pointer ${
            isDesktopCollapsed
              ? "h-10 w-10 justify-center p-0"
              : "h-9 w-full justify-between px-3"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            {!isDesktopCollapsed && <span>Quick Search</span>}
          </span>
          {!isDesktopCollapsed && (
            <kbd className="rounded-none bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#52525B] shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
              ⌘K
            </kbd>
          )}
        </button>
      </div>

      {/* History list (expanded only) */}
      <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-0.5">
        {!isDesktopCollapsed && (
          loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="h-4 w-4 animate-spin text-[#A1A1AA]" aria-label="Loading conversations" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="px-2 py-10 text-center">
              <MessageSquare className="mx-auto mb-2 h-5 w-5 text-[#A1A1AA]" aria-hidden="true" />
              <p className="text-xs font-medium text-[#52525B]">No threads yet</p>
              <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                Ask anything to start one.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pinnedConversations.length > 0 && (
                <div className="space-y-0.5">
                  <p className="px-2.5 pb-1 text-[11px] font-medium text-[#71717A]">
                    Pinned
                  </p>
                  {pinnedConversations.map((conv) => (
                    <SidebarRow
                      key={conv._id}
                      conv={conv}
                      isActive={conv._id === activeConvId}
                      onSelect={onSelectConversation}
                      onDelete={onDeleteConversation}
                      onTogglePin={onTogglePin}
                    />
                  ))}
                </div>
              )}

              {recentConversations.length > 0 && (
                <div className="space-y-0.5">
                  <p className="px-2.5 pb-1 text-[11px] font-medium text-[#71717A]">
                    Recent
                  </p>
                  {recentConversations.map((conv) => (
                    <SidebarRow
                      key={conv._id}
                      conv={conv}
                      isActive={conv._id === activeConvId}
                      onSelect={onSelectConversation}
                      onDelete={onDeleteConversation}
                      onTogglePin={onTogglePin}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        )}
      </div>

      {/* Footer — User identity + live BYOK key button */}
      <div className="mt-2 shrink-0 border-t border-black/[0.06] pt-2.5">
        {isDesktopCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={onOpenKeySettings}
              title={
                isInvalidKey
                  ? "Gemini key needs update"
                  : isByokActive
                    ? "Using your personal Gemini key"
                    : "Using shared Gemini key — click to add your own"
              }
              aria-label="API key settings"
              className={`relative flex h-9 w-9 items-center justify-center rounded-none transition-colors hover:bg-black/[0.05] cursor-pointer ${
                isInvalidKey
                  ? "text-amber-600"
                  : isByokActive
                    ? "text-[#047857]"
                    : "text-[#52525B] hover:text-[#111317]"
              }`}
            >
              <KeyRound className="h-4 w-4" />
              {(isByokActive || isInvalidKey) && (
                <span
                  aria-hidden="true"
                  className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${
                    isInvalidKey ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                />
              )}
            </button>
            <div
              title={userName}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111317] text-xs font-semibold text-white"
            >
              {userInitial}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111317] text-xs font-semibold text-white">
              {userInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-[#111317]">
                {userName}
              </p>
              {userEmail && (
                <p className="truncate text-[11px] text-[#71717A]">{userEmail}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onOpenKeySettings}
              aria-label="API key settings"
              title="Manage optional Gemini API key"
              className={`inline-flex shrink-0 items-center gap-1 rounded-none border px-2 py-1 text-[10.5px] font-medium transition-colors cursor-pointer ${
                isInvalidKey
                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : isByokActive
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    : "border-black/[0.09] bg-white text-[#52525B] hover:border-black/[0.2] hover:text-[#111317]"
              }`}
            >
              <KeyRound className="h-3 w-3" aria-hidden="true" />
              <span>{isInvalidKey ? "Fix key" : isByokActive ? "Your key" : "Key"}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop architectural sidebar */}
      <aside
        aria-label="Conversation history"
        className={`hidden h-full shrink-0 rounded-none border border-black/[0.09] bg-[#F6F6F7] apex-panel-shadow transition-[width] duration-300 ease-in-out md:block ${
          collapsed ? "w-[64px]" : "w-[268px]"
        }`}
      >
        {sidebarContent(collapsed)}
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-x-0 bottom-0 top-[var(--nav-height)] z-40 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              aria-hidden="true"
              className="fixed inset-x-0 bottom-0 top-[var(--nav-height)] bg-black/25 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Conversation history"
              className="relative z-10 m-2 h-[calc(100%-1rem)] w-[280px] rounded-none border border-black/[0.1] bg-[#F6F6F7] shadow-2xl"
            >
              {sidebarContent(false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
