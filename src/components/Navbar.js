"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { siteConfig as staticSiteConfig } from "@/data/siteConfig";
import {
  MessageSquare, PhoneCall, Menu, X, ChevronRight, ChevronDown,
  Home, Building, Briefcase, UserCheck, Users, Sparkles,
} from "lucide-react";

const INSTAGRAM_FALLBACK_URL = "https://www.instagram.com/property_by_ds_group?bqrl=b2NhMWJuY3NoZ2x3";

const InstagramLogo = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
);

const FacebookLogo = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.5 22v-8.25h2.77l.415-3.22H13.5V8.473c0-.932.259-1.568 1.595-1.568h1.705V4.025A22.77 22.77 0 0 0 14.316 3.9c-2.457 0-4.14 1.5-4.14 4.254v2.376H7.39v3.22h2.786V22h3.324z"/>
  </svg>
);

const YouTubeLogo = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const WhatsAppLogo = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.391c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.188.109-1.922-.125-.453-.141-1.031-.328-1.766-.656-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391s.406 0 .578.016c.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.109.203-.156.344-.313.531-.156.188-.328.406-.469.547-.156.156-.328.328-.141.656.188.328.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.625 1.609.328.156.516.141.703-.078.188-.219.813-.938 1.031-1.266.219-.328.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.813-.172 1.516z"/>
  </svg>
);

function getNavbarSocialItems(siteConfig) {
  const rawInsta = siteConfig?.socialLinks?.instagram;
  const instagramUrl =
    rawInsta && !rawInsta.includes("dsgroup_official")
      ? rawInsta
      : INSTAGRAM_FALLBACK_URL;

  return [
    {
      name: "Instagram",
      href: instagramUrl,
      bg: "bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]",
      title: "Follow us on Instagram",
      Icon: InstagramLogo,
    },
    {
      name: "Facebook",
      href: siteConfig?.socialLinks?.facebook || "https://facebook.com/dsgroupofcompanies",
      bg: "bg-[#1877F2] hover:bg-[#166FE5]",
      title: "Follow us on Facebook",
      Icon: FacebookLogo,
    },
    {
      name: "YouTube",
      href: siteConfig?.socialLinks?.youtube || "https://www.youtube.com/@DSGROUPOFCOMPANIES-w2c",
      bg: "bg-[#FF0000] hover:bg-[#E60000]",
      title: "Subscribe on YouTube",
      Icon: YouTubeLogo,
    },
    {
      name: "WhatsApp",
      href: siteConfig?.contact?.whatsappLink || siteConfig?.socialLinks?.whatsapp || "https://wa.me/917743000070",
      bg: "bg-[#25D366] hover:bg-[#20BD5A]",
      title: "Chat on WhatsApp",
      Icon: WhatsAppLogo,
    },
  ];
}

function SocialCircleLinks({ items, label, containerClassName, linkClassName, iconClassName }) {
  return (
    <div className={containerClassName} aria-label={label}>
      {items.map((item) => {
        const Icon = item.Icon;
        return (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            title={item.title}
            aria-label={item.name}
            className={`rounded-full ${item.bg} text-white flex items-center justify-center border border-white/15 transition-all duration-200 hover:scale-110 active:scale-95 ${linkClassName}`}
          >
            <Icon className={iconClassName} />
          </a>
        );
      })}
    </div>
  );
}

const projectsDropdown = [
  {
    name: "Residential",
    href: "/properties/residential",
    category: "Residential",
    icon: Home,
    desc: "Luxury 2/3/4 BHK flats, penthouses & plots",
    tag: "High Demand",
  },
  {
    name: "Commercial",
    href: "/properties/commercial",
    category: "Commercial",
    icon: Briefcase,
    desc: "Grade-A corporate offices & retail",
    tag: "High ROI",
  },
  {
    name: "New Launches",
    href: "/properties/new-launches",
    category: "New Launches",
    icon: Sparkles,
    desc: "Recently launched premium projects",
    tag: "New",
  },
];

const aboutDropdown = [
  {
    name: "About Company",
    href: "/about/company",
    icon: Building,
    desc: "Story, Vision, Credentials & RERA",
    badge: "Est. 2008",
  },
  {
    name: "About Owner",
    href: "/about/owner",
    icon: UserCheck,
    desc: "Founder & MD Surendra Soni Profile",
    badge: "18+ Yrs",
  },
  {
    name: "About Team & Employees",
    href: "/about/team",
    icon: Users,
    desc: "Department Specialists & Directory",
    badge: "Directory",
  },
];

export default function Navbar({ activeCategory, onSelectCategory, onOpenContactModal, siteConfig: propSiteConfig }) {
  const siteConfig = propSiteConfig || staticSiteConfig;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Projects dropdown state
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isMobileProjectsOpen, setIsMobileProjectsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const dropdownTimer = useRef(null);

  // About Us dropdown state
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isMobileAboutOpen, setIsMobileAboutOpen] = useState(false);
  const aboutDropdownRef = useRef(null);
  const aboutDropdownTimer = useRef(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsProjectsOpen(false);
      }
      if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(e.target)) {
        setIsAboutOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Projects hover handlers
  const handleProjectsMouseEnter = () => {
    clearTimeout(dropdownTimer.current);
    setIsProjectsOpen(true);
  };
  const handleProjectsMouseLeave = () => {
    dropdownTimer.current = setTimeout(() => setIsProjectsOpen(false), 150);
  };

  // About Us hover handlers
  const handleAboutMouseEnter = () => {
    clearTimeout(aboutDropdownTimer.current);
    setIsAboutOpen(true);
  };
  const handleAboutMouseLeave = () => {
    aboutDropdownTimer.current = setTimeout(() => setIsAboutOpen(false), 150);
  };

  const socialItems = getNavbarSocialItems(siteConfig);

  const otherNavLinks = [
    { name: "Valuable Properties", href: "/valuable-properties", isCategory: false },
    { name: "Services", href: "/#services", isCategory: false },
    { name: "Blog", href: "/blog", isCategory: false },
  ];

  const handleNavClick = (link) => {
    if (link.isCategory && onSelectCategory) onSelectCategory(link.category);
    setIsMobileMenuOpen(false);
  };

  const handleProjectClick = (cat) => {
    if (onSelectCategory) onSelectCategory(cat);
    setIsProjectsOpen(false);
    setIsMobileMenuOpen(false);
    setIsMobileProjectsOpen(false);
  };

  const isProjectActive = projectsDropdown.some((p) => p.category === activeCategory);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
            ? "glass-nav py-2.5 shadow-2xl"
            : "bg-[#111827]/85 backdrop-blur-md py-3.5 border-b border-slate-800/40"
          }`}
      >
        <div className="w-full px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between w-full gap-2">

            {/* FAR LEFT: Official DS Group Logo */}
            <Link
              href="/#hero"
              className="flex items-center gap-1.5 sm:gap-3 group focus:outline-none shrink-0"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <img
                src={siteConfig.brand.logoUrl}
                alt="DS Group of Companies - Real Estate Sector 85 Gurgaon"
                className="h-9 sm:h-12 md:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-xl"
              />
              <div className="flex flex-col leading-none">
                <span className="text-xs sm:text-base md:text-lg font-extrabold tracking-tight text-white font-outfit">
                  DS GROUP
                </span>
                <span className="text-[8px] sm:text-[9px] tracking-[0.14em] sm:tracking-[0.2em] uppercase text-(--champagne)">
                  OF COMPANIES
                </span>
              </div>
            </Link>

            {/* CENTER: Navigation Links */}
            <nav className="hidden lg:flex items-center justify-center flex-1 mx-4 xl:mx-8 gap-0.5 xl:gap-1.5">

              {/* 1. Home Link (Always First) */}
              <Link
                href="/#hero"
                className="relative px-2.5 py-2 text-xs font-semibold transition-all duration-200 group whitespace-nowrap text-slate-200 hover:text-white"
              >
                <span className="relative z-10">Home</span>
              </Link>

              {/* 2. Projects Dropdown (Enhanced Luxury White Background) */}
              <div
                ref={dropdownRef}
                className="relative"
                onMouseEnter={handleProjectsMouseEnter}
                onMouseLeave={handleProjectsMouseLeave}
              >
                <button
                  onClick={() => setIsProjectsOpen((v) => !v)}
                  className="relative flex items-center gap-1 px-2.5 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap focus:outline-none"
                  style={{ color: isProjectActive ? "var(--champagne)" : "rgba(226,232,240,0.85)" }}
                >
                  <span className="relative z-10 hover:text-white transition-colors duration-200">Projects</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${isProjectsOpen ? "rotate-180" : ""}`}
                    style={{ color: isProjectActive ? "var(--champagne)" : "rgba(226,232,240,0.6)" }}
                  />
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px transition-all duration-300"
                    style={{ width: isProjectActive ? "70%" : "0%", background: "var(--champagne)" }}
                  />
                </button>

                {/* Dropdown Panel - Ultra-Premium Luxury Glass & Card */}
                {isProjectsOpen && (
                  <div
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-92.5 rounded-3xl overflow-hidden z-50 animate-slide-up bg-white text-slate-900 border border-slate-200/80 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.04)]"
                    onMouseEnter={handleProjectsMouseEnter}
                    onMouseLeave={handleProjectsMouseLeave}
                  >
                    {/* Top Executive Accent Bar */}
                    <div className="h-0.75 w-full bg-linear-to-r from-[#FF7900] via-[#FF9A3D] to-[#F16E00]" />

                    {/* Header */}
                    <div className="px-5 pt-4 pb-3 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF7900]" />
                        <p className="text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-[#FF7900] font-outfit">
                          Our Prime Portfolio
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200/70 shadow-2xs">
                        3 Sectors
                      </span>
                    </div>

                    {/* Items */}
                    <div className="p-2.5 space-y-1.5">
                      {projectsDropdown.map((item) => {
                        const Icon = item.icon;
                        const isActive = activeCategory === item.category;
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => handleProjectClick(item.category)}
                            className={`flex items-center gap-3.5 px-3.5 py-3 rounded-2xl transition-all duration-200 group border ${
                              isActive
                                ? "bg-linear-to-r from-orange-50 to-orange-50/40 border-orange-200/80 shadow-xs"
                                : "border-transparent hover:bg-linear-to-r hover:from-orange-50/60 hover:to-orange-50/20 hover:border-orange-200/50"
                            }`}
                          >
                            <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-slate-50 text-slate-700 border border-slate-200/70 group-hover:bg-[#FF7900] group-hover:text-white group-hover:border-[#FF7900] group-hover:shadow-md group-hover:shadow-orange-500/25 group-hover:scale-105 transition-all duration-300">
                              <Icon className="w-5 h-5 stroke-[1.8]" />
                            </div>
                            <div className="flex flex-col flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-sm font-bold font-outfit text-slate-900 group-hover:text-[#FF7900] transition-colors tracking-tight">
                                  {item.name}
                                </span>
                                {item.tag && (
                                  <span className="text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-100/70 text-[#FF7900] border border-orange-200/50">
                                    {item.tag}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11.5px] text-slate-500 group-hover:text-slate-700 transition-colors truncate font-normal mt-0.5">
                                {item.desc}
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#FF7900] group-hover:translate-x-1 transition-all duration-200 shrink-0" />
                          </Link>
                        );
                      })}
                    </div>

                    {/* Footer CTA */}
                    <div className="px-5 py-3 bg-linear-to-r from-slate-50 to-orange-50/30 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href="/properties/residential"
                        onClick={() => { if (onSelectCategory) onSelectCategory("Residential"); setIsProjectsOpen(false); }}
                        className="text-xs font-bold font-outfit text-[#FF7900] hover:text-[#F16E00] transition-all flex items-center gap-1.5 group/cta"
                      >
                        <span className="group-hover/cta:underline decoration-[#FF7900]/40">Explore Residential Featured Projects</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover/cta:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Inventories Link (Direct Link) */}
              <Link
                href="/inventories"
                className="relative px-2.5 py-2 text-xs font-semibold transition-all duration-200 group whitespace-nowrap text-slate-200 hover:text-white"
              >
                <span className="relative z-10">Inventories</span>
              </Link>

              {/* 4. About Us Dropdown (Ultra-Premium Luxury Glass & Card) */}
              <div
                ref={aboutDropdownRef}
                className="relative"
                onMouseEnter={handleAboutMouseEnter}
                onMouseLeave={handleAboutMouseLeave}
              >
                <button
                  onClick={() => setIsAboutOpen((v) => !v)}
                  className="relative flex items-center gap-1 px-2.5 py-2 text-xs font-semibold transition-all duration-200 whitespace-nowrap focus:outline-none text-slate-200 hover:text-white"
                >
                  <span className="relative z-10">About Us</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 text-slate-400 ${isAboutOpen ? "rotate-180 text-orange-400" : ""}`}
                  />
                </button>

                {/* Dropdown Panel - Ultra-Premium Luxury Glass & Card */}
                {isAboutOpen && (
                  <div
                    className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-92.5 rounded-3xl overflow-hidden z-50 animate-slide-up bg-white text-slate-900 border border-slate-200/80 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.22),0_0_0_1px_rgba(0,0,0,0.04)]"
                    onMouseEnter={handleAboutMouseEnter}
                    onMouseLeave={handleAboutMouseLeave}
                  >
                    {/* Top Executive Accent Bar */}
                    <div className="h-0.75 w-full bg-linear-to-r from-[#FF7900] via-[#FF9A3D] to-[#F16E00]" />

                    {/* Header */}
                    <div className="px-5 pt-4 pb-3 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF7900]" />
                        <p className="text-[10.5px] font-extrabold uppercase tracking-[0.22em] text-[#FF7900] font-outfit">
                          About DS Group
                        </p>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200/70 shadow-2xs">
                        Corporate Profile
                      </span>
                    </div>

                    {/* Items */}
                    <div className="p-2.5 space-y-1.5">
                      {aboutDropdown.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={() => setIsAboutOpen(false)}
                            className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl transition-all duration-200 group border border-transparent hover:bg-linear-to-r hover:from-orange-50/60 hover:to-orange-50/20 hover:border-orange-200/50"
                          >
                            <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-slate-50 text-slate-700 border border-slate-200/70 group-hover:bg-[#FF7900] group-hover:text-white group-hover:border-[#FF7900] group-hover:shadow-md group-hover:shadow-orange-500/25 group-hover:scale-105 transition-all duration-300">
                              <Icon className="w-5 h-5 stroke-[1.8]" />
                            </div>
                            <div className="flex flex-col flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-sm font-bold font-outfit text-slate-900 group-hover:text-[#FF7900] transition-colors tracking-tight">
                                  {item.name}
                                </span>
                                {item.badge && (
                                  <span className="text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-100/70 text-[#FF7900] border border-orange-200/50">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <span className="text-[11.5px] text-slate-500 group-hover:text-slate-700 transition-colors truncate font-normal mt-0.5">
                                {item.desc}
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#FF7900] group-hover:translate-x-1 transition-all duration-200 shrink-0" />
                          </Link>
                        );
                      })}
                    </div>

                    {/* Footer CTA */}
                    <div className="px-5 py-3 bg-linear-to-r from-slate-50 to-orange-50/30 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        href="/about"
                        onClick={() => setIsAboutOpen(false)}
                        className="text-xs font-bold font-outfit text-[#FF7900] hover:text-[#F16E00] transition-all flex items-center gap-1.5 group/cta"
                      >
                        <span className="group-hover/cta:underline decoration-[#FF7900]/40">Explore Complete About Portal</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover/cta:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Other Nav Links: Valuable Properties, Services, Blog */}
              {otherNavLinks.map((link) => {
                const isActive = link.isCategory && activeCategory === link.category;
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => handleNavClick(link)}
                    className="relative px-2.5 py-2 text-xs font-semibold transition-all duration-200 group whitespace-nowrap"
                    style={{
                      color: isActive ? "var(--champagne)" : "rgba(226,232,240,0.85)",
                    }}
                  >
                    <span className="relative z-10 hover:text-white transition-colors duration-200">
                      {link.name}
                    </span>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-px transition-all duration-300"
                        style={{ width: "70%", background: "var(--champagne)" }}
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* FAR RIGHT (DESKTOP): Circular Social Logos + Enquire Button */}
            <div className="hidden lg:flex items-center gap-3.5 shrink-0">
              <SocialCircleLinks
                items={socialItems}
                label="Social Media Links"
                containerClassName="flex items-center gap-2.5"
                linkClassName="w-8 h-8 shadow-md"
                iconClassName="w-4 h-4"
              />

              <button
                onClick={onOpenContactModal}
                className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 hover:scale-105 active:scale-95 shadow-md flex items-center gap-1.5 cursor-pointer"
                style={{
                  background: "#FF7900",
                }}
              >
                <span>Enquire Now</span>
                <ChevronRight className="w-3 h-3 text-white" />
              </button>
            </div>

            {/* FAR RIGHT (MOBILE / TABLET): Circular Social Logos + Hamburger Menu Button */}
            <div className="flex lg:hidden items-center gap-2.5 sm:gap-3 shrink-0">
              <SocialCircleLinks
                items={socialItems}
                label="Mobile Social Media Links"
                containerClassName="flex items-center gap-2 sm:gap-2.5"
                linkClassName="w-7 h-7 sm:w-8 sm:h-8 shadow-sm"
                iconClassName="w-3.5 h-3.5 sm:w-4 sm:h-4"
              />

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 sm:p-2.5 rounded-xl transition-all duration-200 focus:outline-none flex items-center justify-center hover:bg-slate-800/80 active:scale-95 shadow-sm"
                style={{
                  background: "rgba(31,41,55,0.9)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: isMobileMenuOpen ? "var(--champagne)" : "#e2e8f0",
                }}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
      >
        <div
          className="absolute inset-0 mobile-menu-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
        />

        <div
          className={`absolute inset-y-0 right-0 w-full max-w-sm flex flex-col transition-transform duration-300 ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          style={{ background: "var(--navy-deepest)", borderLeft: "1px solid rgba(255,121,0,0.15)" }}
        >
          <div className="flex items-center justify-between p-5 sm:p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img
                src={siteConfig.brand.logoUrl}
                alt="DS Group of Companies"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain drop-shadow-md"
              />
              <div>
                <div className="text-sm font-extrabold text-white font-outfit">DS GROUP</div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-(--champagne)">OF COMPANIES</div>
              </div>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-6 px-4">
            <p className="text-[10px] font-bold tracking-[0.2em] uppercase mb-4 px-3 text-slate-400">
              Navigation
            </p>
            <div className="flex flex-col gap-1">

              {/* 1. Mobile Home Link */}
              <Link
                href="/#hero"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium text-slate-200 hover:text-white hover:bg-white/5"
              >
                <span>Home</span>
                <ChevronRight className="w-4 h-4 opacity-40" />
              </Link>

              {/* 2. Mobile Projects Accordion */}
              <div>
                <button
                  onClick={() => setIsMobileProjectsOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium"
                  style={{
                    background: isProjectActive ? "rgba(255,121,0,0.1)" : "transparent",
                    color: isProjectActive ? "var(--champagne)" : "rgba(226,232,240,0.8)",
                    border: isProjectActive ? "1px solid rgba(255,121,0,0.2)" : "1px solid transparent",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 opacity-60" />
                    <span>Projects</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 opacity-40 transition-transform duration-200 ${isMobileProjectsOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Sub-items */}
                {isMobileProjectsOpen && (
                  <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-slate-700/50 pl-3">
                    {projectsDropdown.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeCategory === item.category;
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => handleProjectClick(item.category)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm"
                          style={{
                            color: isActive ? "var(--champagne)" : "rgba(226,232,240,0.75)",
                            background: isActive ? "rgba(255,121,0,0.08)" : "transparent",
                          }}
                        >
                          <Icon className="w-3.5 h-3.5 opacity-60" />
                          <span className="font-medium">{item.name}</span>
                        </Link>
                      );
                    })}
                    <Link
                      href="/properties/residential"
                      onClick={() => { if (onSelectCategory) onSelectCategory("Residential"); setIsMobileMenuOpen(false); }}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold text-(--champagne) opacity-80"
                    >
                      View All →
                    </Link>
                  </div>
                )}
              </div>

              {/* 3. Mobile Inventories Link */}
              <Link
                href="/inventories"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium text-slate-200 hover:text-white hover:bg-white/5"
              >
                <div className="flex items-center gap-2">
                  <Home className="w-4 h-4 opacity-60" />
                  <span>Inventories</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-40" />
              </Link>

              {/* 4. Mobile About Us Accordion */}
              <div>
                <button
                  onClick={() => setIsMobileAboutOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium text-slate-200 hover:text-white hover:bg-white/5"
                >
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 opacity-60" />
                    <span>About Us</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 opacity-40 transition-transform duration-200 ${isMobileAboutOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {/* Sub-items */}
                {isMobileAboutOpen && (
                  <div className="ml-4 mt-1 flex flex-col gap-1 border-l border-slate-700/50 pl-3">
                    {aboutDropdown.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm text-slate-300 hover:text-(--champagne)"
                        >
                          <Icon className="w-3.5 h-3.5 opacity-60" />
                          <span className="font-medium">{item.name}</span>
                        </Link>
                      );
                    })}
                    <Link
                      href="/about"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold text-(--champagne) opacity-80"
                    >
                      View Complete Profile →
                    </Link>
                  </div>
                )}
              </div>

              {/* 4. Other Regular Links: Valuable Properties, Services, Blog */}
              {otherNavLinks.map((link) => {
                const isActive = link.isCategory && activeCategory === link.category;
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => handleNavClick(link)}
                    className="flex items-center justify-between px-4 py-3.5 rounded-xl transition-all duration-200 text-sm font-medium whitespace-nowrap"
                    style={{
                      background: isActive ? "rgba(255,121,0,0.1)" : "transparent",
                      color: isActive ? "var(--champagne)" : "rgba(226,232,240,0.8)",
                      border: isActive ? "1px solid rgba(255,121,0,0.2)" : "1px solid transparent",
                    }}
                  >
                    <span>{link.name}</span>
                    <ChevronRight className="w-4 h-4 opacity-40" />
                  </a>
                );
              })}
            </div>

            {/* Quick Actions within Drawer: Enquire, WhatsApp, Call */}
            <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase px-3 text-slate-400">
                Direct Contact & Enquiries
              </p>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (onOpenContactModal) {
                    onOpenContactModal();
                  }
                }}
                className="w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition-all duration-200 hover:opacity-95 active:scale-98 shadow-md flex items-center justify-center gap-2"
                style={{ background: "#FF7900" }}
              >
                <span>Enquire Now</span>
                <ChevronRight className="w-3.5 h-3.5 text-white" />
              </button>

              <a
                href={siteConfig.contact.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 text-xs font-semibold transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp: {siteConfig.contact.whatsappFormatted || siteConfig.contact.whatsappNumber}</span>
              </a>

              <a
                href={`tel:${siteConfig.contact.phonePrimary.replace(/\s+/g, "")}`}
                className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-medium transition-colors"
              >
                <PhoneCall className="w-4 h-4 text-(--champagne)" />
                <span>Call: {siteConfig.contact.phonePrimary}</span>
              </a>

              <SocialCircleLinks
                items={socialItems}
                label="Follow Us on Social Media"
                containerClassName="pt-3 flex items-center justify-center gap-3"
                linkClassName="w-10 h-10 shadow-lg"
                iconClassName="w-5 h-5"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
