import Navbar from "./components/layout/Navbar";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Projects from "./components/sections/Projects";
import Skills from "./components/sections/Skills/index"; 
import Journey from "./components/sections/Journey";
import Archive from "./components/sections/Archive";
import Contact from "./components/sections/Contact";
import Footer from "./components/layout/Footer";
import CustomCursor from "./components/ui/CustomCursor";
import ConstellationField from "./components/ui/ConstellationField";

export default function App() {
  return (
    <div className="min-h-screen bg-bg-primary text-text-primary font-body">
      <CustomCursor />
      <Navbar />
      <Hero />

      {/* ── Editorial Portfolio Flow with Unified Technical Background ── */}
      <div id="content-flow" className="relative bg-[#050505] overflow-x-clip">
        <ConstellationField />
        <div className="relative z-10">
          <About />
          <Projects />
          <Skills />
          <Journey />
          <Archive />
          <Contact />
        </div>
      </div>

      <Footer />
    </div>
  );
}