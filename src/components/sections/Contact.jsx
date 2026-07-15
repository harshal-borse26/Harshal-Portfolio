import { motion } from "framer-motion";
import { FiMail, FiLinkedin, FiGithub, FiDownload, FiArrowUpRight } from "react-icons/fi";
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
    <section id="contact" className="py-20 md:py-28 lg:py-32">
      <div className="max-w-4xl mx-auto px-5 md:px-8 lg:px-10">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-10 md:mb-14 text-center md:text-left">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.3em] text-text-muted font-nav mb-3 md:mb-4">
              Contact
            </p>
            <h2 className="text-[clamp(2.5rem,10vw,4.5rem)] font-heading font-bold text-text-primary leading-none">
              Get In{" "}
              <span className="text-accent">Touch</span>
            </h2>
            <div className="mt-5 w-12 h-0.5 bg-accent mx-auto md:mx-0" />
          </div>
        </ScrollReveal>

        {/* Description */}
        <ScrollReveal>
          <p className="text-[15px] md:text-base text-text-secondary font-body max-w-lg mx-auto md:mx-0 mb-10 md:mb-12 leading-relaxed text-center md:text-left">
            Have a project idea, an opportunity, or just want to connect? I'd love to hear from you.
          </p>
        </ScrollReveal>

        {/* Contact cards – 1 col on mobile, 2 col on sm+ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5">
          {contactItems.map((item) => (
            <ScrollReveal key={item.label}>
              <motion.a
                href={item.href}
                download={item.download || undefined}
                target={item.download ? undefined : "_blank"}
                rel="noopener noreferrer"
                whileHover={{ y: -3, borderColor: "rgba(177,90,43,0.6)" }}
                className="flex items-center gap-4 p-5 bg-bg-card border border-border-primary rounded-2xl group transition-all duration-300 hover:shadow-xl hover:shadow-accent/5 touch-manipulation min-h-[72px]"
              >
                {/* Icon */}
                <div className="w-11 h-11 shrink-0 rounded-xl bg-bg-primary border border-border-primary flex items-center justify-center text-text-secondary group-hover:text-accent transition-colors duration-300">
                  <item.icon size={20} />
                </div>

                {/* Text */}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-text-muted uppercase tracking-wider font-nav">{item.label}</p>
                  <p className="text-text-primary font-body text-sm mt-0.5 truncate">{item.value}</p>
                </div>

                {/* Arrow */}
                <FiArrowUpRight
                  size={16}
                  className="shrink-0 text-text-muted group-hover:text-accent transition-colors duration-300"
                />
              </motion.a>
            </ScrollReveal>
          ))}
        </div>

        {/* CTA message on mobile */}
        <ScrollReveal>
          <div className="mt-10 md:mt-14 text-center">
            <p className="text-xs text-text-muted font-body">
              Based in India · Available for freelance & full-time
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}