"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import ContactModal from "@/components/ContactModal";
import FloatingSocial from "@/components/FloatingSocial";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import PropertyDetailsModal from "@/components/PropertyDetailsModal";

export default function PropertyCategoryClient({ category, properties }) {
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111827]">
      <Navbar />

      <main className="grow bg-[linear-gradient(180deg,#FFFBF8_0%,#FFF4ED_50%,#FFFBF8_100%)] pt-32 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/#portfolio"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-[#FF7900]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore Properties
          </Link>

          <header className="mt-8 mb-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-[#FF7900]">
              <Building2 className="h-3.5 w-3.5" />
              {category} Projects
            </div>
            <h1
              className="mt-4 text-3xl font-extrabold tracking-tight text-[#111827] sm:text-5xl"
              style={{ fontFamily: "var(--font-outfit)" }}
            >
              Explore {category} Properties
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Browse our available {category.toLowerCase()} projects across Gurugram.
            </p>
          </header>

          {properties.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onViewDetails={setSelectedProperty}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <Building2 className="mx-auto mb-4 h-10 w-10 text-orange-300" />
              <h2 className="text-xl font-bold text-slate-800">No projects available yet</h2>
              <p className="mt-2 text-sm text-slate-500">
                Please check back soon for {category.toLowerCase()} property listings.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <FloatingSocial siteConfig={siteConfig} />

      {selectedProperty && (
        <PropertyDetailsModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onOpenContactModal={() => setIsContactModalOpen(true)}
        />
      )}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        siteConfig={siteConfig}
      />
    </div>
  );
}
