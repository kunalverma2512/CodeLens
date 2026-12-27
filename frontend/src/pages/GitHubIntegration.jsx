import HeroSection from "../components/GitHubIntegrationSections/HeroSection";
import ScopeInspectorSection from "../components/GitHubIntegrationSections/ScopeInspectorSection";
import TelemetryShowcaseSection from "../components/GitHubIntegrationSections/TelemetryShowcaseSection";
import PrivacySection from "../components/GitHubIntegrationSections/PrivacySection";
import GetStartedSection from "../components/GitHubIntegrationSections/GetStartedSection";

export default function GitHubIntegration() {
  return (
    <div className="w-full bg-white text-[#111317] overflow-x-clip">
      <HeroSection />
      <ScopeInspectorSection />
      <TelemetryShowcaseSection />
      <PrivacySection />
      <GetStartedSection />
    </div>
  );
}
