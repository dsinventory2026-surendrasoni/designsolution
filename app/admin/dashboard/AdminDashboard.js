"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard, Home, Building2, Users, Share2,
  FileText, Settings, LogOut, Plus, Pencil, Trash2, Save,
  X, ChevronDown, ChevronUp, CheckCircle2, AlertCircle,
  RefreshCw, Eye, Building, MapPin, PhoneCall, Mail, MessageSquare,
  Image as ImageIcon, ArrowLeft, ArrowRight, Menu, Sparkles, Copy, ExternalLink, BookOpen,
  Upload, ZoomIn, ZoomOut, Tag, ShieldCheck, UserCheck, Award, Globe
} from "lucide-react";

// ─── Safe JSON Parsing Helper ──────────────────────────────────────────────
const safeJson = async (res) => {
  if (!res || !res.ok) return { success: false, message: `Server error (${res?.status || 500})` };
  const contentType = res.headers?.get("content-type") || "";
  if (!contentType.includes("application/json")) return { success: false, message: "Invalid response format" };
  try {
    return await res.json();
  } catch {
    return { success: false, message: "Failed to parse response JSON" };
  }
};

// ─── Reusable UI Atoms ─────────────────────────────────────────────────────

function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed top-5 right-5 z-9999 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-sm font-semibold transition-all duration-300 ${type === "success"
        ? "bg-emerald-600 text-white border border-emerald-500"
        : "bg-red-600 text-white border border-red-500"
      }`}>
      {type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
      <span>{msg}</span>
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X className="w-3.5 h-3.5" /></button>
    </div>
  );
}

function InputField({ label, value, onChange, type = "text", placeholder = "", required = false, rows }) {
  const cls = "w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-amber-400/40 focus:border-orange-400/60";
  const style = { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" };

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{label}</label>
      {rows ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={rows} required={required} className={cls} style={style} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} className={cls} style={style} />
      )}
    </div>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none transition-all focus:ring-2 focus:ring-amber-400/40"
        style={{ background: "rgba(30,40,60,0.9)", border: "1px solid rgba(255,255,255,0.1)" }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function SectionCard({ title, icon: Icon, children }) {
  return (
    <div className="rounded-2xl p-6 mb-6" style={{ background: "rgba(10,22,40,0.7)", border: "1px solid rgba(255,255,255,0.08)" }}>
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
          <Icon className="w-4 h-4 text-orange-400" />
        </div>
        <h3 className="text-base font-bold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function SaveBtn({ loading, onClick, label = "Save Changes" }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition-all"
      style={{ background: loading ? "rgba(255,121,0,0.5)" : "linear-gradient(135deg, #FF7900, #F16E00)", boxShadow: "0 4px 15px rgba(255,121,0,0.2)" }}
    >
      {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
      <span>{loading ? "Saving..." : label}</span>
    </button>
  );
}

function Badge({ text, color = "amber" }) {
  const colors = {
    amber: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    red: "bg-red-500/10 text-red-400 border-red-500/20",
  };
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${colors[color]}`}>
      {text}
    </span>
  );
}

// ─── SIDEBAR NAVIGATION ─────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "leads", label: "📋 Enquiries & Leads", icon: PhoneCall },
  { id: "blogs", label: "📰 Blogs & Articles", icon: BookOpen },
  { id: "hero", label: "Hero Section", icon: Home },
  { id: "valuable-properties", label: "📌 Valuable Properties", icon: Sparkles },
  { id: "inventories", label: "🏢 Inventories", icon: Building2 },
  { id: "properties", label: "Properties", icon: Building },
  { id: "about", label: "About Section", icon: Users },
  { id: "services", label: "Services", icon: Settings },
  { id: "social", label: "Social Media", icon: Share2 },
  { id: "footer", label: "Footer / Contact", icon: FileText },
];

// ─── HERO SECTION PANEL ─────────────────────────────────────────────────────

function HeroPanel({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/hero").then(safeJson).then((d) => {
      if (d.success) setData(d.data);
      setLoading(false);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/hero", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const d = await safeJson(res);
    setSaving(false);
    showToast(d.success ? "Hero section saved!" : d.message, d.success ? "success" : "error");
  };

  const updateTrustBadge = (idx, val) => {
    const badges = [...data.trustBadges];
    badges[idx] = { label: val };
    setData({ ...data, trustBadges: badges });
  };

  const addBadge = () => setData({ ...data, trustBadges: [...(data.trustBadges || []), { label: "" }] });
  const removeBadge = (idx) => setData({ ...data, trustBadges: data.trustBadges.filter((_, i) => i !== idx) });

  if (loading) return <div className="text-slate-400 text-sm">Loading...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Hero Section</h2>
          <p className="text-sm text-slate-400 mt-1">Edit the main banner content visible on your homepage</p>
        </div>
        <SaveBtn loading={saving} onClick={save} />
      </div>

      <SectionCard title="Main Content" icon={Home}>
        <div className="grid grid-cols-1 gap-4">
          <InputField label="Eyebrow Badge Text" value={data.eyebrowBadge || ""} onChange={(v) => setData({ ...data, eyebrowBadge: v })} placeholder="DS GROUP OF COMPANIES" />
          <InputField label="Main Headline" value={data.headline || ""} onChange={(v) => setData({ ...data, headline: v })} placeholder="Crafting Iconic Spaces & Timeless Luxury" rows={2} />
          <InputField label="Sub-Headline" value={data.subheadline || ""} onChange={(v) => setData({ ...data, subheadline: v })} rows={3} placeholder="Enter sub-headline text..." />
          <InputField label="Background Video URL" value={data.videoUrl || ""} onChange={(v) => setData({ ...data, videoUrl: v })} placeholder="/videos/hero-bg.mp4" />
        </div>
      </SectionCard>

      <SectionCard title="Call-to-Action Buttons" icon={ArrowRight}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Primary Button Text" value={data.primaryBtnText || ""} onChange={(v) => setData({ ...data, primaryBtnText: v })} />
          <InputField label="Primary Button Link" value={data.primaryBtnLink || ""} onChange={(v) => setData({ ...data, primaryBtnLink: v })} />
          <InputField label="Secondary Button Text" value={data.secondaryBtnText || ""} onChange={(v) => setData({ ...data, secondaryBtnText: v })} />
        </div>
      </SectionCard>

      <SectionCard title="Trust Badges (Bottom Bar)" icon={CheckCircle2}>
        <div className="space-y-3">
          {(data.trustBadges || []).map((badge, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <InputField label={`Badge ${idx + 1}`} value={badge.label} onChange={(v) => updateTrustBadge(idx, v)} placeholder="18+ Years Excellence" />
              <button onClick={() => removeBadge(idx)} className="mt-6 p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          <button onClick={addBadge} className="flex items-center gap-2 text-xs text-orange-400 hover:text-orange-300 font-semibold py-2">
            <Plus className="w-4 h-4" /> Add Badge
          </button>
        </div>
      </SectionCard>
    </div>
  );
}

// ─── PROPERTIES PANEL ───────────────────────────────────────────────────────

const PROPERTY_CATEGORIES = ["Residential", "Commercial", "New Launches"];
const PROPERTY_STATUSES = ["Available", "Under Construction", "Sold Out", "New Launch", "Ready to Move"];
const ICON_OPTIONS = ["Building2", "Palette", "Layers", "HardHat", "Home", "Briefcase", "MapPin", "Compass", "ShieldCheck"];

const EMPTY_PROPERTY = {
  id: "", title: "", category: "Residential", type: "Flat", location: "Sector 85, Gurugram",
  size: "", numericSize: 0, price: "", numericPrice: 0, status: "Available",
  featured: false, newLaunch: false, possessionDate: "", images: [""],
  shortDescription: "", description: "", amenities: [""], specifications: [{ label: "", value: "" }],
};

function PropertiesPanel({ showToast }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProp, setEditingProp] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/properties");
    const d = await safeJson(res);
    if (d.success) setProperties(d.data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProperties(); }, [fetchProperties]);

  const filtered = properties.filter((p) => {
    const matchCat = filterCat === "All" || p.category === filterCat;
    const matchSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.location?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleSave = async () => {
    setSaving(true);
    const isNew = isAdding;
    const method = isNew ? "POST" : "PUT";
    const url = isNew ? "/api/admin/properties" : `/api/admin/properties?id=${editingProp.id}`;

    // Clean up empty amenities/images/specs
    const payload = {
      ...editingProp,
      amenities: (editingProp.amenities || []).filter((a) => a.trim()),
      images: (editingProp.images || []).filter((img) => img.trim()),
      specifications: (editingProp.specifications || []).filter((s) => s.label.trim()),
    };

    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const d = await safeJson(res);
    setSaving(false);

    if (d.success) {
      showToast(isNew ? "Property added!" : "Property updated!", "success");
      setEditingProp(null);
      setIsAdding(false);
      fetchProperties();
    } else {
      showToast(d.message, "error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this property?")) return;
    const res = await fetch(`/api/admin/properties?id=${id}`, { method: "DELETE" });
    const d = await safeJson(res);
    showToast(d.success ? "Property deleted!" : d.message, d.success ? "success" : "error");
    if (d.success) fetchProperties();
  };

  const startEdit = (prop) => { setEditingProp({ ...prop, amenities: prop.amenities || [], images: prop.images || [""], specifications: prop.specifications || [] }); setIsAdding(false); };
  const startAdd = () => { setEditingProp({ ...EMPTY_PROPERTY, id: `ds-res-101` }); setIsAdding(true); };

  // ── Edit Form ──
  if (editingProp) {
    return (
      <div>
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => { setEditingProp(null); setIsAdding(false); }} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">{isAdding ? "Add New Property" : "Edit Property"}</h2>
            <p className="text-xs text-slate-400">{editingProp.title || "New Property"}</p>
          </div>
          <SaveBtn loading={saving} onClick={handleSave} label={isAdding ? "Create Property" : "Save Changes"} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Basic Info */}
          <SectionCard title="Basic Information" icon={Building2}>
            <div className="space-y-4">
              <InputField label="Property ID" value={editingProp.id} onChange={(v) => setEditingProp({ ...editingProp, id: v })} placeholder="ds-res-101" />
              <InputField label="Title" value={editingProp.title} onChange={(v) => setEditingProp({ ...editingProp, title: v })} placeholder="DS Crown - Luxury 3 BHK" />
              <SelectField label="Category" value={editingProp.category} onChange={(v) => setEditingProp({ ...editingProp, category: v })} options={PROPERTY_CATEGORIES.map((c) => ({ label: c, value: c }))} />
              <InputField label="Type (Flat / Plot / Commercial Space etc.)" value={editingProp.type} onChange={(v) => setEditingProp({ ...editingProp, type: v })} />
              <SelectField label="Status" value={editingProp.status} onChange={(v) => setEditingProp({ ...editingProp, status: v })} options={PROPERTY_STATUSES.map((s) => ({ label: s, value: s }))} />
              <InputField label="Location" value={editingProp.location} onChange={(v) => setEditingProp({ ...editingProp, location: v })} />
              <InputField label="Possession Date" value={editingProp.possessionDate} onChange={(v) => setEditingProp({ ...editingProp, possessionDate: v })} placeholder="Ready to Move / December 2026" />
            </div>
          </SectionCard>

          {/* Price & Size */}
          <SectionCard title="Price & Size" icon={MapPin}>
            <div className="space-y-4">
              <InputField label="Size (display text)" value={editingProp.size} onChange={(v) => setEditingProp({ ...editingProp, size: v })} placeholder="1200 sq. ft." />
              <InputField label="Size (numeric, sq ft)" type="number" value={editingProp.numericSize} onChange={(v) => setEditingProp({ ...editingProp, numericSize: parseInt(v) || 0 })} />
              <InputField label="Price (display)" value={editingProp.price} onChange={(v) => setEditingProp({ ...editingProp, price: v })} placeholder="₹1.25 Cr" />
              <InputField label="Price (numeric, in Lakhs)" type="number" value={editingProp.numericPrice} onChange={(v) => setEditingProp({ ...editingProp, numericPrice: parseInt(v) || 0 })} />
              <div className="flex gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={editingProp.featured} onChange={(e) => setEditingProp({ ...editingProp, featured: e.target.checked })} className="w-4 h-4 rounded accent-amber-400" />
                  <span className="text-sm text-slate-300 font-medium">Featured Listing</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={editingProp.newLaunch} onChange={(e) => setEditingProp({ ...editingProp, newLaunch: e.target.checked })} className="w-4 h-4 rounded accent-amber-400" />
                  <span className="text-sm text-slate-300 font-medium">New Launch</span>
                </label>
              </div>
            </div>
          </SectionCard>

          {/* Descriptions */}
          <SectionCard title="Descriptions" icon={FileText}>
            <div className="space-y-4">
              <InputField label="Short Description" value={editingProp.shortDescription} onChange={(v) => setEditingProp({ ...editingProp, shortDescription: v })} rows={2} />
              <InputField label="Full Description" value={editingProp.description} onChange={(v) => setEditingProp({ ...editingProp, description: v })} rows={4} />
            </div>
          </SectionCard>

          {/* Images */}
          <SectionCard title="Images (URLs)" icon={ImageIcon}>
            <div className="space-y-3">
              {(editingProp.images || [""]).map((img, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <InputField label={`Image ${idx + 1} URL`} value={img} onChange={(v) => { const imgs = [...editingProp.images]; imgs[idx] = v; setEditingProp({ ...editingProp, images: imgs }); }} placeholder="https://..." />
                  <button onClick={() => { const imgs = editingProp.images.filter((_, i) => i !== idx); setEditingProp({ ...editingProp, images: imgs.length ? imgs : [""] }); }} className="mt-6 p-2 rounded-lg bg-red-500/10 text-red-400 shrink-0"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
              <button onClick={() => setEditingProp({ ...editingProp, images: [...(editingProp.images || []), ""] })} className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-1">
                <Plus className="w-4 h-4" /> Add Image URL
              </button>
            </div>
          </SectionCard>

          {/* Amenities */}
          <SectionCard title="Amenities" icon={CheckCircle2}>
            <div className="space-y-2">
              {(editingProp.amenities || [""]).map((a, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input type="text" value={a} onChange={(e) => { const am = [...editingProp.amenities]; am[idx] = e.target.value; setEditingProp({ ...editingProp, amenities: am }); }}
                    placeholder="e.g. Swimming Pool" className="flex-1 px-4 py-2 rounded-xl text-sm text-white outline-none"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }} />
                  <button onClick={() => { const am = editingProp.amenities.filter((_, i) => i !== idx); setEditingProp({ ...editingProp, amenities: am.length ? am : [""] }); }} className="p-2 rounded-lg bg-red-500/10 text-red-400 shrink-0"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
              <button onClick={() => setEditingProp({ ...editingProp, amenities: [...(editingProp.amenities || []), ""] })} className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-1">
                <Plus className="w-4 h-4" /> Add Amenity
              </button>
            </div>
          </SectionCard>

          {/* Specifications */}
          <SectionCard title="Specifications" icon={Settings}>
            <div className="space-y-3">
              {(editingProp.specifications || []).map((spec, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2">
                  <input type="text" value={spec.label} onChange={(e) => { const sp = [...editingProp.specifications]; sp[idx] = { ...sp[idx], label: e.target.value }; setEditingProp({ ...editingProp, specifications: sp }); }}
                    placeholder="Label (e.g. Flooring)" className="px-3 py-2 rounded-xl text-sm text-white outline-none"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }} />
                  <div className="flex gap-2">
                    <input type="text" value={spec.value} onChange={(e) => { const sp = [...editingProp.specifications]; sp[idx] = { ...sp[idx], value: e.target.value }; setEditingProp({ ...editingProp, specifications: sp }); }}
                      placeholder="Value (e.g. Italian Marble)" className="flex-1 px-3 py-2 rounded-xl text-sm text-white outline-none"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }} />
                    <button onClick={() => { const sp = editingProp.specifications.filter((_, i) => i !== idx); setEditingProp({ ...editingProp, specifications: sp }); }} className="p-2 rounded-lg bg-red-500/10 text-red-400 shrink-0"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
              <button onClick={() => setEditingProp({ ...editingProp, specifications: [...(editingProp.specifications || []), { label: "", value: "" }] })} className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-1">
                <Plus className="w-4 h-4" /> Add Specification
              </button>
            </div>
          </SectionCard>
        </div>
      </div>
    );
  }

  // ── List View ──
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Properties</h2>
          <p className="text-sm text-slate-400 mt-1">Manage all your properties and listings here</p>
        </div>
        <div className="flex items-center gap-3">
          <InputField value={searchTerm} onChange={setSearchTerm} placeholder="Search by title or location..." />
          <SelectField value={filterCat} onChange={setFilterCat} options={[{ label: "All Categories", value: "All" }, ...PROPERTY_CATEGORIES.map((c) => ({ label: c, value: c }))]} />
          <SaveBtn onClick={startAdd} label="Add New Property" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="text-slate-400 text-sm">Loading properties...</div>
        ) : filtered.length === 0 ? (
          <div className="text-slate-400 text-sm">No properties found. Click "Add New Property" to get started.</div>
        ) : (
          filtered.map((prop) => (
            <div key={prop.id} className="p-4 rounded-xl bg-[#111827] border border-slate-800 flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <p className="text-xs text-slate-500 mb-1">Property ID: <span className="text-white font-semibold">{prop.id}</span></p>
                <h3 className="text-lg font-bold text-white truncate">{prop.title}</h3>
                <p className="text-sm text-slate-400 mt-1">{prop.location}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge text={prop.category} />
                  <Badge text={prop.status} color={prop.status === "Available" ? "green" : "red"} />
                  {prop.featured && <Badge text="Featured" color="blue" />}
                  {prop.newLaunch && <Badge text="New Launch" color="amber" />}
                </div>
              </div>
              <div className="shrink-0">
                <button onClick={() => startEdit(prop)} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-950 bg-orange-400 hover:bg-orange-300 transition-colors">
                  <Pencil className="w-4 h-4 mr-1" /> Edit Property
                </button>
                <button onClick={() => handleDelete(prop.id)} className="mt-2 px-4 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors">
                  <Trash2 className="w-4 h-4 mr-1" /> Delete Property
                </button>
                <button onClick={() => handleDuplicate(prop)} className="mt-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-green-500 hover:bg-green-400 transition-colors">
                  <Copy className="w-4 h-4 mr-1" /> Duplicate Property
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ─── IMAGE UPLOAD & CROPPER MODAL ──────────────────────────────────────────

function ImageCropperModal({ isOpen, onClose, onSave, title = "Select & Crop Image" }) {
  const [activeTab, setActiveTab] = useState("file"); // "file" | "url"
  const [urlInput, setUrlInput] = useState("");
  const [previewSrc, setPreviewSrc] = useState("");
  const [rawFile, setRawFile] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState("image.jpg");
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      setPreviewSrc("");
      setUrlInput("");
      setRawFile(null);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setUploading(false);
    }
  }, [isOpen]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setRawFile(file);
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewSrc(reader.result);
        setZoom(1);
        setPanX(0);
        setPanY(0);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLoadUrl = () => {
    if (urlInput.trim()) {
      setPreviewSrc(urlInput.trim());
      setFileName("url-image.jpg");
      setRawFile(null);
      setZoom(1);
      setPanX(0);
      setPanY(0);
    }
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext("2d");
    const size = 360;
    canvas.width = size;
    canvas.height = size;

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#0a1322";
    ctx.fillRect(0, 0, size, size);

    const iw = img.naturalWidth || img.width || 360;
    const ih = img.naturalHeight || img.height || 360;
    const baseScale = Math.max(size / iw, size / ih);
    const finalScale = baseScale * zoom;

    const dw = iw * finalScale;
    const dh = ih * finalScale;
    const dx = (size - dw) / 2 + panX;
    const dy = (size - dh) / 2 + panY;

    try {
      ctx.drawImage(img, dx, dy, dw, dh);
    } catch (e) {
      console.warn("Canvas draw error:", e);
    }
  }, [zoom, panX, panY]);

  useEffect(() => {
    if (previewSrc) {
      draw();
    }
  }, [previewSrc, zoom, panX, panY, draw]);

  // Direct upload of original file without cropping
  const handleDirectUploadRaw = async () => {
    if (!rawFile) {
      alert("Please choose an image from your computer first.");
      return;
    }
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", rawFile);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const d = await res.json();
      setUploading(false);

      if (d.success && d.url) {
        onSave(d.url);
        onClose();
      } else {
        alert(d.message || "Upload failed. Please check file size or permissions.");
      }
    } catch (err) {
      setUploading(false);
      alert("Error uploading image: " + err.message);
    }
  };

  const handleSave = async () => {
    if (activeTab === "url" && urlInput.trim() && !previewSrc) {
      onSave(urlInput.trim());
      onClose();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas || !previewSrc) {
      if (urlInput.trim()) {
        onSave(urlInput.trim());
        onClose();
      } else {
        alert("Please select an image file or enter a valid URL.");
      }
      return;
    }

    try {
      setUploading(true);

      if (canvas.toBlob) {
        canvas.toBlob(async (blob) => {
          if (!blob) {
            uploadBase64Fallback();
            return;
          }
          try {
            const formData = new FormData();
            formData.append("file", blob, fileName || "cropped-image.jpg");
            const res = await fetch("/api/admin/upload", {
              method: "POST",
              body: formData,
            });
            const d = await res.json();
            setUploading(false);

            if (d.success && d.url) {
              onSave(d.url);
              onClose();
            } else {
              alert(d.message || "Upload failed. Please check file size or permissions.");
            }
          } catch (e) {
            uploadBase64Fallback();
          }
        }, "image/jpeg", 0.9);
      } else {
        uploadBase64Fallback();
      }
    } catch (err) {
      setUploading(false);
      alert("Error uploading image: " + err.message);
    }
  };

  const uploadBase64Fallback = async () => {
    try {
      const canvas = canvasRef.current;
      const base64Data = canvas.toDataURL("image/jpeg", 0.88);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          base64Data,
          filename: fileName || "photo.jpg",
        }),
      });
      const d = await res.json();
      setUploading(false);

      if (d.success && d.url) {
        onSave(d.url);
        onClose();
      } else {
        alert(d.message || "Upload failed. Please check file size or permissions.");
      }
    } catch (err) {
      setUploading(false);
      alert("Error uploading image: " + err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-10000 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div
        className="w-full max-w-xl rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl relative max-h-[92vh] overflow-y-auto"
        style={{ background: "#091426", border: "1px solid rgba(255,121,0,0.3)" }}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
              <Upload className="w-4 h-4 text-orange-400" />
            </div>
            <h3 className="text-base font-bold text-white">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Source Select Tabs */}
        <div className="flex gap-2 p-1 rounded-xl bg-[#111827] border border-slate-800">
          <button
            onClick={() => setActiveTab("file")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === "file" ? "bg-orange-500 text-slate-950 font-black shadow-md" : "text-slate-400 hover:text-white"}`}
          >
            Select from Computer
          </button>
          <button
            onClick={() => setActiveTab("url")}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === "url" ? "bg-orange-500 text-slate-950 font-black shadow-md" : "text-slate-400 hover:text-white"}`}
          >
            Paste Direct Image URL
          </button>
        </div>

        {/* File Input vs URL Input */}
        {activeTab === "file" ? (
          <div className="space-y-3">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-orange-400/60 rounded-2xl p-4 cursor-pointer bg-[#111827]/60 transition-colors group">
              <Upload className="w-7 h-7 text-slate-500 group-hover:text-orange-400 mb-2 transition-colors" />
              <span className="text-xs font-bold text-white">Click to choose image from computer</span>
              <span className="text-[10px] text-slate-500 mt-1">PNG, JPG, WEBP supported</span>
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>

            {rawFile && (
              <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/25 flex items-center justify-between gap-3">
                <div className="text-xs text-orange-200 truncate">
                  Selected: <span className="font-bold text-white">{rawFile.name}</span>
                </div>
                <button
                  type="button"
                  onClick={handleDirectUploadRaw}
                  disabled={uploading}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors shrink-0 shadow-xs cursor-pointer"
                >
                  {uploading ? "Uploading..." : "⚡ Use Directly (No Crop)"}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl text-xs bg-[#111827] border border-slate-800 text-white outline-none focus:border-orange-400"
            />
            <button
              onClick={handleLoadUrl}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-400/20 text-orange-300 border border-orange-500/30 hover:bg-orange-500/30 cursor-pointer"
            >
              Load
            </button>
          </div>
        )}

        {/* Reference image for drawing (NOT display:none) */}
        {previewSrc && (
          <img
            ref={imgRef}
            src={previewSrc}
            alt="Source"
            crossOrigin={previewSrc.startsWith("http") ? "anonymous" : undefined}
            onLoad={draw}
            style={{ position: "fixed", top: "-9999px", left: "-9999px", opacity: 0, pointerEvents: "none" }}
          />
        )}

        {/* Interactive Crop / Zoom Preview */}
        {previewSrc && (
          <div className="space-y-4 pt-2">
            <div className="flex justify-center">
              <div className="relative rounded-2xl overflow-hidden border-2 border-orange-400/50 shadow-2xl bg-[#111827]">
                <canvas ref={canvasRef} width={360} height={360} className="w-64 h-64 sm:w-72 sm:h-72 object-cover block" />
                <div className="absolute inset-0 border border-white/10 pointer-events-none rounded-2xl" />
              </div>
            </div>

            {/* Zoom / Size Control (Chhota - Bada Slider) */}
            <div className="space-y-2 p-3 rounded-xl bg-[#111827] border border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5 text-orange-400" />
                  Zoom / Size (Chhota - Bada):
                </span>
                <span className="text-orange-400 font-mono">{zoom.toFixed(2)}x</span>
              </div>
              <div className="flex items-center gap-3">
                <ZoomOut className="w-4 h-4 text-slate-500 shrink-0" />
                <input
                  type="range"
                  min="0.6"
                  max="2.8"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="flex-1 accent-amber-400 cursor-pointer"
                />
                <ZoomIn className="w-4 h-4 text-orange-400 shrink-0" />
              </div>

              {/* Pan Position Controls */}
              <div className="grid grid-cols-2 gap-3 pt-2 text-[11px]">
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Move Left / Right</span>
                    <span className="text-slate-500 font-mono">{panX}px</span>
                  </div>
                  <input
                    type="range"
                    min="-140"
                    max="140"
                    step="5"
                    value={panX}
                    onChange={(e) => setPanX(parseInt(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Move Up / Down</span>
                    <span className="text-slate-400 font-mono">{panY}px</span>
                  </div>
                  <input
                    type="range"
                    min="-140"
                    max="140"
                    step="5"
                    value={panY}
                    onChange={(e) => setPanY(parseInt(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            disabled={uploading}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={uploading}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 transition-all shadow-lg cursor-pointer"
            style={{ background: uploading ? "#888" : "linear-gradient(135deg, #FF7900, #F16E00)" }}
          >
            {uploading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{uploading ? "Uploading Image..." : "Save Cropped Image"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── ABOUT PANEL (3 SECTIONS + DYNAMIC SEO KEYWORDS + IMAGE CROPPER) ───────

function AboutPanel({ showToast }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [aboutSubTab, setAboutSubTab] = useState("company"); // "company" | "owner" | "employees"

  // Modal states for image cropping
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropTarget, setCropTarget] = useState(null); // { type: 'owner' | 'employee', empIndex?: number }

  // New Keyword input in SEO manager
  const [newKeyword, setNewKeyword] = useState("");

  // Office Photo inputs
  const [newOfficeImageUrl, setNewOfficeImageUrl] = useState("");

  // Employee editing modal
  const [editingEmp, setEditingEmp] = useState(null);
  const [isAddingEmp, setIsAddingEmp] = useState(false);

  useEffect(() => {
    fetch("/api/admin/about")
      .then(safeJson)
      .then((d) => {
        if (d.success && d.data) {
          const loaded = d.data;
          // Ensure about object structure is fully initialized
          if (!loaded.about) loaded.about = {};
          if (!loaded.about.companyDetails) loaded.about.companyDetails = {};
          if (!loaded.about.companyDetails.seoKeywords) loaded.about.companyDetails.seoKeywords = [];
          if (!loaded.about.ownerDetails) loaded.about.ownerDetails = {};
          if (!loaded.about.ownerDetails.achievements) loaded.about.ownerDetails.achievements = [];
          if (!loaded.about.employees) loaded.about.employees = [];

          setData(loaded);
        }
        setLoading(false);
      });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          about: data.about,
          owner: data.about.ownerDetails,
          brand: data.brand,
        }),
      });
      const d = await safeJson(res);
      setSaving(false);
      showToast(d.success ? "About section, team & SEO keywords saved to MongoDB!" : d.message, d.success ? "success" : "error");
    } catch (err) {
      setSaving(false);
      showToast("Error saving to database: " + err.message, "error");
    }
  };

  // SEO Keywords helpers
  const addKeyword = () => {
    if (!newKeyword.trim()) return;
    const current = data.about.companyDetails.seoKeywords || [];
    if (!current.includes(newKeyword.trim())) {
      setData({
        ...data,
        about: {
          ...data.about,
          companyDetails: {
            ...data.about.companyDetails,
            seoKeywords: [...current, newKeyword.trim()],
          },
        },
      });
    }
    setNewKeyword("");
  };

  const removeKeyword = (idx) => {
    const current = [...(data.about.companyDetails.seoKeywords || [])];
    current.splice(idx, 1);
    setData({
      ...data,
      about: {
        ...data.about,
        companyDetails: {
          ...data.about.companyDetails,
          seoKeywords: current,
        },
      },
    });
  };

  const quickKeywords = [
    "Luxury flats Sector 85 Gurgaon",
    "Commercial property Dwarka Expressway",
    "Freehold plots Gurgaon",
    "Turnkey construction Gurgaon",
    "Best property consultant Gurugram",
    "Surendra Soni real estate developer",
  ];

  // Image Cropping Callback
  const handleCroppedImage = (url) => {
    if (!cropTarget) return;

    if (cropTarget.type === "owner") {
      setData({
        ...data,
        about: {
          ...data.about,
          ownerDetails: {
            ...data.about.ownerDetails,
            photo: url,
          },
        },
      });
      showToast("Owner photo updated & cropped!", "success");
    } else if (cropTarget.type === "editingEmp" && editingEmp) {
      setEditingEmp({
        ...editingEmp,
        photo: url,
      });
      showToast("Employee photo updated!", "success");
    } else if (cropTarget.type === "officePhoto") {
      const currentImages = data.about?.companyDetails?.images || [];
      setData({
        ...data,
        about: {
          ...data.about,
          companyDetails: {
            ...data.about.companyDetails,
            images: [...currentImages, url],
          },
        },
      });
      showToast("Office photo uploaded! Remember to Save Changes.", "success");
    }
    setCropTarget(null);
  };

  // Direct file upload from computer (instant upload without cropper modal)
  const [directUploading, setDirectUploading] = useState(null); // 'owner' | 'editingEmp' | null

  const handleDirectUpload = async (file, targetType) => {
    if (!file) return;
    try {
      setDirectUploading(targetType);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const d = await res.json();
      setDirectUploading(null);

      if (d.success && d.url) {
        if (targetType === "owner") {
          setData((prev) => ({
            ...prev,
            about: {
              ...prev.about,
              ownerDetails: {
                ...prev.about.ownerDetails,
                photo: d.url,
              },
            },
          }));
          showToast("Owner photo uploaded from computer! Remember to Save Changes.", "success");
        } else if (targetType === "editingEmp") {
          setEditingEmp((prev) => ({
            ...prev,
            photo: d.url,
          }));
          showToast("Employee photo uploaded from computer!", "success");
        }
      } else {
        alert(d.message || "Upload failed. Please check file size or permissions.");
      }
    } catch (err) {
      setDirectUploading(null);
      alert("Error uploading image: " + err.message);
    }
  };

  const addOfficeImageUrl = () => {
    if (!newOfficeImageUrl.trim()) return;
    const currentImages = data.about?.companyDetails?.images || [];
    setData({
      ...data,
      about: {
        ...data.about,
        companyDetails: {
          ...data.about.companyDetails,
          images: [...currentImages, newOfficeImageUrl.trim()],
        },
      },
    });
    setNewOfficeImageUrl("");
    showToast("Office photo added to gallery! Remember to Save Changes.", "success");
  };

  const removeOfficeImage = (idx) => {
    const currentImages = [...(data.about?.companyDetails?.images || [])];
    currentImages.splice(idx, 1);
    setData({
      ...data,
      about: {
        ...data.about,
        companyDetails: {
          ...data.about.companyDetails,
          images: currentImages,
        },
      },
    });
    showToast("Office photo removed! Remember to Save Changes.", "success");
  };

  // Employee CRUD
  const saveEmployee = () => {
    if (!editingEmp.name?.trim()) {
      alert("Please enter employee name");
      return;
    }

    const currentList = [...(data.about.employees || [])];
    if (isAddingEmp) {
      const newEmp = {
        ...editingEmp,
        id: editingEmp.id || `emp-${Date.now()}`,
      };
      currentList.push(newEmp);
    } else {
      const idx = currentList.findIndex((e) => e.id === editingEmp.id);
      if (idx >= 0) {
        currentList[idx] = editingEmp;
      }
    }

    setData({
      ...data,
      about: {
        ...data.about,
        employees: currentList,
      },
    });

    setEditingEmp(null);
    setIsAddingEmp(false);
    showToast(isAddingEmp ? "Employee added to list! Remember to Save Changes." : "Employee updated! Remember to Save Changes.", "success");
  };

  const deleteEmployee = (id) => {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    const currentList = (data.about.employees || []).filter((e) => e.id !== id);
    setData({
      ...data,
      about: {
        ...data.about,
        employees: currentList,
      },
    });
    showToast("Employee removed. Click Save Changes to update MongoDB.", "success");
  };

  if (loading || !data) return <div className="text-slate-400 text-sm py-12 text-center">Loading About Us config from MongoDB...</div>;

  const company = data.about?.companyDetails || {};
  const owner = data.about?.ownerDetails || {};
  const employees = data.about?.employees || [];

  return (
    <div>
      {/* Image Cropper Modal */}
      <ImageCropperModal
        isOpen={cropModalOpen}
        onClose={() => { setCropModalOpen(false); setCropTarget(null); }}
        onSave={handleCroppedImage}
        title={
          cropTarget?.type === "owner"
            ? "Crop & Adjust Owner Photo"
            : cropTarget?.type === "officePhoto"
            ? "Upload & Crop Office Photo"
            : "Crop & Adjust Employee Photo"
        }
      />

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <span>About Us Management</span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-orange-500/20 text-orange-300 border border-orange-500/30">
              MongoDB Live
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage Company Profile, Owner Profile, Team Directory & Dynamic SEO Keywords for /about
          </p>
        </div>
        <SaveBtn loading={saving} onClick={save} label="Save to MongoDB" />
      </div>

      {/* 3 Main Sub-Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 mb-6 overflow-x-auto">
        <button
          onClick={() => setAboutSubTab("company")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${aboutSubTab === "company" ? "bg-orange-500 text-slate-950 font-black shadow-lg" : "text-slate-400 hover:text-white"}`}
        >
          <Building2 className="w-4 h-4" />
          <span>1. 🏢 Company Details & SEO</span>
        </button>
        <button
          onClick={() => setAboutSubTab("owner")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${aboutSubTab === "owner" ? "bg-orange-500 text-slate-950 font-black shadow-lg" : "text-slate-400 hover:text-white"}`}
        >
          <UserCheck className="w-4 h-4" />
          <span>2. 👤 Owner / Founder Details</span>
        </button>
        <button
          onClick={() => setAboutSubTab("employees")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${aboutSubTab === "employees" ? "bg-orange-500 text-slate-950 font-black shadow-lg" : "text-slate-400 hover:text-white"}`}
        >
          <Users className="w-4 h-4" />
          <span>3. 👥 Employee Directory ({employees.length})</span>
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════════
          SUB-TAB 1: COMPANY DETAILS & DYNAMIC SEO KEYWORDS
      ════════════════════════════════════════════════════════════ */}
      {aboutSubTab === "company" && (
        <div className="space-y-6">

          {/* Dynamic SEO Keywords Manager (CRITICAL USER REQUEST) */}
          <SectionCard title="🔑 Dynamic SEO Keywords Manager (Direct Google Impact)" icon={Tag}>
            <div className="space-y-4">
              <p className="text-xs text-slate-300">
                Add target keywords here. They are directly embedded into the page&apos;s <strong>meta keywords</strong>, <strong>JSON-LD Organization Schema</strong>, and displayed as dynamic specialization tags on the About Us page to drive Google ranking.
              </p>

              {/* Input + Add */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Luxury 3 BHK Sector 85 Gurgaon, Best builder Gurugram..."
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addKeyword(); } }}
                  className="flex-1 px-4 py-2.5 rounded-xl text-xs bg-[#111827] border border-slate-800 text-white placeholder-slate-500 outline-none focus:border-orange-400"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-orange-400 hover:bg-amber-300 transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5 inline mr-1" /> Add Keyword
                </button>
              </div>

              {/* Active Keywords Tags */}
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Active SEO Keywords ({company.seoKeywords?.length || 0}):
                </div>
                <div className="flex flex-wrap gap-2 min-h-12 p-3 rounded-xl bg-[#111827]/80 border border-slate-800/80">
                  {(company.seoKeywords || []).map((kw, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-orange-500/15 text-orange-300 border border-orange-500/30"
                    >
                      <span>{kw}</span>
                      <button
                        type="button"
                        onClick={() => removeKeyword(idx)}
                        className="p-0.5 hover:text-red-400 transition-colors"
                        title="Remove keyword"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {(!company.seoKeywords || company.seoKeywords.length === 0) && (
                    <span className="text-xs text-slate-500 italic">No custom keywords added yet.</span>
                  )}
                </div>
              </div>

              {/* Quick suggestions */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Quick Suggestions (Click to Add):</span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {quickKeywords.map((qk) => (
                    <button
                      key={qk}
                      type="button"
                      onClick={() => {
                        if (!company.seoKeywords?.includes(qk)) {
                          setData({
                            ...data,
                            about: {
                              ...data.about,
                              companyDetails: {
                                ...data.about.companyDetails,
                                seoKeywords: [...data.seoKeywords || [], qk],
                              },
                            },
                          });
                        }
                      }}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/5 border border-white/10 text-slate-300 hover:text-orange-300 hover:border-orange-400/40 transition-colors"
                    >
                      + {qk}
                    </button>
                  ))}
                </div>
              </div>

              {/* SEO Meta Title & Description */}
              <div className="pt-4 border-t border-slate-800 grid grid-cols-1 gap-4">
                <InputField
                  label="SEO Meta Title"
                  value={company.metaTitle || ""}
                  onChange={(v) =>
                    setData({
                      ...data,
                      about: {
                        ...data.about,
                        companyDetails: { ...data.about.companyDetails, metaTitle: v },
                      },
                    })
                  }
                  placeholder="About DS Group of Companies | Real Estate Developer Sector 85 Gurgaon"
                />
                <InputField
                  label="SEO Meta Description"
                  rows={2}
                  value={company.metaDescription || ""}
                  onChange={(v) =>
                    setData({
                      ...data,
                      about: {
                        ...data.about,
                        companyDetails: { ...data.about.companyDetails, metaDescription: v },
                      },
                    })
                  }
                  placeholder="Discover DS Group of Companies — Premier real estate developer in Sector 85 Gurugram..."
                />
              </div>
            </div>
          </SectionCard>

          {/* Company Hero Headline & Subtitle */}
          <SectionCard title="Company Page Hero & Main Headline" icon={Sparkles}>
            <div className="space-y-4">
              <InputField
                label="Main Hero Headline (H2)"
                value={company.heroHeading || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, heroHeading: v },
                    },
                  })
                }
                placeholder="Building Trust. Creating Landmarks. Delivering Value Since 2008."
              />
              <InputField
                label="Hero Subtitle / Description"
                rows={2}
                value={company.heroSubheading || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, heroSubheading: v },
                    },
                  })
                }
                placeholder="Discover the story, mission, credentials, and milestones of DS Group of Companies..."
              />
            </div>
          </SectionCard>

          {/* Key Animated Statistics Panel */}
          <SectionCard title="Key Statistics (4 Stat Cards on /about/company)" icon={Award}>
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                These 4 statistics cards are dynamically displayed in the &quot;At a Glance&quot; animated counter section.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((idx) => {
                  const currentStats = company.stats || [
                    { label: "Projects Delivered", value: "25+" },
                    { label: "Happy Families", value: "500+" },
                    { label: "Years Experience", value: "15+" },
                    { label: "Regulatory Compliance", value: "100%" },
                  ];
                  const st = currentStats[idx] || { label: "", value: "" };
                  return (
                    <div key={idx} className="p-3.5 rounded-xl bg-[#111827] border border-slate-800/60 space-y-2">
                      <span className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">Stat #{idx + 1}</span>
                      <InputField
                        label="Number / Value"
                        value={st.value}
                        onChange={(v) => {
                          const updated = [...currentStats];
                          updated[idx] = { ...updated[idx], value: v };
                          setData({ ...data, about: { ...data.about, companyDetails: { ...company, stats: updated } } });
                        }}
                        placeholder="e.g. 25+ or 100%"
                      />
                      <InputField
                        label="Label / Title"
                        value={st.label}
                        onChange={(v) => {
                          const updated = [...currentStats];
                          updated[idx] = { ...updated[idx], label: v };
                          setData({ ...data, about: { ...data.about, companyDetails: { ...company, stats: updated } } });
                        }}
                        placeholder="Projects Delivered"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </SectionCard>

          {/* Growth Timeline Manager */}
          <SectionCard title="Company Growth Timeline & Milestones" icon={Building2}>
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Manage the company journey milestones displayed in the interactive timeline section.
              </p>
              {(company.timeline || []).map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#111827] border border-slate-800 flex items-start gap-4">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <InputField
                      label="Year"
                      value={item.year || ""}
                      onChange={(v) => {
                        const updated = [...(company.timeline || [])];
                        updated[idx] = { ...updated[idx], year: v };
                        setData({ ...data, about: { ...data.about, companyDetails: { ...company, timeline: updated } } });
                      }}
                      placeholder="e.g. 2008"
                    />
                    <InputField
                      label="Event / Milestone Title"
                      value={item.event || ""}
                      onChange={(v) => {
                        const updated = [...(company.timeline || [])];
                        updated[idx] = { ...updated[idx], event: v };
                        setData({ ...data, about: { ...data.about, companyDetails: { ...company, timeline: updated } } });
                      }}
                      placeholder="Company Founded"
                    />
                    <InputField
                      label="Description"
                      value={item.desc || ""}
                      onChange={(v) => {
                        const updated = [...(company.timeline || [])];
                        updated[idx] = { ...updated[idx], desc: v };
                        setData({ ...data, about: { ...data.about, companyDetails: { ...company, timeline: updated } } });
                      }}
                      placeholder="Short milestone narrative..."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = (company.timeline || []).filter((_, i) => i !== idx);
                      setData({ ...data, about: { ...data.about, companyDetails: { ...company, timeline: updated } } });
                    }}
                    className="mt-6 p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    title="Remove Milestone"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const updated = [...(company.timeline || []), { year: "2026", event: "New Expansion", desc: "Description of new milestone." }];
                  setData({ ...data, about: { ...data.about, companyDetails: { ...company, timeline: updated } } });
                }}
                className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-2"
              >
                <Plus className="w-4 h-4" /> Add Timeline Milestone
              </button>
            </div>
          </SectionCard>

          {/* Why Choose Us / Highlights */}
          <SectionCard title="Why Choose Us / Highlights (6 Cards)" icon={ShieldCheck}>
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Key value propositions displayed in the &quot;Why Choose DS Group&quot; grid.
              </p>
              {(company.highlights || []).map((h, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#111827] border border-slate-800 flex items-start gap-4">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField
                      label="Title"
                      value={h.title || ""}
                      onChange={(v) => {
                        const updated = [...(company.highlights || [])];
                        updated[idx] = { ...updated[idx], title: v };
                        setData({ ...data, about: { ...data.about, companyDetails: { ...company, highlights: updated } } });
                      }}
                      placeholder="e.g. Transparent Transactions"
                    />
                    <InputField
                      label="Description"
                      value={h.description || ""}
                      onChange={(v) => {
                        const updated = [...(company.highlights || [])];
                        updated[idx] = { ...updated[idx], description: v };
                        setData({ ...data, about: { ...data.about, companyDetails: { ...company, highlights: updated } } });
                      }}
                      placeholder="Description of the value proposition..."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = (company.highlights || []).filter((_, i) => i !== idx);
                      setData({ ...data, about: { ...data.about, companyDetails: { ...company, highlights: updated } } });
                    }}
                    className="mt-6 p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    title="Remove Highlight"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const updated = [...(company.highlights || []), { title: "New Highlight", description: "Highlight description..." }];
                  setData({ ...data, about: { ...data.about, companyDetails: { ...company, highlights: updated } } });
                }}
                className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-2"
              >
                <Plus className="w-4 h-4" /> Add Highlight Card
              </button>
            </div>
          </SectionCard>

          {/* Core Values Manager */}
          <SectionCard title="Core Corporate Values" icon={Tag}>
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Core corporate values displayed in the &quot;Mission • Vision • Values&quot; section.
              </p>
              {(company.coreValues || []).map((val, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-[#111827] border border-slate-800 flex items-start gap-4">
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField
                      label="Value Title"
                      value={val.title || ""}
                      onChange={(v) => {
                        const updated = [...(company.coreValues || [])];
                        updated[idx] = { ...updated[idx], title: v };
                        setData({ ...data, about: { ...data.about, companyDetails: { ...company, coreValues: updated } } });
                      }}
                      placeholder="e.g. Integrity"
                    />
                    <InputField
                      label="Value Description"
                      value={val.description || ""}
                      onChange={(v) => {
                        const updated = [...(company.coreValues || [])];
                        updated[idx] = { ...updated[idx], description: v };
                        setData({ ...data, about: { ...data.about, companyDetails: { ...company, coreValues: updated } } });
                      }}
                      placeholder="Uncompromised honesty and ethics..."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = (company.coreValues || []).filter((_, i) => i !== idx);
                      setData({ ...data, about: { ...data.about, companyDetails: { ...company, coreValues: updated } } });
                    }}
                    className="mt-6 p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    title="Remove Value"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const updated = [...(company.coreValues || []), { title: "New Value", description: "Value description..." }];
                  setData({ ...data, about: { ...data.about, companyDetails: { ...company, coreValues: updated } } });
                }}
                className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-2"
              >
                <Plus className="w-4 h-4" /> Add Core Value
              </button>
            </div>
          </SectionCard>

          {/* Company Heritage & Story */}
          <SectionCard title="Company Story & Heritage" icon={Building2}>
            <div className="space-y-4">
              <InputField
                label="Full Company Story / Description"
                rows={5}
                value={company.story || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, story: v },
                    },
                  })
                }
                placeholder="Write detailed company overview and history..."
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Mission Statement"
                  rows={3}
                  value={company.mission || ""}
                  onChange={(v) =>
                    setData({
                      ...data,
                      about: {
                        ...data.about,
                        companyDetails: { ...data.about.companyDetails, mission: v },
                      },
                    })
                  }
                  placeholder="Enter company mission..."
                />
                <InputField
                  label="Vision Statement"
                  rows={3}
                  value={company.vision || ""}
                  onChange={(v) =>
                    setData({
                      ...data,
                      about: {
                        ...data.about,
                        companyDetails: { ...data.about.companyDetails, vision: v },
                      },
                    })
                  }
                  placeholder="Enter company vision..."
                />
              </div>
            </div>
          </SectionCard>

          {/* Legal Credentials & Registration */}
          <SectionCard title="Statutory Credentials & Corporate Registration" icon={ShieldCheck}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <InputField
                label="Corporate CIN"
                value={company.cinNumber || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, cinNumber: v },
                    },
                  })
                }
                placeholder="U70109HR2014PTC053210"
              />
              <InputField
                label="HRERA Registration No"
                value={company.reraRegistration || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, reraRegistration: v },
                    },
                  })
                }
                placeholder="HRERA-PKL-GGM-1234-2024"
              />
              <InputField
                label="Headquarters Address"
                value={company.headquarters || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, headquarters: v },
                    },
                  })
                }
                placeholder="Sector 85, Gurugram, Haryana"
              />
              <InputField
                label="Established Year"
                type="number"
                value={company.establishedYear || 2008}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, establishedYear: parseInt(v) || 2008 },
                    },
                  })
                }
              />
            </div>
          </SectionCard>

          {/* Corporate Headquarters & Office Contact Details */}
          <SectionCard title="Corporate Headquarters & Office Contact Details" icon={MapPin}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <InputField
                label="Headquarters Office Address"
                value={company.headquarters || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, headquarters: v },
                    },
                  })
                }
                placeholder="Sector 85, Gurugram, Haryana 122004"
              />
              <InputField
                label="Working Hours"
                value={company.workingHours || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, workingHours: v },
                    },
                  })
                }
                placeholder="Mon - Sat: 9:00 AM - 7:30 PM"
              />
              <InputField
                label="Direct Office Call"
                value={company.phone || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, phone: v },
                    },
                  })
                }
                placeholder="+91 77430 00070"
              />
              <InputField
                label="Official Office Email"
                value={company.email || ""}
                onChange={(v) =>
                  setData({
                    ...data,
                    about: {
                      ...data.about,
                      companyDetails: { ...data.about.companyDetails, email: v },
                    },
                  })
                }
                placeholder="info@dsgroupofcompanies.com"
              />
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  );
}

// ─── VALUABLE PROPERTIES PANEL ──────────────────────────────────────────────

const EMPTY_VALUABLE_PROPERTY = {
  projectName: "",
  slug: "",
  thumbnail: "",
  heroBanner: "",
  gallery: [""],
  propertyType: "Apartment",
  location: "Gurugram, Haryana",
  price: "",
  offerPrice: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  parking: "",
  status: "Available",
  shortDescription: "",
  fullDescription: "",
  amenities: [""],
  features: [""],
  specifications: [{ label: "", value: "" }],
  googleMap: "",
  builderName: "",
  reraNumber: "",
  possessionDate: "",
  contactNumber: "",
  whatsappNumber: "",
  featured: false,
  popupEnabled: true,
  priority: 1,
  publishStatus: "Published",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
};

function ValuablePropertiesPanel({ showToast }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProp, setEditingProp] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPublish, setFilterPublish] = useState("All");

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/valuable-properties");
    const d = await res.json();
    if (d.success) setProperties(d.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const filtered = properties.filter((p) => {
    const matchPublish = filterPublish === "All" || p.publishStatus === filterPublish;
    const matchSearch =
      p.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.builderName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchPublish && matchSearch;
  });

  const handleSave = async () => {
    setSaving(true);
    const isNew = isAdding;
    const method = isNew ? "POST" : "PUT";
    const url = isNew ? "/api/admin/valuable-properties" : `/api/admin/valuable-properties?id=${editingProp._id}`;

    const payload = {
      ...editingProp,
      gallery: (editingProp.gallery || []).filter((img) => img.trim()),
      amenities: (editingProp.amenities || []).filter((a) => a.trim()),
      features: (editingProp.features || []).filter((f) => f.trim()),
      specifications: (editingProp.specifications || []).filter((s) => s.label.trim()),
    };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const d = await res.json();
    setSaving(false);

    if (d.success) {
      showToast(isNew ? "Valuable Property created!" : "Valuable Property updated!", "success");
      setEditingProp(null);
      setIsAdding(false);
      fetchProperties();
    } else {
      showToast(d.message, "error");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this Valuable Property?")) return;
    const res = await fetch(`/api/admin/valuable-properties?id=${id}`, { method: "DELETE" });
    const d = await safeJson(res);
    showToast(d.success ? "Valuable Property deleted!" : d.message, d.success ? "success" : "error");
    if (d.success) fetchProperties();
  };

  const handleDuplicate = (prop) => {
    const duplicated = {
      ...prop,
      _id: undefined,
      projectName: `${prop.projectName} (Copy)`,
      slug: `${prop.slug}-copy-${Date.now().toString().slice(-4)}`,
      publishStatus: "Unpublished",
    };
    setEditingProp(duplicated);
    setIsAdding(true);
    showToast("Duplicated as draft. Make edits and save.", "success");
  };

  const startEdit = (prop) => {
    setEditingProp({
      ...prop,
      gallery: prop.gallery?.length ? prop.gallery : [""],
      amenities: prop.amenities?.length ? prop.amenities : [""],
      features: prop.features?.length ? prop.features : [""],
      specifications: prop.specifications?.length ? prop.specifications : [{ label: "", value: "" }],
    });
    setIsAdding(false);
  };

  const startAdd = () => {
    setEditingProp({ ...EMPTY_VALUABLE_PROPERTY });
    setIsAdding(true);
  };

  // ── Edit Form ──
  if (editingProp) {
    return (
      <div>
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => { setEditingProp(null); setIsAdding(false); }} className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">{isAdding ? "Create Valuable Property" : "Edit Valuable Property"}</h2>
            <p className="text-xs text-slate-400">{editingProp.projectName || "New Project"}</p>
          </div>
          {editingProp.slug && !isAdding && (
            <a href={`/valuable-properties/${editingProp.slug}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-orange-400 bg-orange-400/10 border border-orange-400/20 hover:bg-orange-400/20 transition-all">
              <ExternalLink className="w-3.5 h-3.5" /> Preview Page
            </a>
          )}
          <SaveBtn loading={saving} onClick={handleSave} label={isAdding ? "Create Property" : "Save Changes"} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Main Overview */}
          <SectionCard title="Basic Details" icon={Building2}>
            <div className="space-y-4">
              <InputField label="Project Name *" value={editingProp.projectName} onChange={(v) => setEditingProp({ ...editingProp, projectName: v, slug: editingProp.slug || v.toLowerCase().replace(/[^a-z0-9]+/g, "-") })} placeholder="e.g. DS Imperial Residences" required />
              <InputField label="Slug (URL identifier)" value={editingProp.slug} onChange={(v) => setEditingProp({ ...editingProp, slug: v })} placeholder="ds-imperial-residences" />
              <InputField label="Builder / Developer Name" value={editingProp.builderName} onChange={(v) => setEditingProp({ ...editingProp, builderName: v })} placeholder="DS Realty Group" />
              <InputField label="Property Type" value={editingProp.propertyType} onChange={(v) => setEditingProp({ ...editingProp, propertyType: v })} placeholder="Luxury Penthouse / Villa / Apartment" />
              <InputField label="Location" value={editingProp.location} onChange={(v) => setEditingProp({ ...editingProp, location: v })} placeholder="Golf Course Road, Gurugram" />
              <SelectField label="Availability Status" value={editingProp.status} onChange={(v) => setEditingProp({ ...editingProp, status: v })} options={PROPERTY_STATUSES.map((s) => ({ label: s, value: s }))} />
              <InputField label="Possession Date" value={editingProp.possessionDate} onChange={(v) => setEditingProp({ ...editingProp, possessionDate: v })} placeholder="Ready to Move / December 2026" />
              <InputField label="RERA Number" value={editingProp.reraNumber} onChange={(v) => setEditingProp({ ...editingProp, reraNumber: v })} placeholder="RC/REP/HARERA/GGM/..." />
            </div>
          </SectionCard>

          {/* Pricing & Controls */}
          <SectionCard title="Pricing & Hero Popup Controls" icon={Sparkles}>
            <div className="space-y-4">
              <InputField label="Starting Price (Display Text)" value={editingProp.price} onChange={(v) => setEditingProp({ ...editingProp, price: v })} placeholder="₹3.5 Cr Onwards" />
              <InputField label="Offer / Special Price (Optional)" value={editingProp.offerPrice} onChange={(v) => setEditingProp({ ...editingProp, offerPrice: v })} placeholder="₹3.2 Cr (Festive Discount)" />
              <InputField label="Super / Carpet Area" value={editingProp.area} onChange={(v) => setEditingProp({ ...editingProp, area: v })} placeholder="2,800 - 4,500 Sq. Ft." />
              <div className="grid grid-cols-3 gap-3">
                <InputField label="Bedrooms" value={editingProp.bedrooms} onChange={(v) => setEditingProp({ ...editingProp, bedrooms: v })} placeholder="3, 4 BHK" />
                <InputField label="Bathrooms" value={editingProp.bathrooms} onChange={(v) => setEditingProp({ ...editingProp, bathrooms: v })} placeholder="4" />
                <InputField label="Parking" value={editingProp.parking} onChange={(v) => setEditingProp({ ...editingProp, parking: v })} placeholder="2 Reserved" />
              </div>
              <InputField label="Priority Order (Higher appears first in Popup)" type="number" value={editingProp.priority} onChange={(v) => setEditingProp({ ...editingProp, priority: parseInt(v) || 0 })} />
              <SelectField label="Publish Status" value={editingProp.publishStatus} onChange={(v) => setEditingProp({ ...editingProp, publishStatus: v })} options={[{ label: "Published (Visible)", value: "Published" }, { label: "Unpublished (Draft)", value: "Unpublished" }]} />
              
              <div className="flex gap-6 pt-3 border-t border-slate-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={editingProp.popupEnabled} onChange={(e) => setEditingProp({ ...editingProp, popupEnabled: e.target.checked })} className="w-4 h-4 rounded accent-amber-400" />
                  <span className="text-sm text-slate-200 font-medium">Enable Hero Floating Popup</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={editingProp.featured} onChange={(e) => setEditingProp({ ...editingProp, featured: e.target.checked })} className="w-4 h-4 rounded accent-amber-400" />
                  <span className="text-sm text-slate-200 font-medium">New Launch</span>
                </label>
              </div>
            </div>
          </SectionCard>

          {/* Descriptions & Contacts */}
          <SectionCard title="Descriptions & Contact Numbers" icon={PhoneCall}>
            <div className="space-y-4">
              <InputField label="Short Tagline / Summary (Shown in Popup)" value={editingProp.shortDescription} onChange={(v) => setEditingProp({ ...editingProp, shortDescription: v })} rows={2} placeholder="Ultra-luxury 4 BHK residences with private splash pools on Golf Course Road" />
              <InputField label="Full Detailed Property Description" value={editingProp.fullDescription} onChange={(v) => setEditingProp({ ...editingProp, fullDescription: v })} rows={5} placeholder="Detailed property overview..." />
              <div className="grid grid-cols-2 gap-3">
                <InputField label="Direct Contact Phone" value={editingProp.contactNumber} onChange={(v) => setEditingProp({ ...editingProp, contactNumber: v })} placeholder="+91 98765 43210" />
                <InputField label="WhatsApp Number (Digits only)" value={editingProp.whatsappNumber} onChange={(v) => setEditingProp({ ...editingProp, whatsappNumber: v })} placeholder="919876543210" />
              </div>
              <InputField label="Google Map Embed URL" value={editingProp.googleMap} onChange={(v) => setEditingProp({ ...editingProp, googleMap: v })} placeholder="https://www.google.com/maps/embed?pb=..." />
            </div>
          </SectionCard>

          {/* Media Images */}
          <SectionCard title="Images & Banners" icon={ImageIcon}>
            <div className="space-y-4">
              <InputField label="Thumbnail Image URL (Used in Popup & Cards)" value={editingProp.thumbnail} onChange={(v) => setEditingProp({ ...editingProp, thumbnail: v })} placeholder="https://images.unsplash.com/..." />
              <InputField label="Hero Banner Image URL (Used in Details Page Header)" value={editingProp.heroBanner} onChange={(v) => setEditingProp({ ...editingProp, heroBanner: v })} placeholder="https://images.unsplash.com/..." />
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Gallery Image URLs</label>
                <div className="space-y-2">
                  {(editingProp.gallery || [""]).map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input type="text" value={img} onChange={(v) => { const imgs = [...editingProp.gallery]; imgs[idx] = v; setEditingProp({ ...editingProp, gallery: imgs }); }} placeholder="https://..." className="flex-1 px-4 py-2 rounded-xl text-sm text-white outline-none"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }} />
                      <button onClick={() => { const imgs = editingProp.gallery.filter((_, i) => i !== idx); setEditingProp({ ...editingProp, gallery: imgs.length ? imgs : [""] }); }} className="p-2 rounded-lg bg-red-500/10 text-red-400 shrink-0"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button onClick={() => setEditingProp({ ...editingProp, gallery: [...(editingProp.gallery || []), ""] })} className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-1">
                    <Plus className="w-4 h-4" /> Add Gallery Image
                  </button>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Amenities & Features */}
          <SectionCard title="Amenities & Features" icon={CheckCircle2}>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Amenities</label>
                <div className="space-y-2">
                  {(editingProp.amenities || []).map((a, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input type="text" value={a} onChange={(e) => { const am = [...editingProp.amenities]; am[idx] = e.target.value; setEditingProp({ ...editingProp, amenities: am }); }}
                        placeholder="e.g. Temperature Controlled Pool" className="flex-1 px-4 py-2 rounded-xl text-sm text-white outline-none"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }} />
                      <button onClick={() => { const am = editingProp.amenities.filter((_, i) => i !== idx); setEditingProp({ ...editingProp, amenities: am.length ? am : [""] }); }} className="p-2 rounded-lg bg-red-500/10 text-red-400 shrink-0"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button onClick={() => setEditingProp({ ...editingProp, amenities: [...(editingProp.amenities || []), ""] })} className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-1">
                    <Plus className="w-4 h-4" /> Add Amenity
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Highlights / Features</label>
                <div className="space-y-2">
                  {(editingProp.features || []).map((f, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input type="text" value={f} onChange={(e) => { const ft = [...editingProp.features]; ft[idx] = e.target.value; setEditingProp({ ...editingProp, features: ft }); }}
                        placeholder="e.g. 11ft Floor to Ceiling Height" className="flex-1 px-4 py-2 rounded-xl text-sm text-white outline-none"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }} />
                      <button onClick={() => { const ft = editingProp.features.filter((_, i) => i !== idx); setEditingProp({ ...editingProp, features: ft.length ? ft : [""] }); }} className="p-2 rounded-lg bg-red-500/10 text-red-400 shrink-0"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <button onClick={() => setEditingProp({ ...editingProp, features: [...(editingProp.features || []), ""] })} className="flex items-center gap-2 text-xs text-orange-400 font-semibold py-1">
                    <Plus className="w-4 h-4" /> Add Highlight Feature
                  </button>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* SEO Metadata */}
          <SectionCard title="SEO Metadata" icon={FileText}>
            <div className="space-y-4">
              <InputField label="SEO Meta Title" value={editingProp.seoTitle} onChange={(v) => setEditingProp({ ...editingProp, seoTitle: v })} placeholder="DS Imperial Residences - Luxury 4 BHK Apartments Gurugram" />
              <InputField label="SEO Meta Description" value={editingProp.seoDescription} onChange={(v) => setEditingProp({ ...editingProp, seoDescription: v })} rows={3} placeholder="Explore ultra luxury 4 BHK apartments..." />
              <InputField label="SEO Keywords" value={editingProp.seoKeywords} onChange={(v) => setEditingProp({ ...editingProp, seoKeywords: v })} placeholder="luxury property gurugram, 4 BHK flat golf course road" />
            </div>
          </SectionCard>
        </div>
      </div>
    );
  }

  return <div />;
}

// ─── MAIN ADMIN DASHBOARD ────────────────────────────────────────────────────

export default function AdminDashboard({ adminEmail }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const showToast = useCallback((msg, type = "success") => {
    setToast({ msg, type, key: Date.now() });
  }, []);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "overview": return <OverviewPanel showToast={showToast} adminEmail={adminEmail} />;
      case "leads": return <LeadsPanel showToast={showToast} />;
      case "blogs": return <BlogsPanel showToast={showToast} />;
      case "hero": return <HeroPanel showToast={showToast} />;
      case "valuable-properties": return <ValuablePropertiesPanel showToast={showToast} />;
      case "inventories": return <InventoriesPanel showToast={showToast} />;
      case "properties": return <PropertiesPanel showToast={showToast} />;
      case "about": return <AboutPanel showToast={showToast} />;
      case "services": return <ServicesPanel showToast={showToast} />;
      case "social": return <SocialPanel showToast={showToast} />;
      case "footer": return <FooterPanel showToast={showToast} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#111827", fontFamily: "var(--font-inter), system-ui, sans-serif" }}>
      {/* Toast */}
      {toast && <Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Sidebar */}
      <aside
        className={`shrink-0 flex flex-col transition-all duration-300 ${sidebarOpen ? "w-64" : "w-16"}`}
        style={{ background: "rgba(5,12,25,0.98)", borderRight: "1px solid rgba(255,255,255,0.06)", minHeight: "100vh" }}
      >
        {/* Logo */}
        <div className="p-5 border-b border-slate-900 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: "linear-gradient(135deg, #1e40af, #FF7900)" }}>
            <Building2 className="w-5 h-5 text-white" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-xs font-extrabold text-white tracking-tight leading-tight">DS GROUP</p>
              <p className="text-[9px] font-semibold text-orange-400 uppercase tracking-wider">Admin Panel</p>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="ml-auto text-slate-600 hover:text-slate-400 transition-colors shrink-0">
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 ${activeTab === id ? "text-white" : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
                }`}
              style={activeTab === id ? { background: "linear-gradient(135deg, #FF7900, #F16E00)", border: "1px solid rgba(255,121,0,0.2)" } : {}}
              title={!sidebarOpen ? label : undefined}
            >
              <Icon className={`w-4 h-4 shrink-0 ${activeTab === id ? "text-orange-400" : ""}`} />
              {sidebarOpen && <span className="text-xs font-semibold truncate">{label}</span>}
              {sidebarOpen && activeTab === id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-400" />}
            </button>
          ))}
        </nav>

        {/* Bottom: Logout */}
        <div className="p-3 border-t border-slate-900">
          {sidebarOpen && (
            <div className="px-3 py-2 mb-2 rounded-lg" style={{ background: "rgba(255,255,255,0.02)" }}>
              <p className="text-[10px] text-slate-500 truncate">{adminEmail}</p>
            </div>
          )}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
            title="Logout">
            <LogOut className="w-4 h-4 shrink-0" />
            {sidebarOpen && <span className="text-xs font-semibold">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
