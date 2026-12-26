import { useState } from "react";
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
    value: "linkedin.com/in/harshal-borse-profile",
    href: "https://www.linkedin.com/in/harshal-borse-profile/",
    icon: FiLinkedin,
  },
  {
    label: "GitHub",
    value: "github.com/harshal-borse26",
    href: "https://github.com/harshal-borse26",
    icon: FiGithub,
  },
  {
    label: "Resume",
    value: "Download Resume (PDF)",
    href: "/assets/resume.pdf",
    icon: FiDownload,
    download: true,
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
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
    "w-full bg-bg-primary/80 border border-border-primary/80 rounded-xl px-4 py-3 font-body text-[15px] text-text-primary placeholder:text-text-muted transition-colors duration-300 focus:outline-none focus:border-accent/60 disabled:opacity-60";

  return (
    <section id="contact" className="relative py-24 md:py-32 lg:py-36 overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 md:px-10 lg:px-12">
        {/* Header */}
        <ScrollReveal>
          <div className="mb-12 md:mb-16 text-center md:text-left">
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
          <p className="text-[15px] md:text-[17px] text-text-secondary font-body max-w-xl mx-auto md:mx-0 mb-12 md:mb-16 leading-relaxed text-center md:text-left">
            Have a project idea, an opportunity, or just want to connect? I'd love to hear from you.
          </p>
        </ScrollReveal>

        {/* Contact cards - 1 col on mobile, 2 col on sm+ */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8"
        >
          {contactItems.map((item) => (
            <motion.div key={item.label} variants={cardVariants}>
              <motion.a
                href={item.href}
                download={item.download || undefined}
                target={item.download ? undefined : "_blank"}
                rel="noopener noreferrer"
                whileHover={{
                  y: -8,
                  scale: 1.02,
                  borderColor: "rgba(177,90,43,0.4)",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.4), 0 0 25px rgba(177,90,43,0.12)",
                }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="flex items-center gap-5 p-6 md:p-7 bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-2xl group transition-all duration-300 cursor-pointer touch-manipulation min-h-[88px]"
              >
                {/* Icon wrapper */}
                <div className="w-12 h-12 shrink-0 rounded-2xl bg-bg-primary/80 border border-border-primary/80 flex items-center justify-center text-text-secondary group-hover:text-accent group-hover:border-accent/30 group-hover:shadow-[0_0_15px_rgba(177,90,43,0.15)] transition-all duration-300">
                  <item.icon size={22} className="transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6" />
                </div>

                {/* Text content */}
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] text-text-muted uppercase tracking-[0.2em] font-nav font-medium">{item.label}</p>
                  <p className="text-text-primary font-body text-[15px] mt-1 font-semibold truncate group-hover:text-white transition-colors duration-300">{item.value}</p>
                </div>

                {/* Arrow */}
                <FiArrowUpRight
                  size={18}
                  className="shrink-0 text-text-muted group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
                />
              </motion.a>
            </motion.div>
          ))}
        </motion.div>

        {/* Contact form */}
        <ScrollReveal>
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-12 md:mt-16 bg-bg-card/60 backdrop-blur-md border border-border-primary/60 rounded-2xl p-6 md:p-7"
          >
            <p className="text-[10px] text-text-muted uppercase tracking-[0.2em] font-nav font-medium mb-5">
              Send a message
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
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
              rows={5}
              disabled={sending}
              className={`${inputClassName} mt-5 resize-none`}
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
              className="mt-6 w-full sm:w-auto px-8 h-12 bg-accent text-white rounded-xl font-body font-medium text-sm uppercase tracking-wider hover:bg-accent-hover transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {sending ? "Sending..." : "Send Message"}
            </button>
            {success && (
              <p className="mt-4 font-body text-[15px] text-emerald-500" role="status">
                Thanks — your message has been sent.
              </p>
            )}
            {error && (
              <p className="mt-4 font-body text-[15px] text-red-400" role="alert">
                {error}
              </p>
            )}
          </form>
        </ScrollReveal>

        {/* Premium Status Widget */}
        <ScrollReveal>
          <div className="mt-16 md:mt-24">
            <div className="max-w-xl mx-auto bg-bg-card/50 backdrop-blur-sm border border-border-primary/60 rounded-2xl p-6 shadow-xl shadow-black/10">
              <div className="flex items-center justify-center gap-2 mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                </span>
                <span className="text-[10px] md:text-xs font-nav text-emerald-500 font-bold tracking-[0.25em] uppercase">
                  AVAILABLE FOR OPPORTUNITIES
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
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}