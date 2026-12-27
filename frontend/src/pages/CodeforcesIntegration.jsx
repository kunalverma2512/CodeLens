import HeroSection from "../components/CodeforcesIntegrationSections/HeroSection";
import VerificationFlowSection from "../components/CodeforcesIntegrationSections/VerificationFlowSection";
import RankTierExplorerSection from "../components/CodeforcesIntegrationSections/RankTierExplorerSection";
import PrivacySection from "../components/CodeforcesIntegrationSections/PrivacySection";
import GetStartedSection from "../components/CodeforcesIntegrationSections/GetStartedSection";

export default function CodeforcesIntegration() {
  return (
    <div className="w-full bg-white text-[#111317] overflow-x-clip">
      <HeroSection />
      <VerificationFlowSection />
      <RankTierExplorerSection />
      <PrivacySection />
      <GetStartedSection />
    </div>
  );
}
