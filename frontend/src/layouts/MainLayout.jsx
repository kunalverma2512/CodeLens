import { useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Navbar from "../components/shared/Navbar";
import Footer from "../components/shared/Footer";
import ContestReminderNotifier from "../components/shared/ContestReminderNotifier";
import { ReminderProvider } from "../context/ReminderContext";

export default function MainLayout({ children }) {
  const { pathname } = useLocation();
  const isApexWorkspace = pathname.startsWith("/apex-ai/workspace");

  return (
    <MotionConfig reducedMotion="user">
      <ReminderProvider>
        <div
          className={`min-h-screen flex flex-col font-sans ${
            isApexWorkspace ? "bg-[#0B0D11] text-slate-50" : "bg-white text-[#111317]"
          }`}
        >
          <Navbar />
          <main className="flex-1 w-full flex flex-col">
            {children}
          </main>
          {!isApexWorkspace && <Footer />}
          <ContestReminderNotifier />
        </div>
      </ReminderProvider>
    </MotionConfig>
  );
}
