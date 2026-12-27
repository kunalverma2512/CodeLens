import { communityFaqs } from "../../data/faqs/community";
import FAQSectionBlock from "./FAQSectionBlock";

export default function CommunityFAQ({ faqs = communityFaqs }) {
  return (
    <FAQSectionBlock
      id="community"
      titleId="community-title"
      eyebrow="Community First"
      dotColor="#2563EB"
      title="Community Support"
      description="CodeLens grows through open-source contributors, developer feedback, bug reports, and collaborative community support."
      faqs={faqs}
    />
  );
}
