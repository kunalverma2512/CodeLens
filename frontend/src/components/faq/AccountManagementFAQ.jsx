import { accountManagementFaqs } from "../../data/faqs/accountManagement";
import FAQSectionBlock from "./FAQSectionBlock";

export default function AccountManagementFAQ({ faqs = accountManagementFaqs }) {
  return (
    <FAQSectionBlock
      id="account-management"
      titleId="account-title"
      eyebrow="Profile"
      dotColor="#D97706"
      title="Account Management"
      faqs={faqs}
    />
  );
}
