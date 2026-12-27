import { roadmapFaqs } from "../../data/faqs/roadmap";
import FAQSectionBlock from "./FAQSectionBlock";

export default function RoadmapFAQ({ faqs = roadmapFaqs }) {
  return (
    <FAQSectionBlock
      id="roadmap"
      titleId="roadmap-title"
      eyebrow="What's Next"
      dotColor="#4F46E5"
      title="Roadmap & Future Features"
      faqs={faqs}
    />
  );
}
