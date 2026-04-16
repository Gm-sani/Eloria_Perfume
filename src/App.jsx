import { useState, useEffect, useRef, useCallback } from "react";

// ── Utility helpers ─────────────────────────────────────────────────────────
const lerp = (a, b, t) => a + (b - a) * t;

// ── Custom cursor ────────────────────────────────────────────────────────────
function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const pos = useRef({ x: -200, y: -200 });
  const ring = useRef({ x: -200, y: -200 });
  const raf = useRef(null);

  useEffect(() => {
    const move = (e) => { pos.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener("mousemove", move);
    const tick = () => {
      ring.current.x = lerp(ring.current.x, pos.current.x, 0.1);
      ring.current.y = lerp(ring.current.y, pos.current.y, 0.1);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ring.current.x - 18}px, ${ring.current.y - 18}px)`;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf.current); };
  }, []);

  return (
    <>
      <div ref={dotRef} style={{ position:"fixed", top:0, left:0, width:8, height:8, borderRadius:"50%", background:"#c9a96e", pointerEvents:"none", zIndex:9999, mixBlendMode:"difference", willChange:"transform" }} />
      <div ref={ringRef} style={{ position:"fixed", top:0, left:0, width:36, height:36, borderRadius:"50%", border:"1px solid rgba(201,169,110,0.5)", pointerEvents:"none", zIndex:9998, willChange:"transform", transition:"opacity 0.2s" }} />
    </>
  );
}

// ── Loader ───────────────────────────────────────────────────────────────────
function Loader({ onDone }) {
  const [pct, setPct] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let v = 0;
    const id = setInterval(() => {
      v += Math.random() * 4 + 1;
      if (v >= 100) { v = 100; clearInterval(id); setTimeout(() => { setHidden(true); onDone(); }, 600); }
      setPct(Math.floor(v));
    }, 40);
    return () => clearInterval(id);
  }, [onDone]);

  if (hidden) return null;

  return (
    <div style={{ position:"fixed", inset:0, zIndex:9000, background:"#fdf6f0", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", transition:"opacity 0.6s", opacity: pct === 100 ? 0 : 1 }}>
      {/* logo */}
      <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(2.5rem,6vw,5rem)", letterSpacing:"0.25em", color:"#1a1118", marginBottom:"0.5rem" }}>
        Él<span style={{ color:"#c9a96e" }}>o</span>ria
      </div>
      <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.7rem", letterSpacing:"0.35em", color:"#9a7b6c", marginBottom:"3rem", textTransform:"uppercase" }}>Essence of Elegance</div>
      {/* bar */}
      <div style={{ width: "min(260px, 60vw)", height:1, background:"rgba(201,169,110,0.2)", borderRadius:2, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#c9a96e,#e8cfa0)", transition:"width 0.05s linear" }} />
      </div>
      <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.2em", color:"#c9a96e", marginTop:"1rem" }}>{pct}%</div>
    </div>
  );
}

// ── Floating particles canvas ────────────────────────────────────────────────
function Particles() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let W, H, particles, raf;
    const resize = () => {
      W = canvas.width = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 2 + 0.5,
      vx: (Math.random() - 0.5) * 0.3, vy: -Math.random() * 0.4 - 0.1,
      alpha: Math.random() * 0.5 + 0.1,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        ctx.beginPath();
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, `rgba(201,169,110,${p.alpha})`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none" }} />;
}

// ── SVG Perfume Bottle (animated) ────────────────────────────────────────────
function PerfumeBottle({ mouseX, mouseY, color = "#d4a8c7" }) {
  const tiltX = (mouseY - 0.5) * 8;
  const tiltY = (mouseX - 0.5) * -8;
  return (
    <div style={{
      transform: `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
      transition: "transform 0.12s ease-out",
      filter: "drop-shadow(0 30px 60px rgba(201,169,110,0.35)) drop-shadow(0 0 40px rgba(212,168,199,0.25))",
      transformStyle: "preserve-3d",
    }}>
      <svg width="220" height="360" viewBox="0 0 220 360" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bottleGrad" x1="30" y1="0" x2="190" y2="360" gradientUnits="userSpaceOnUse">
            <stop stopColor={color} stopOpacity="0.9"/>
            <stop offset="0.4" stopColor="#f5e6ee" stopOpacity="0.95"/>
            <stop offset="1" stopColor={color} stopOpacity="0.8"/>
          </linearGradient>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#c9a96e"/>
            <stop offset="0.5" stopColor="#e8cfa0"/>
            <stop offset="1" stopColor="#c9a96e"/>
          </linearGradient>
          <linearGradient id="gloss" x1="60" y1="80" x2="100" y2="340" gradientUnits="userSpaceOnUse">
            <stop stopColor="white" stopOpacity="0.6"/>
            <stop offset="1" stopColor="white" stopOpacity="0"/>
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="6" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <radialGradient id="capGrad" cx="50%" cy="30%" r="70%">
            <stop stopColor="#e8cfa0"/>
            <stop offset="1" stopColor="#c9a96e"/>
          </radialGradient>
        </defs>

        {/* Cap */}
        <rect x="78" y="8" width="64" height="44" rx="10" fill="url(#capGrad)" filter="url(#glow)"/>
        <rect x="84" y="10" width="18" height="40" rx="6" fill="rgba(255,255,255,0.25)"/>

        {/* Neck */}
        <rect x="88" y="52" width="44" height="22" rx="4" fill="url(#goldGrad)"/>
        <rect x="92" y="54" width="8" height="18" rx="2" fill="rgba(255,255,255,0.3)"/>

        {/* Collar */}
        <rect x="76" y="72" width="68" height="10" rx="3" fill="url(#goldGrad)"/>

        {/* Body */}
        <rect x="40" y="82" width="140" height="240" rx="28" fill="url(#bottleGrad)" filter="url(#glow)"/>

        {/* Glass gloss */}
        <rect x="60" y="100" width="28" height="180" rx="14" fill="url(#gloss)" opacity="0.7"/>

        {/* Label */}
        <rect x="55" y="148" width="110" height="90" rx="6" fill="rgba(255,255,255,0.45)" stroke="rgba(201,169,110,0.4)" strokeWidth="1"/>
        <text x="110" y="181" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize="17" fill="#5a2d4c" letterSpacing="3">Éloria</text>
        <line x1="70" y1="191" x2="150" y2="191" stroke="#c9a96e" strokeWidth="0.8"/>
        <text x="110" y="208" textAnchor="middle" fontFamily="'Jost', sans-serif" fontSize="7.5" fill="#9a7b6c" letterSpacing="3">PARFUM</text>
        <text x="110" y="224" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize="9" fill="#c9a96e" letterSpacing="1.5" fontStyle="italic">Bloom</text>

        {/* Bottom sheen */}
        <ellipse cx="110" cy="322" rx="60" ry="8" fill="rgba(201,169,110,0.2)"/>

        {/* Refraction lines */}
        <line x1="155" y1="100" x2="155" y2="310" stroke="rgba(255,255,255,0.15)" strokeWidth="2"/>
        <line x1="165" y1="110" x2="165" y2="300" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
      </svg>
    </div>
  );
}

// ── Section: Hero ────────────────────────────────────────────────────────────
function Hero() {
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5 });
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => { setTimeout(() => setVisible(true), 200); }, []);

  const onMove = useCallback((e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setMouse({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
  }, []);

  const floatAnim = {
    animation: "float 4s ease-in-out infinite",
  };

  return (
    <section ref={ref} onMouseMove={onMove} id="hero" style={{
      position:"relative", minHeight:"100vh", display:"flex", alignItems:"center",
      background:"linear-gradient(135deg,#fdf0f5 0%,#fdf6f0 50%,#f8f0f5 100%)",
      overflow:"hidden",
    }}>
      <Particles />

      {/* large bg text */}
      <div style={{ position:"absolute", bottom:"-5%", left:"-2%", fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(8rem,22vw,22rem)", color:"rgba(201,169,110,0.04)", fontWeight:700, pointerEvents:"none", userSelect:"none", whiteSpace:"nowrap" }}>
        Éloria
      </div>

      <div style={{ position:"relative", zIndex:1, width:"100%", maxWidth:1300, margin:"0 auto", padding:"6rem 2rem 4rem", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4rem", alignItems:"center" }}>
        {/* Text side */}
        <div style={{ opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(40px)", transition:"all 1s cubic-bezier(0.16,1,0.3,1)" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:"0.5rem", marginBottom:"1.5rem" }}>
            <div style={{ width:30, height:1, background:"#c9a96e" }}/>
            <span style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.3em", color:"#c9a96e", textTransform:"uppercase" }}>New Arrival 2026</span>
          </div>

          <h1 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(3rem,6vw,6rem)", lineHeight:1.05, color:"#1a1118", marginBottom:"1.5rem", fontWeight:400 }}>
            Essence of<br/><em style={{ color:"#c9a96e", fontStyle:"italic" }}>Elegance</em>
          </h1>

          <p style={{ fontFamily:"'Jost', sans-serif", fontSize:"clamp(0.95rem,1.4vw,1.1rem)", color:"#7a5c6e", lineHeight:1.8, marginBottom:"2.5rem", maxWidth:420, fontWeight:300 }}>
            Luxury fragrance crafted for every woman. Where beauty meets simplicity — a scent that tells your story.
          </p>

          <div style={{ display:"flex", gap:"1rem", flexWrap:"wrap", alignItems:"center" }}>
            <a href="#products" style={{
              fontFamily:"'Jost', sans-serif", fontSize:"0.8rem", letterSpacing:"0.2em",
              textTransform:"uppercase", padding:"1rem 2.5rem",
              background:"linear-gradient(135deg,#c9a96e,#e8cfa0,#c9a96e)", backgroundSize:"200%",
              color:"#1a1118", borderRadius:2, textDecoration:"none", fontWeight:500,
              boxShadow:"0 8px 30px rgba(201,169,110,0.35)",
              transition:"all 0.3s ease",
            }}
            onMouseEnter={e => { e.target.style.backgroundPosition = "right center"; e.target.style.boxShadow = "0 12px 40px rgba(201,169,110,0.5)"; e.target.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.target.style.backgroundPosition = "left center"; e.target.style.boxShadow = "0 8px 30px rgba(201,169,110,0.35)"; e.target.style.transform = "none"; }}>
              Discover Your Scent
            </a>
            <a href="#story" style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.8rem", letterSpacing:"0.15em", textTransform:"uppercase", color:"#9a7b8e", textDecoration:"none", display:"flex", alignItems:"center", gap:"0.5rem" }}>
              <span>Our Story</span>
              <svg width="20" height="10" viewBox="0 0 20 10"><path d="M0 5h18M14 1l4 4-4 4" stroke="#c9a96e" strokeWidth="1.2" fill="none" strokeLinecap="round"/></svg>
            </a>
          </div>

          {/* stats */}
          <div style={{ display:"flex", gap:"2.5rem", marginTop:"3rem", paddingTop:"2rem", borderTop:"1px solid rgba(201,169,110,0.2)" }}>
            {[["50K+","Happy Customers"], ["30+","Unique Scents"], ["100%","Cruelty Free"]].map(([n,l]) => (
              <div key={l}>
                <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.8rem", color:"#1a1118", fontWeight:600 }}>{n}</div>
                <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.15em", color:"#9a8090", textTransform:"uppercase", marginTop:"0.2rem" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottle side */}
        <div style={{ display:"flex", justifyContent:"center", alignItems:"center", opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(60px) scale(0.9)", transition:"all 1.2s cubic-bezier(0.16,1,0.3,1) 0.3s" }}>
          <div style={{ position:"relative", ...floatAnim }}>
            {/* Glow ring */}
            <div style={{ position:"absolute", inset:"-40px", borderRadius:"50%", background:"radial-gradient(circle,rgba(212,168,199,0.25) 0%,transparent 70%)", pointerEvents:"none" }}/>
            <PerfumeBottle mouseX={mouse.x} mouseY={mouse.y} />
          </div>
        </div>
      </div>

      {/* scroll hint */}
      <div style={{ position:"absolute", bottom:"2rem", left:"50%", transform:"translateX(-50%)", display:"flex", flexDirection:"column", alignItems:"center", gap:"0.5rem", opacity:0.6 }}>
        <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.25em", textTransform:"uppercase", color:"#c9a96e" }}>Scroll</div>
        <div style={{ width:1, height:40, background:"linear-gradient(#c9a96e,transparent)", animation:"scrollPulse 2s ease-in-out infinite" }} />
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Jost:wght@200;300;400;500&display=swap');
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
        @keyframes scrollPulse { 0%,100%{opacity:0.4;transform:scaleY(1)} 50%{opacity:1;transform:scaleY(1.2)} }
        * { cursor: none !important; box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { overflow-x: hidden; }
        @media(max-width:768px){
          * { cursor: auto !important; }
        }
      `}</style>
    </section>
  );
}

// ── Nav ──────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  const links = ["Story", "Products", "Notes", "Journal"];
  return (
    <nav style={{
      position:"fixed", top:0, left:0, right:0, zIndex:8000,
      padding:"1.2rem 2rem",
      background: scrolled ? "rgba(253,240,245,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(201,169,110,0.15)" : "none",
      transition:"all 0.4s ease",
      display:"flex", alignItems:"center", justifyContent:"space-between",
    }}>
      <a href="#hero" style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.8rem", color:"#1a1118", textDecoration:"none", letterSpacing:"0.1em" }}>
        Él<span style={{ color:"#c9a96e" }}>o</span>ria
      </a>
      <div style={{ display:"flex", gap:"2.5rem", alignItems:"center" }}>
        {links.map(l => (
          <a key={l} href={`#${l.toLowerCase()}`} style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.72rem", letterSpacing:"0.2em", textTransform:"uppercase", color:"#5a3d4e", textDecoration:"none", position:"relative" }}
          onMouseEnter={e => e.target.style.color = "#c9a96e"} onMouseLeave={e => e.target.style.color = "#5a3d4e"}>
            {l}
          </a>
        ))}
        <a href="#products" style={{
          fontFamily:"'Jost', sans-serif", fontSize:"0.68rem", letterSpacing:"0.2em", textTransform:"uppercase",
          padding:"0.6rem 1.4rem", border:"1px solid #c9a96e", color:"#c9a96e", textDecoration:"none", borderRadius:1,
          transition:"all 0.3s",
        }}
        onMouseEnter={e => { e.target.style.background = "#c9a96e"; e.target.style.color = "white"; }}
        onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "#c9a96e"; }}>
          Shop Now
        </a>
      </div>
    </nav>
  );
}

// ── Products ─────────────────────────────────────────────────────────────────
const PRODUCTS = [
  { name:"Éloria Bloom", note:"Rose · Peony · Sandalwood", price:"$48", color:"#e8b4cb", bottleColor:"#d4a8c7", desc:"Fresh floral with a soft powdery heart" },
  { name:"Éloria Mist", note:"Jasmine · Iris · Cedar", price:"$52", color:"#b4c8e8", bottleColor:"#a8c0d4", desc:"Airy aquatic with a luminous floral soul" },
  { name:"Éloria Velvet", note:"Vanilla · Oud · Amber", price:"$58", color:"#c8a87c", bottleColor:"#c9a96e", desc:"Warm sensual base with golden accords" },
  { name:"Éloria Dusk", note:"Bergamot · Violet · Musk", price:"$44", color:"#c4a8d4", bottleColor:"#b89ec8", desc:"Twilight-inspired with mysterious depth" },
];

function ProductCard({ p, i }) {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setVisible(true); }, { threshold: 0.2 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    style={{
      opacity: visible ? 1 : 0, transform: visible ? "none" : "translateY(50px)",
      transition: `all 0.8s cubic-bezier(0.16,1,0.3,1) ${i * 0.12}s`,
      background: hovered ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.7)",
      border: `1px solid ${hovered ? p.color : "rgba(201,169,110,0.15)"}`,
      borderRadius:16, padding:"2rem", textAlign:"center",
      boxShadow: hovered ? `0 30px 60px rgba(0,0,0,0.08),0 0 40px ${p.color}40` : "0 4px 20px rgba(0,0,0,0.03)",
      transform: visible ? (hovered ? "translateY(-8px)" : "none") : "translateY(50px)",
      backdropFilter:"blur(10px)",
    }}>
      <div style={{ display:"flex", justifyContent:"center", marginBottom:"1.5rem", transition:"transform 0.4s ease", transform: hovered ? "scale(1.06) rotateY(5deg)" : "none" }}>
        <PerfumeBottle mouseX={0.5} mouseY={0.5} color={p.bottleColor}/>
      </div>
      <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.3em", textTransform:"uppercase", color:p.bottleColor, marginBottom:"0.5rem" }}>Eau de Parfum</div>
      <h3 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.5rem", color:"#1a1118", marginBottom:"0.4rem", fontWeight:400 }}>{p.name}</h3>
      <p style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.75rem", color:"#9a8090", letterSpacing:"0.05em", marginBottom:"0.6rem" }}>{p.note}</p>
      <p style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.8rem", color:"#7a6070", marginBottom:"1.5rem", fontStyle:"italic" }}>{p.desc}</p>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.6rem", color:"#c9a96e", fontWeight:600 }}>{p.price}</span>
        <button style={{
          fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.2em", textTransform:"uppercase",
          padding:"0.7rem 1.4rem", background: hovered ? "linear-gradient(135deg,#c9a96e,#e8cfa0)" : "transparent",
          border:"1px solid #c9a96e", color: hovered ? "#1a1118" : "#c9a96e", borderRadius:2,
          transition:"all 0.3s ease", fontWeight:500,
        }}>Add to Bag</button>
      </div>
    </div>
  );
}

function Products() {
  return (
    <section id="products" style={{ padding:"8rem 2rem", background:"linear-gradient(180deg,#fdf6f0,#fdf0f5)" }}>
      <div style={{ maxWidth:1200, margin:"0 auto" }}>
        <SectionHeader pretitle="Collection 2026" title={<>Our Signature<br/><em style={{ color:"#c9a96e" }}>Fragrances</em></>} sub="Each bottle tells a unique story of femininity, confidence, and grace." />
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:"2rem", marginTop:"4rem" }}>
          {PRODUCTS.map((p, i) => <ProductCard key={p.name} p={p} i={i}/>)}
        </div>
      </div>
    </section>
  );
}

// ── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ pretitle, title, sub }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ textAlign:"center", opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(30px)", transition:"all 0.8s cubic-bezier(0.16,1,0.3,1)" }}>
      <div style={{ display:"inline-flex", alignItems:"center", gap:"0.75rem", marginBottom:"1rem" }}>
        <div style={{ width:30, height:1, background:"#c9a96e" }}/>
        <span style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.62rem", letterSpacing:"0.35em", color:"#c9a96e", textTransform:"uppercase" }}>{pretitle}</span>
        <div style={{ width:30, height:1, background:"#c9a96e" }}/>
      </div>
      <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(2.4rem,5vw,4rem)", color:"#1a1118", fontWeight:400, lineHeight:1.1, marginBottom:"1rem" }}>{title}</h2>
      {sub && <p style={{ fontFamily:"'Jost', sans-serif", fontSize:"1rem", color:"#9a8090", fontWeight:300, maxWidth:480, margin:"0 auto" }}>{sub}</p>}
    </div>
  );
}

// ── Story ────────────────────────────────────────────────────────────────────
function Story() {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.2 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="story" ref={ref} style={{ padding:"8rem 2rem", background:"#1a1118", overflow:"hidden", position:"relative" }}>
      {/* decorative */}
      <div style={{ position:"absolute", top:"-10%", right:"-5%", width:"50vw", height:"50vw", borderRadius:"50%", background:"radial-gradient(circle,rgba(201,169,110,0.06),transparent 70%)", pointerEvents:"none" }}/>
      <div style={{ position:"absolute", bottom:"-10%", left:"-5%", width:"40vw", height:"40vw", borderRadius:"50%", background:"radial-gradient(circle,rgba(212,168,199,0.06),transparent 70%)", pointerEvents:"none" }}/>

      <div style={{ maxWidth:1100, margin:"0 auto", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"6rem", alignItems:"center" }}>
        {/* Text */}
        <div style={{ opacity: vis ? 1 : 0, transform: vis ? "none" : "translateX(-40px)", transition:"all 1s cubic-bezier(0.16,1,0.3,1)" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:"0.75rem", marginBottom:"1.5rem" }}>
            <div style={{ width:30, height:1, background:"#c9a96e" }}/>
            <span style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.62rem", letterSpacing:"0.35em", color:"#c9a96e", textTransform:"uppercase" }}>Our Story</span>
          </div>
          <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(2.2rem,4vw,3.6rem)", color:"white", fontWeight:400, lineHeight:1.15, marginBottom:"2rem" }}>
            Crafted for Elegance,<br/><em style={{ color:"#c9a96e" }}>Designed for Confidence</em>
          </h2>
          <p style={{ fontFamily:"'Jost', sans-serif", color:"rgba(255,255,255,0.55)", lineHeight:1.9, fontSize:"0.95rem", fontWeight:300, marginBottom:"1.5rem" }}>
            Éloria was born from a dream — to make luxury fragrance accessible without compromise. We believe every woman deserves to feel extraordinary, wrapped in a scent that speaks before she does.
          </p>
          <p style={{ fontFamily:"'Jost', sans-serif", color:"rgba(255,255,255,0.55)", lineHeight:1.9, fontSize:"0.95rem", fontWeight:300, marginBottom:"2.5rem" }}>
            Our master perfumers source rare botanicals from Grasse, hand-select amber resins from the Middle East, and weave them into olfactory poetry — bottled at a price that respects you.
          </p>
          <div style={{ display:"flex", gap:"2rem", flexWrap:"wrap" }}>
            {[["Founded","2019"],["Perfumers","12"],["Countries","40+"]].map(([k,v]) => (
              <div key={k} style={{ borderLeft:"2px solid rgba(201,169,110,0.4)", paddingLeft:"1rem" }}>
                <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"2rem", color:"#c9a96e" }}>{v}</div>
                <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.2em", color:"rgba(255,255,255,0.35)", textTransform:"uppercase" }}>{k}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative columns */}
        <div style={{ opacity: vis ? 1 : 0, transform: vis ? "none" : "translateX(40px)", transition:"all 1s cubic-bezier(0.16,1,0.3,1) 0.2s", display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" }}>
          {[
            { label:"Floral Bouquet", icon:"🌸", bg:"rgba(212,168,199,0.08)", border:"rgba(212,168,199,0.2)" },
            { label:"Warm Amber", icon:"🍯", bg:"rgba(201,169,110,0.08)", border:"rgba(201,169,110,0.2)" },
            { label:"Aquatic Mist", icon:"🌊", bg:"rgba(168,192,212,0.08)", border:"rgba(168,192,212,0.2)" },
            { label:"Woody Velvet", icon:"🌿", bg:"rgba(160,130,90,0.08)", border:"rgba(180,150,100,0.2)" },
          ].map((item, i) => (
            <div key={item.label} style={{
              background:item.bg, border:`1px solid ${item.border}`, borderRadius:12,
              padding:"2rem 1.5rem", textAlign:"center",
              opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(20px)",
              transition:`all 0.8s cubic-bezier(0.16,1,0.3,1) ${0.4 + i * 0.1}s`,
            }}>
              <div style={{ fontSize:"2rem", marginBottom:"0.75rem" }}>{item.icon}</div>
              <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1rem", color:"rgba(255,255,255,0.75)", letterSpacing:"0.05em" }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Fragrance Notes ──────────────────────────────────────────────────────────
const NOTE_LAYERS = [
  { label:"Top Notes", delay:"0s", sub:"The First Impression", notes:["Bergamot","Lemon Zest","Pink Pepper","Neroli"], color:"#e8b4cb", icon:"✦" },
  { label:"Heart Notes", delay:"0.15s", sub:"The Soul of the Scent", notes:["Jasmine Absolute","Turkish Rose","Iris Root","Peony"], color:"#c9a96e", icon:"❋" },
  { label:"Base Notes", delay:"0.3s", sub:"The Lasting Memory", notes:["Sandalwood","Vanilla Bean","White Musk","Ambergris"], color:"#b89ec8", icon:"◈" },
];

function Notes() {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold:0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="notes" ref={ref} style={{ padding:"8rem 2rem", background:"linear-gradient(180deg,#fdf0f5,#fdf6f0)" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <SectionHeader pretitle="Olfactory Pyramid" title={<>The Art of<br/><em style={{ color:"#c9a96e" }}>Fragrance Notes</em></>} sub="A carefully composed symphony of scents that unfolds throughout your day." />

        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:"2rem", marginTop:"4rem" }}>
          {NOTE_LAYERS.map((layer, li) => (
            <div key={layer.label} style={{
              opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(40px)",
              transition:`all 0.8s cubic-bezier(0.16,1,0.3,1) ${li * 0.15}s`,
              background:"rgba(255,255,255,0.8)", borderRadius:16,
              border:`1px solid ${layer.color}30`, padding:"2.5rem",
              backdropFilter:"blur(10px)",
              boxShadow:`0 4px 30px ${layer.color}15`,
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:"1rem", marginBottom:"1.5rem" }}>
                <div style={{ width:44, height:44, borderRadius:"50%", background:`${layer.color}20`, border:`1px solid ${layer.color}50`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem", color:layer.color }}>
                  {layer.icon}
                </div>
                <div>
                  <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.25rem", color:"#1a1118", fontWeight:400 }}>{layer.label}</div>
                  <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.2em", color:"#9a8090", textTransform:"uppercase" }}>{layer.sub}</div>
                </div>
              </div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"0.5rem" }}>
                {layer.notes.map((n, ni) => (
                  <span key={n} style={{
                    fontFamily:"'Jost', sans-serif", fontSize:"0.72rem", letterSpacing:"0.05em",
                    padding:"0.4rem 0.9rem", borderRadius:20,
                    background:`${layer.color}15`, border:`1px solid ${layer.color}30`,
                    color:"#5a3d4e", fontWeight:300,
                    opacity: vis ? 1 : 0, transition:`opacity 0.5s ease ${li * 0.15 + ni * 0.05}s`,
                  }}>{n}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Testimonials ─────────────────────────────────────────────────────────────
const TESTI = [
  { name:"Sophia Laurent", role:"Fashion Blogger", quote:"Éloria Bloom is my everyday signature. I've never felt so effortlessly elegant.", stars:5 },
  { name:"Amara Osei", role:"Art Director", quote:"The Velvet collection lingers for hours. It's warm, sensual, and completely addictive.", stars:5 },
  { name:"Luna Reyes", role:"Yoga Instructor", quote:"Mist is everything — light, fresh, and perfect for someone who wants to feel present.", stars:5 },
];

function Testimonials() {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold:0.2 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <section ref={ref} style={{ padding:"8rem 2rem", background:"#1a1118" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:"4rem" }}>
          <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.62rem", letterSpacing:"0.35em", color:"#c9a96e", textTransform:"uppercase", marginBottom:"1rem" }}>Women Who Wear Éloria</div>
          <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(2rem,4vw,3.5rem)", color:"white", fontWeight:400 }}>Their Stories, <em style={{ color:"#c9a96e" }}>Your Inspiration</em></h2>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:"1.5rem" }}>
          {TESTI.map((t, i) => (
            <div key={t.name} style={{
              opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(30px)",
              transition:`all 0.8s cubic-bezier(0.16,1,0.3,1) ${i * 0.12}s`,
              background:"rgba(255,255,255,0.04)", border:"1px solid rgba(201,169,110,0.15)",
              borderRadius:12, padding:"2.5rem",
            }}>
              <div style={{ color:"#c9a96e", fontSize:"0.9rem", marginBottom:"1.2rem", letterSpacing:2 }}>{"★".repeat(t.stars)}</div>
              <p style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.15rem", color:"rgba(255,255,255,0.8)", lineHeight:1.7, fontStyle:"italic", marginBottom:"1.5rem" }}>"{t.quote}"</p>
              <div style={{ display:"flex", alignItems:"center", gap:"0.75rem" }}>
                <div style={{ width:36, height:36, borderRadius:"50%", background:"linear-gradient(135deg,#c9a96e,#d4a8c7)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Cormorant Garamond', serif", color:"white", fontSize:"0.85rem", fontWeight:600 }}>
                  {t.name[0]}
                </div>
                <div>
                  <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.8rem", color:"rgba(255,255,255,0.8)", fontWeight:400 }}>{t.name}</div>
                  <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", color:"rgba(255,255,255,0.35)", letterSpacing:"0.1em" }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CTA Banner ───────────────────────────────────────────────────────────────
function CTA() {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold:0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return (
    <section ref={ref} style={{ padding:"8rem 2rem", background:"linear-gradient(135deg,#fdf0f5,#fdf6ec,#f5f0fd)", textAlign:"center", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", inset:0, backgroundImage:"radial-gradient(circle at 20% 50%,rgba(212,168,199,0.15) 0%,transparent 50%),radial-gradient(circle at 80% 50%,rgba(201,169,110,0.1) 0%,transparent 50%)", pointerEvents:"none" }}/>
      <div style={{ position:"relative", opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(40px)", transition:"all 1s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.62rem", letterSpacing:"0.35em", color:"#c9a96e", textTransform:"uppercase", marginBottom:"1rem" }}>Limited Edition</div>
        <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(2.5rem,5vw,5rem)", color:"#1a1118", fontWeight:400, lineHeight:1.1, marginBottom:"1.5rem" }}>
          Discover Your<br/><em style={{ color:"#c9a96e" }}>Perfect Scent</em>
        </h2>
        <p style={{ fontFamily:"'Jost', sans-serif", fontSize:"1rem", color:"#9a8090", fontWeight:300, maxWidth:420, margin:"0 auto 3rem", lineHeight:1.7 }}>
          Take our fragrance quiz and find the Éloria that was made for you. Free shipping on orders over $60.
        </p>
        <div style={{ display:"flex", gap:"1rem", justifyContent:"center", flexWrap:"wrap" }}>
          <button style={{
            fontFamily:"'Jost', sans-serif", fontSize:"0.8rem", letterSpacing:"0.2em", textTransform:"uppercase",
            padding:"1.1rem 3rem", background:"linear-gradient(135deg,#c9a96e,#e8cfa0,#c9a96e)", backgroundSize:"200%",
            color:"#1a1118", borderRadius:2, border:"none", fontWeight:500,
            boxShadow:"0 8px 40px rgba(201,169,110,0.4)",
            transition:"all 0.3s",
          }}
          onMouseEnter={e => { e.target.style.backgroundPosition = "right"; e.target.style.transform = "translateY(-3px)"; e.target.style.boxShadow = "0 16px 50px rgba(201,169,110,0.5)"; }}
          onMouseLeave={e => { e.target.style.backgroundPosition = "left"; e.target.style.transform = "none"; e.target.style.boxShadow = "0 8px 40px rgba(201,169,110,0.4)"; }}>
            Take the Scent Quiz
          </button>
          <button style={{
            fontFamily:"'Jost', sans-serif", fontSize:"0.8rem", letterSpacing:"0.2em", textTransform:"uppercase",
            padding:"1.1rem 2.5rem", background:"transparent",
            border:"1px solid rgba(90,45,76,0.3)", color:"#5a3d4e", borderRadius:2, fontWeight:400,
            transition:"all 0.3s",
          }}
          onMouseEnter={e => { e.target.style.borderColor = "#c9a96e"; e.target.style.color = "#c9a96e"; }}
          onMouseLeave={e => { e.target.style.borderColor = "rgba(90,45,76,0.3)"; e.target.style.color = "#5a3d4e"; }}>
            Browse All Scents
          </button>
        </div>
      </div>
    </section>
  );
}

// ── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{ background:"#120d10", padding:"5rem 2rem 2rem", color:"rgba(255,255,255,0.4)" }}>
      <div style={{ maxWidth:1100, margin:"0 auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1.5fr", gap:"3rem", marginBottom:"4rem", flexWrap:"wrap" }}>
          <div>
            <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"2.2rem", color:"white", marginBottom:"1rem", letterSpacing:"0.1em" }}>
              Él<span style={{ color:"#c9a96e" }}>o</span>ria
            </div>
            <p style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.82rem", lineHeight:1.8, fontWeight:300, maxWidth:280, marginBottom:"1.5rem" }}>
              Luxury fragrance for every woman. Crafted with care, priced with heart.
            </p>
            <div style={{ display:"flex", gap:"0.75rem" }}>
              {["IG","FB","TK","PI"].map(s => (
                <div key={s} style={{ width:36, height:36, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.12)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.05em", cursor:"pointer", transition:"all 0.3s" }}
                onMouseEnter={e => { e.target.style.borderColor = "#c9a96e"; e.target.style.color = "#c9a96e"; }}
                onMouseLeave={e => { e.target.style.borderColor = "rgba(255,255,255,0.12)"; e.target.style.color = ""; }}>
                  {s}
                </div>
              ))}
            </div>
          </div>
          {[
            { title:"Collection", links:["Bloom","Mist","Velvet","Dusk","Gift Sets"] },
            { title:"Company", links:["Our Story","Sustainability","Press","Careers","Contact"] },
          ].map(col => (
            <div key={col.title}>
              <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.25em", textTransform:"uppercase", color:"#c9a96e", marginBottom:"1.5rem" }}>{col.title}</div>
              {col.links.map(l => (
                <div key={l} style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.82rem", fontWeight:300, marginBottom:"0.75rem", cursor:"pointer", transition:"color 0.2s" }}
                onMouseEnter={e => e.target.style.color = "white"}
                onMouseLeave={e => e.target.style.color = ""}>{l}</div>
              ))}
            </div>
          ))}
          <div>
            <div style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.65rem", letterSpacing:"0.25em", textTransform:"uppercase", color:"#c9a96e", marginBottom:"1.5rem" }}>Stay in the Loop</div>
            <p style={{ fontFamily:"'Jost', sans-serif", fontSize:"0.8rem", fontWeight:300, lineHeight:1.7, marginBottom:"1.25rem" }}>New launches, exclusive offers & fragrance stories — delivered to you.</p>
            <div style={{ display:"flex", background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:2, overflow:"hidden" }}>
              <input placeholder="your@email.com" style={{ flex:1, background:"transparent", border:"none", outline:"none", padding:"0.75rem 1rem", fontFamily:"'Jost', sans-serif", fontSize:"0.78rem", color:"white", fontWeight:300 }}/>
              <button style={{ background:"#c9a96e", border:"none", padding:"0 1.2rem", color:"#1a1118", fontFamily:"'Jost', sans-serif", fontSize:"0.6rem", letterSpacing:"0.15em", textTransform:"uppercase", fontWeight:500, cursor:"pointer" }}>Join</button>
            </div>
          </div>
        </div>
        <div style={{ borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:"2rem", display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:"1rem", fontSize:"0.7rem", fontFamily:"'Jost', sans-serif", fontWeight:300 }}>
          <span>© 2026 Éloria Parfums. All rights reserved.</span>
          <div style={{ display:"flex", gap:"1.5rem" }}>
            {["Privacy Policy","Terms of Use","Cookie Policy"].map(l => <span key={l} style={{ cursor:"pointer" }}>{l}</span>)}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [loaded, setLoaded] = useState(false);
  const handleDone = useCallback(() => setLoaded(true), []);

  return (
    <div style={{ fontFamily:"'Jost', sans-serif" }}>
      <Loader onDone={handleDone} />
      <CustomCursor />
      <div style={{ opacity: loaded ? 1 : 0, transition:"opacity 0.8s ease" }}>
        <Nav />
        <Hero />
        <Products />
        <Story />
        <Notes />
        <Testimonials />
        <CTA />
        <Footer />
      </div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=Jost:wght@200;300;400;500&display=swap');
        html { scroll-behavior: smooth; }
        * { box-sizing: border-box; }
        body { overflow-x: hidden; }
        @media (max-width: 768px) {
          * { cursor: auto !important; }
        }
        @media (max-width: 900px) {
          section > div[style*="grid-template-columns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
          footer > div > div[style*="grid-template-columns: 2fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
