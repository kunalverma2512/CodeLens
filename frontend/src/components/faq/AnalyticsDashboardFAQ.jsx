import { analyticsDashboardFaqs } from "../../data/faqs/analyticsDashboard";
import FAQSectionBlock from "./FAQSectionBlock";

export default function AnalyticsDashboardFAQ({ faqs = analyticsDashboardFaqs }) {
  return (
    <FAQSectionBlock
      id="analytics-dashboard"
      titleId="analytics-title"
      eyebrow="Insights"
      dotColor="#4F46E5"
      title="Analytics Dashboard"
      faqs={faqs}
    />
  );
}
