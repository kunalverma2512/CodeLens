import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock } from "lucide-react";
import { Plate } from "../ui/Primitives";
import UpcomingContestsList from "../contests/UpcomingContestsList";

/**
 * Dashboard preview of the Codeforces contest tracker — top 3 upcoming
 * contests framed on warm paper so nested white contest cards pop cleanly.
 */
export default function UpcomingContestsWidget() {
  return (
    <Plate variant="paper" padding="lg" className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-[#E5E0D5]">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-none bg-[#FEF7E0] border border-[#FDE68A] flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5 text-[#B45309]" strokeWidth={1.85} />
          </div>
          <div>
            <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#111317]">
              Upcoming Contests
            </h3>
            <p className="text-xs text-[#6E7685] mt-0.5">
              Next scheduled Codeforces rounds
            </p>
          </div>
        </div>

        <Link
          to="/contests/codeforces"
          className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-[#111317] hover:text-[#2563EB] transition-colors whitespace-nowrap self-start sm:self-center"
        >
          Full schedule
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-1" />
        </Link>
      </div>

      <UpcomingContestsList compact limit={3} hideFooterLink />
    </Plate>
  );
}
