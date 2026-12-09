"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { propertyCategories } from "@/data/propertiesData";
import { ArrowUpRight, Building2 } from "lucide-react";

export default function FeaturedPortfolio() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="portfolio"
      ref={sectionRef}
      className="py-24 sm:py-32 text-[#111827] relative overflow-hidden border-y border-[#FED7AA]/40"
      style={{
        background: "linear-gradient(180deg, #FFFBF8 0%, #FFF4ED 50%, #FFFBF8 100%)",
      }}
    >
      {/* Subtle Warm Orange Glow Highlights */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#FF7900]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -left-24 w-96 h-96 bg-[#FF7900]/4 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ─── Section Header ─── */}
        <div
          className="max-w-2xl transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0)" : "translateY(24px)",
          }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-5 bg-orange-500/10 text-[#FF7900] border border-orange-500/20">
            <span>Explore Properties</span>
          </div>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08]"
            style={{ fontFamily: "var(--font-outfit)", color: "#111827" }}
          >
            Explore Properties <span className="text-[#FF7900]">&amp;</span> Projects
          </h2>
          <p className="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-xl">
            Choose a property category to explore the projects available across Gurugram.
          </p>
        </div>

        {/* ─── Property Categories ─── */}
        <div
          className="mt-12 transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transitionDelay: "150ms",
            transform: isVisible ? "translateY(0)" : "translateY(16px)",
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {propertyCategories.map((category) => (
              <Link
                key={category}
                href={`/properties/${category.toLowerCase().replace(/\s+/g, "-")}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-orange-200/70 bg-white/80 px-6 py-5 text-base font-bold text-slate-800 shadow-sm transition-all hover:-translate-y-1 hover:border-[#FF7900] hover:shadow-lg"
              >
                <span className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-[#FF7900]" />
                  {category}
                </span>
                <ArrowUpRight className="h-5 w-5 text-slate-400 transition-colors group-hover:text-[#FF7900]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
