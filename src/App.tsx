import { Route } from "react-router-dom";
import PageTransition from "./components/effects/PageTransition";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";
import About from "./pages/About";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import JarViewport from "./components/jar/JarViewport";
import { ThemeJarProvider } from "./context/ThemeJarContext";

export default function App() {
  return (
    <ThemeJarProvider>
      <JarViewport>
        <div className="site-shell">
          <Navbar />
          <main className="page-content">
            <PageTransition>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="*" element={<Home />} />
            </PageTransition>
          </main>
          <Footer />
        </div>
      </JarViewport>
    </ThemeJarProvider>
  );
}
