import { gettingStartedFaqs } from "../../data/faqs/gettingStarted";
import FAQSectionBlock from "./FAQSectionBlock";

export default function GettingStartedFAQ({ faqs = gettingStartedFaqs }) {
  return (
    <FAQSectionBlock
      id="getting-started"
      titleId="getting-started-title"
      eyebrow="Basics"
      dotColor="#F15A29"
      title="Getting Started"
      faqs={faqs}
    />
  );
}
