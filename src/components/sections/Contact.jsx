import { motion } from "framer-motion";
import { FiMail, FiLinkedin, FiGithub, FiDownload } from "react-icons/fi";
import ScrollReveal from "../ui/ScrollReveal";

const contactItems = [
  {
    label: "Email",
    value: "borseh47@gmail.com",
    href: "mailto:borseh47@gmail.com",
    icon: FiMail,
  },
  {
    label: "LinkedIn",
    value: "/in/harshal-borse-profile",
    href: "https://www.linkedin.com/in/harshal-borse-profile/",
    icon: FiLinkedin,
  },
  {
    label: "GitHub",
    value: "/harshal-borse26",
    href: "https://github.com/harshal-borse26",
    icon: FiGithub,
  },
  {
    label: "Resume",
    value: "Download PDF",
    href: "/assets/resume.pdf",
    icon: FiDownload,
    download: true,
  },
];

export default function Contact() {
  return (
    <section id="contact" className="py-32 px-6 md:px-12 max-w-4xl mx-auto">
      <ScrollReveal>
        <div className="mb-20 text-center md:text-left">
          <p className="text-xs uppercase tracking-[0.3em] text-text-muted font-nav mb-4">
            Contact
          </p>
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-heading font-bold text-text-primary leading-none">
            Get In <br className="md:hidden" />
            <span className="text-accent">Touch</span>
          </h2>
          <div className="mt-6 w-16 h-0.5 bg-accent mx-auto md:mx-0" />
        </div>
      </ScrollReveal>

      <ScrollReveal>
        <p className="text-text-secondary font-body max-w-xl mx-auto md:mx-0 mb-16 leading-relaxed">
          Have a project idea, an opportunity, or just want to connect? I'd love to hear from you.
        </p>
      </ScrollReveal>

      <div className="grid sm:grid-cols-2 gap-6">
        {contactItems.map((item) => (
          <ScrollReveal key={item.label}>
            <motion.a
              href={item.href}
              download={item.download || undefined}
              target={item.download ? undefined : "_blank"}
              rel="noopener noreferrer"
              whileHover={{ y: -4, borderColor: "rgba(177,90,43,0.6)" }}
              className="flex items-center gap-5 p-6 bg-bg-card border border-border-primary rounded-2xl group transition-all duration-300 hover:shadow-xl hover:shadow-accent/5"
            >
              <div className="w-12 h-12 rounded-xl bg-bg-primary border border-border-primary flex items-center justify-center text-text-secondary group-hover:text-accent transition-colors duration-300">
                <item.icon size={22} />
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase tracking-wider font-nav">{item.label}</p>
                <p className="text-text-primary font-body text-sm mt-0.5">{item.value}</p>
              </div>
            </motion.a>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}