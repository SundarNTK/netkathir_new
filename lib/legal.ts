/** Legal page copy, taken word-for-word from the live site (netkathir.com/privacy-policy and /terms-and-conditions). */

export type LegalSection = { title: string; text: string };

export type LegalDoc = {
  slug: string;
  href: string;
  label: string;
  title: string;
  description: string;
  /** short takeaways, each one restating something the full text below already says */
  highlights: string[];
  sections: LegalSection[];
};

export const PRIVACY: LegalDoc = {
  slug: "privacy-policy",
  href: "/privacy-policy",
  label: "Privacy Policy",
  title: "Privacy Policy",
  description:
    "How Netkathir Technologies Pvt. Ltd. collects, uses and protects your personal information when you visit netkathir.com or contact us.",
  highlights: ["We do not sell or rent your personal information", "Ask us to access, correct or delete your data at any time", "Control or disable cookies from your browser settings"],
  sections: [
    {
      title: "Introduction",
      text: "At Netkathir Technologies Pvt. Ltd. we value and respect your privacy. This Privacy Policy explains how we collect, use, and protect your personal information when you visit netkathir.com or contact us through this website. By using this website, you agree to the terms of this Privacy Policy.",
    },
    {
      title: "Information We Collect",
      text: "When you use our contact form, chat assistant, or otherwise reach out to us, we may collect your name, email address, phone number, company name, and any project details you share with us. We may also collect standard analytics data such as pages visited and general location, used to understand how visitors use our website.",
    },
    {
      title: "How We Use Your Information",
      text: "We use the information you provide to respond to your inquiries, discuss potential projects, and provide the services you request. We do not sell or rent your personal information to third parties. Analytics data is used in aggregate to improve our website and services.",
    },
    {
      title: "Cookies and Analytics",
      text: "This website may use cookies and analytics tools (such as Google Analytics) to understand visitor behavior and improve our content. You can control or disable cookies through your browser settings at any time.",
    },
    {
      title: "Data Security",
      text: "We take reasonable technical and organizational measures to protect the personal information you share with us from unauthorized access, alteration, or disclosure.",
    },
    {
      title: "Your Rights",
      text: "You may request access to, correction of, or deletion of the personal information we hold about you at any time by contacting us using the details on our Contact page.",
    },
    {
      title: "Changes to This Policy",
      text: "We may update this Privacy Policy from time to time to reflect changes in our practices or for legal reasons. Continued use of this website after changes are posted indicates your acceptance of the revised policy.",
    },
    {
      title: "Contact Us",
      text: "If you have any questions about this Privacy Policy, please contact us using the details on our Contact page.",
    },
  ],
};

export const TERMS: LegalDoc = {
  slug: "terms-and-conditions",
  href: "/terms-and-conditions",
  label: "Terms & Conditions",
  title: "Terms and Conditions",
  description:
    "The terms that govern your use of the netkathir.com website, operated by Netkathir Technologies Pvt. Ltd.",
  highlights: ["Use this website for lawful purposes only", "Project scope, timelines and pricing are agreed through direct consultation", "Content is protected by intellectual property laws"],
  sections: [
    {
      title: "Introduction",
      text: "These Terms and Conditions govern your use of the netkathir.com website, operated by Netkathir Technologies Pvt. Ltd. By accessing or using this website, you agree to be bound by these Terms.",
    },
    {
      title: "Use of This Website",
      text: "This website is provided for informational purposes to help you learn about our services and get in touch with our team. You agree to use this website only for lawful purposes and not to misuse any content, forms, or features provided.",
    },
    {
      title: "Intellectual Property",
      text: "All content on this website, including text, graphics, logos, and software, is the property of Netkathir Technologies Pvt. Ltd. unless otherwise stated, and is protected by applicable intellectual property laws. You may not reproduce, distribute, or create derivative works from this content without our permission.",
    },
    {
      title: "Service Descriptions",
      text: "Descriptions of our services, case studies, and past projects on this website are provided for general informational purposes. Specific project scope, timelines, and pricing are determined individually through direct consultation.",
    },
    {
      title: "Third-Party Links",
      text: "This website may contain links to third-party websites or services (such as our Garage Bill app listing or social media pages). We are not responsible for the content or practices of these external sites.",
    },
    {
      title: "Limitation of Liability",
      text: "To the fullest extent permitted by law, Netkathir Technologies Pvt. Ltd. shall not be liable for any indirect, incidental, or consequential damages arising from your use of this website.",
    },
    {
      title: "Changes to These Terms",
      text: "We reserve the right to update these Terms and Conditions at any time. Continued use of this website after changes are posted indicates your acceptance of the revised Terms.",
    },
    {
      title: "Contact Us",
      text: "For questions regarding these Terms, please contact us using the details on our Contact page.",
    },
  ],
};

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
