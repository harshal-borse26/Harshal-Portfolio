import { useState } from "react";
import { motion } from "framer-motion";
import { FiMail, FiLinkedin, FiGithub, FiDownload, FiArrowUpRight } from "react-icons/fi";
import ScrollReveal from "../ui/ScrollReveal";
import ArchiveFolderCard from "./ArchiveFolderCard";

const contactItems = [
  {
    label: "Email",
    value: "borseh47@gmail.com",
    href: "mailto:borseh47@gmail.com",
    icon: FiMail,
    track: "email",
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/harshal-borse-profile",
    href: "https://www.linkedin.com/in/harshal-borse-profile/",
    icon: FiLinkedin,
    track: "linkedin",
  },
  {
    label: "GitHub",
    value: "github.com/harshal-borse26",
    href: "https://github.com/harshal-borse26",
    icon: FiGithub,
    track: "github",
  },
  {
    label: "Resume",
    value: "Download Resume (PDF)",
    href: "/assets/resume.pdf",
    icon: FiDownload,
    download: true,
    track: "resume_pdf",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fallbackError =
      "Unable to send your message right now. Please email borseh47@gmail.com directly.";

    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();

    if (
      name.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      message.length < 5
    ) {
      setSuccess(false);
      setError("Please provide a valid name, email, and message.");
      return;
    }

    setSending(true);
    setSuccess(false);
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website: form.website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || fallbackError);
      }
      setForm({ name: "", email: "", message: "", website: "" });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof TypeError ? fallbackError : err.message || fallbackError);
    } finally {
      setSending(false);
    }
  };

  const inputClassName =
    "w-full bg-bg-primary/80 border border-border-primary/80 rounded-lg px-3.5 py-3 font-body text-[13px] text-text-primary placeholder:text-text-muted transition-colors duration-300 focus:outline-none focus:border-accent/60 disabled:opacity-60";

  return (
    <section id="contact" className="relative scroll-mt-20 md:scroll-mt-24 py-24 md:py-32 lg:py-36 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 md:px-10 lg:px-12">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-8 md:mb-10 text-center md:text-left">
            <p className="text-[10px] md:text-xs uppercase tracking-[0.35em] text-text-muted font-nav mb-3 md:mb-4">
              Contact
            </p>
            <h2 className="text-[clamp(2.5rem,10vw,4.5rem)] font-heading font-bold text-text-primary leading-none">
              Get In <span className="text-accent">Touch</span>
            </h2>
            <div className="mt-5 w-16 h-0.5 bg-accent mx-auto md:mx-0" />
          </div>
        </ScrollReveal>

        {/* Description */}
        <ScrollReveal>
          <p className="text-[15px] md:text-[17px] text-text-secondary font-body max-w-xl mx-auto md:mx-0 mb-10 md:mb-14 leading-relaxed text-center md:text-left">
            Have a project idea, an opportunity, or just want to connect? I'd love to hear from you.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start lg:items-center">
          {/* Left column — links, form, availability */}
          <div className="lg:col-span-7 min-w-0">
            {/* Contact link cards */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              {contactItems.map((item) => (
                <motion.div key={item.label} variants={cardVariants} className="min-w-0">
                  <motion.a
                    href={item.href}
                    data-track={item.track}
                    data-track-label={item.label}
                    download={item.download || undefined}
                    target={item.download ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    whileHover={{ y: -4, borderColor: "rgba(166,78,36,0.45)" }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    className="flex items-center gap-3.5 p-4 bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-xl group transition-colors duration-300 cursor-pointer touch-manipulation min-h-[72px]"
                  >
                    <div className="w-9 h-9 shrink-0 rounded-lg bg-bg-primary/80 border border-border-primary/80 flex items-center justify-center text-text-secondary group-hover:text-accent group-hover:border-accent/30 group-hover:shadow-[0_0_15px_rgba(177,90,43,0.15)] transition-all duration-300">
                      <item.icon
                        size={16}
                        className="transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[9px] text-text-muted uppercase tracking-[0.2em] font-nav font-medium">
                        {item.label}
                      </p>
                      <p className="text-text-primary font-body text-[13px] mt-0.5 font-semibold truncate group-hover:text-white transition-colors duration-300">
                        {item.value}
                      </p>
                    </div>

                    <FiArrowUpRight
                      size={15}
                      className="shrink-0 text-text-muted group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
                    />
                  </motion.a>
                </motion.div>
              ))}
            </motion.div>

            {/* Message form */}
            <ScrollReveal>
              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-4 bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-2xl p-5 md:p-6"
              >
                <p className="text-[10px] text-text-muted uppercase tracking-[0.2em] font-nav font-medium mb-4">
                  Send a message
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    aria-label="Your name"
                    disabled={sending}
                    autoComplete="name"
                    className={inputClassName}
                  />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Your email"
                    aria-label="Your email"
                    disabled={sending}
                    autoComplete="email"
                    className={inputClassName}
                  />
                </div>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Your message"
                  aria-label="Your message"
                  rows={4}
                  disabled={sending}
                  className={`${inputClassName} mt-3.5 resize-none`}
                />
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="sr-only"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="mt-4 w-full h-11 bg-accent text-white rounded-lg font-body font-semibold text-[11px] uppercase tracking-[0.14em] hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed touch-manipulation"
                >
                  {sending ? "Sending..." : "Send Message  →"}
                </button>
                {success && (
                  <p className="mt-4 font-body text-[13px] text-emerald-500" role="status">
                    Thanks — your message has been sent.
                  </p>
                )}
                {error && (
                  <p className="mt-4 font-body text-[13px] text-red-400" role="alert">
                    {error}
                  </p>
                )}
              </form>
            </ScrollReveal>

            {/* Availability widget */}
            <ScrollReveal>
              <div className="mt-4 bg-bg-card/50 backdrop-blur-sm border border-border-primary/60 rounded-2xl p-5 shadow-xl shadow-black/10">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                  </span>
                  <span className="text-[10px] font-nav text-emerald-500 font-bold tracking-[0.25em] uppercase">
                    Available for opportunities
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div className="border-r border-border-primary/40">
                    <p className="text-[9px] text-text-muted uppercase tracking-widest font-body">Location</p>
                    <p className="text-xs text-text-secondary font-nav mt-1.5 font-semibold">Based in India</p>
                  </div>
                  <div className="border-none sm:border-r sm:border-border-primary/40">
                    <p className="text-[9px] text-text-muted uppercase tracking-widest font-body">Full-Time</p>
                    <p className="text-xs text-text-secondary font-nav mt-1.5 font-semibold">Open to Offers</p>
                  </div>
                  <div className="border-r border-border-primary/40">
                    <p className="text-[9px] text-text-muted uppercase tracking-widest font-body">Internship</p>
                    <p className="text-xs text-text-secondary font-nav mt-1.5 font-semibold">Available</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-text-muted uppercase tracking-widest font-body">Freelance</p>
                    <p className="text-xs text-text-secondary font-nav mt-1.5 font-semibold">Open to Projects</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right column — interactive archive folder */}
          <div className="lg:col-span-5 min-w-0 lg:border-l lg:border-white/[0.06] lg:pl-10 xl:pl-12">
            <ScrollReveal>
              <ArchiveFolderCard />
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
