import Navbar from "./components/layout/Navbar";
import Hero from "./components/sections/Hero";
import About from "./components/sections/About";
import Projects from "./components/sections/Projects";
import Journey from "./components/sections/Journey";
import Contact from "./components/sections/Contact";
import Footer from "./components/layout/Footer";
import CustomCursor from "./components/ui/CustomCursor";
import Skills from "./components/sections/Skills/index"; 

export default function App() {
  return (
     <div className="min-h-screen bg-primary text-text-primary font-body">
       <CustomCursor />
      <Navbar />
      <Hero />
      <About />
      <Projects />
      <Journey />
      <Skills />
      <Contact />
      <Footer />
    </div>
  );
}