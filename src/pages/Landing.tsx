import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search, MapPin, Star, Shield, Zap, Heart, ArrowRight,
  Users, TrendingUp, ChevronLeft, ChevronRight, Quote,
  Wifi, Utensils, Car, Dumbbell, Wind, Lock, Droplets, Tv,
  CheckCircle2, Building2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { propertiesAPI, MOCK_PROPERTIES } from "@/lib/api";
import { toast } from "sonner";

// ---- Footer ----
const Footer = () => (
  <footer className="bg-neutral-900 text-neutral-300 pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-lg">PG Connect</span>
          </div>
          <p className="text-sm text-neutral-400 leading-relaxed max-w-xs">
            India's most trusted platform for finding verified PG accommodations for students and working professionals.
          </p>
          <div className="flex gap-3 mt-4">
            {["4.8★ App Store", "4.7★ Play Store"].map(t => (
              <span key={t} className="text-xs bg-white/10 px-3 py-1.5 rounded-full font-medium">{t}</span>
            ))}
          </div>
        </div>
        {[
          {
            title: "For Tenants",
            links: [
              { label: "Search PGs", href: "/properties" },
              { label: "How It Works", href: "/about" },
              { label: "Sign Up", href: "/signup?role=tenant" },
              { label: "Help Center", href: "/contact" },
            ],
          },
          {
            title: "For Owners",
            links: [
              { label: "List Your PG", href: "/signup?role=owner" },
              { label: "Owner Dashboard", href: "/owner/dashboard" },
              { label: "Pricing", href: "/contact" },
              { label: "Support", href: "/contact" },
            ],
          },
          {
            title: "Company",
            links: [
              { label: "About Us", href: "/about" },
              { label: "Careers", href: "/about" },
              { label: "Privacy Policy", href: "/contact" },
              { label: "Terms of Service", href: "/contact" },
            ],
          },
        ].map((col) => (
          <div key={col.title}>
            <h4 className="text-white font-semibold mb-4 text-sm">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-neutral-400 hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-neutral-500">© 2024 PG Connect. All rights reserved.</p>
        <div className="flex gap-6">
          {["Privacy", "Terms", "Sitemap"].map(l => (
            <Link key={l} to="/contact" className="text-xs text-neutral-500 hover:text-white transition-colors">{l}</Link>
          ))}
        </div>
      </div>
    </div>
  </footer>
);

// ---- Amenity Icon Map ----
const amenityIcons: Record<string, any> = {
  WiFi: Wifi, Meals: Utensils, Parking: Car, Gym: Dumbbell,
  AC: Wind, Security: Lock, "Hot Water": Droplets, TV: Tv,
};

// ---- Property Card ----
const PropertyCard = ({ property, index }: { property: any; index: number }) => {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group cursor-pointer"
      onClick={() => navigate(`/property/${property.id}`)}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-3 bg-muted img-zoom">
        <img
          src={property.image_url}
          alt={property.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {/* Like button */}
        <button
          className="absolute top-3 right-3 p-2 rounded-full transition-all duration-200 hover:scale-110"
          onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
          aria-label="Save property"
        >
          <Heart
            className={`w-5 h-5 transition-all ${liked ? "fill-primary text-primary" : "fill-white/60 text-white drop-shadow-sm"}`}
          />
        </button>
        {/* Verified badge */}
        {property.is_verified && (
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/95 rounded-full px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
          </div>
        )}
        {/* Occupancy */}
        <div className="absolute bottom-3 left-3">
          <span className="bg-black/60 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full capitalize">
            {property.occupancy_type === "boys" ? "👨 Boys" : property.occupancy_type === "girls" ? "👩 Girls" : "👥 Co-ed"}
          </span>
        </div>
      </div>

      {/* Info */}
      <div>
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors">
            {property.name}
          </h3>
          <div className="flex items-center gap-1 ml-2 flex-shrink-0">
            <Star className="w-3.5 h-3.5 fill-foreground text-foreground" />
            <span className="text-sm font-semibold">{property.rating}</span>
          </div>
        </div>
        <p className="text-muted-foreground text-sm mb-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5" />
          {property.location}
        </p>
        <div className="flex flex-wrap gap-1 mb-2">
          {property.amenities.slice(0, 3).map((a: string) => {
            const Icon = amenityIcons[a];
            return Icon ? (
              <span key={a} className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                <Icon className="w-3 h-3" />{a}
              </span>
            ) : null;
          })}
        </div>
        <p className="text-sm text-foreground">
          <span className="font-bold">₹{property.price_per_month.toLocaleString()}</span>
          <span className="text-muted-foreground font-normal"> / month</span>
        </p>
      </div>
    </motion.div>
  );
};

// ---- Skeleton Card ----
const SkeletonCard = () => (
  <div className="animate-pulse">
    <div className="aspect-[4/3] rounded-2xl bg-muted mb-3 skeleton-shimmer" />
    <div className="h-4 bg-muted rounded w-3/4 mb-2 skeleton-shimmer" />
    <div className="h-3 bg-muted rounded w-1/2 mb-2 skeleton-shimmer" />
    <div className="h-4 bg-muted rounded w-1/3 skeleton-shimmer" />
  </div>
);

// ---- How It Works Step ----
const Step = ({ num, title, desc, delay }: { num: string; title: string; desc: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 32 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="flex flex-col items-center text-center"
  >
    <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4 shadow-lg"
         style={{ background: "var(--gradient-primary)" }}>
      {num}
    </div>
    <h3 className="text-lg font-bold mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">{desc}</p>
  </motion.div>
);

// ---- Testimonial ----
const testimonials = [
  { name: "Aryan Mehta", role: "Software Engineer, Pune", text: "Found my perfect PG in Kothrud within 2 days! The owner was super responsive and the place matched exactly what was shown. Highly recommend PG Connect!", avatar: "AM", rating: 5 },
  { name: "Priya Sharma", role: "MBA Student, Hinjewadi", text: "As a girl staying alone, safety was my top priority. PG Connect's verified listings gave me confidence. The Girls PG I found is amazing with great food!", avatar: "PS", rating: 5 },
  { name: "Rohit Kumar", role: "Data Analyst, Baner", text: "The search filters are so detailed — I filtered by price, AC, and meals included. Found my ideal PG in 30 minutes. The booking process was seamless.", avatar: "RK", rating: 5 },
  { name: "Ananya Singh", role: "UX Designer, Viman Nagar", text: "Moved from Delhi to Pune and was stressed about accommodation. PG Connect made it easy with verified photos and instant owner contact. Thank you!", avatar: "AS", rating: 5 },
];

// ---- Popular Locations ----
const LOCATIONS = [
  { name: "Kothrud", count: "120+ PGs", img: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400&auto=format&fit=crop" },
  { name: "Hinjewadi", count: "95+ PGs", img: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&auto=format&fit=crop" },
  { name: "Viman Nagar", count: "80+ PGs", img: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400&auto=format&fit=crop" },
  { name: "Baner", count: "75+ PGs", img: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&auto=format&fit=crop" },
  { name: "Wakad", count: "60+ PGs", img: "https://images.unsplash.com/photo-1464082354059-27db6ce50048?w=400&auto=format&fit=crop" },
  { name: "Kalyani Nagar", count: "55+ PGs", img: "https://images.unsplash.com/photo-1494256997604-768d1f608cac?w=400&auto=format&fit=crop" },
];

// ---- Main Component ----
export default function Landing() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredPGs, setFeaturedPGs] = useState<any[]>([]);
  const [loadingPGs, setLoadingPGs] = useState(true);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    propertiesAPI.getAll().then(data => {
      setFeaturedPGs(data.slice(0, 6));
      setLoadingPGs(false);
    });
  }, []);

  // Testimonial auto-rotate
  useEffect(() => {
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % testimonials.length), 5000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      navigate("/properties");
      return;
    }
    navigate(`/properties?location=${encodeURIComponent(searchQuery)}`);
  };

  const stats = [
    { icon: Building2, value: "5,000+", label: "Verified Properties" },
    { icon: Users, value: "10,000+", label: "Happy Tenants" },
    { icon: Shield, value: "100%", label: "Background Checked" },
    { icon: TrendingUp, value: "4.8★", label: "Average Rating" },
  ];

  const features = [
    { icon: Shield, title: "Verified Listings", desc: "Every PG is physically verified by our team before listing." },
    { icon: Zap, title: "Instant Booking", desc: "Book your spot instantly or schedule a site visit with one click." },
    { icon: Heart, title: "No Brokerage", desc: "Connect directly with owners. Zero hidden fees, zero commission." },
    { icon: Star, title: "Genuine Reviews", desc: "Real reviews from verified tenants to help you decide." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ======= HERO ======= */}
      <section ref={heroRef} className="relative min-h-[88vh] flex flex-col items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1920&auto=format&fit=crop&q=80"
            alt="Hero background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 hero-overlay" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center pt-20">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <p className="text-white/80 font-medium mb-4 tracking-wide uppercase text-sm">
              🏠 India's #1 PG Finder Platform
            </p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6 tracking-tight">
              Find Your Perfect
              <br />
              <span className="text-gradient">PG Accommodation</span>
            </h1>
            <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Discover thousands of verified PG accommodations across India.
              Safe, affordable, and perfect for students & professionals.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
            className="relative max-w-2xl mx-auto"
          >
            <div className="flex items-center bg-white dark:bg-card rounded-full shadow-2xl overflow-hidden border border-white/20 p-1.5 gap-2">
              <div className="flex-1 flex items-center gap-2 px-4">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by city, locality or landmark..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground text-sm md:text-base py-3 outline-none font-medium"
                />
              </div>
              <button
                type="submit"
                className="btn-primary px-6 py-3.5 text-sm font-semibold rounded-full flex items-center gap-2 flex-shrink-0"
              >
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Search PGs</span>
                <span className="sm:hidden">Search</span>
              </button>
            </div>
          </motion.form>

          {/* Quick Location Pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap justify-center gap-2 mt-6"
          >
            <span className="text-white/60 text-sm mr-1">Popular:</span>
            {["Kothrud", "Hinjewadi", "Baner", "Viman Nagar"].map((loc) => (
              <button
                key={loc}
                onClick={() => navigate(`/properties?location=${encodeURIComponent(loc)}`)}
                className="text-white/90 hover:text-white text-sm bg-white/15 hover:bg-white/25 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20 transition-all duration-200"
              >
                {loc}
              </button>
            ))}
          </motion.div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 80L60 74.7C120 69.3 240 58.7 360 58.7C480 58.7 600 69.3 720 72C840 74.7 960 69.3 1080 61.3C1200 53.3 1320 42.7 1380 37.3L1440 32V80H0Z"
                  fill="hsl(var(--background))" />
          </svg>
        </div>
      </section>

      {/* ======= STATS ======= */}
      <section className="py-12 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center"
                     style={{ background: "linear-gradient(135deg, #FF385C15, #FF385C25)" }}>
                  <s.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-2xl md:text-3xl font-extrabold text-foreground mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground font-medium">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= FEATURED PGs ======= */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-primary font-semibold text-sm mb-1 uppercase tracking-wide">Handpicked for you</p>
              <h2 className="section-header">Featured PG Accommodations</h2>
            </div>
            <Link
              to="/properties"
              className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingPGs
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
              : featuredPGs.map((p, i) => <PropertyCard key={p.id} property={p} index={i} />)}
          </div>

          <div className="text-center mt-10 sm:hidden">
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              Show all PGs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ======= POPULAR LOCATIONS ======= */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-primary font-semibold text-sm mb-1 uppercase tracking-wide">Where to stay</p>
            <h2 className="section-header">Popular Locations in Pune</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {LOCATIONS.map((loc, i) => (
              <motion.button
                key={loc.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/properties?location=${encodeURIComponent(loc.name)}`)}
                className="group relative rounded-2xl overflow-hidden aspect-square img-zoom cursor-pointer hover:shadow-xl transition-shadow duration-300"
              >
                <img src={loc.img} alt={loc.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-3 text-left">
                  <p className="text-white font-bold text-sm leading-tight">{loc.name}</p>
                  <p className="text-white/70 text-xs">{loc.count}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ======= WHY PG CONNECT ======= */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-primary font-semibold text-sm mb-1 uppercase tracking-wide">Why choose us</p>
            <h2 className="section-header">The smarter way to find PG</h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
              We make finding your next PG as simple, safe, and transparent as possible.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="pg-card p-6 text-center hover:shadow-lg"
              >
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                     style={{ background: "linear-gradient(135deg, #FF385C10, #FF385C20)" }}>
                  <f.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-bold text-base mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ======= HOW IT WORKS ======= */}
      <section className="py-16 bg-muted/30 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <p className="text-primary font-semibold text-sm mb-1 uppercase tracking-wide">Simple process</p>
            <h2 className="section-header">How PG Connect Works</h2>
          </div>
          <div className="relative">
            {/* Connecting line */}
            <div className="absolute top-8 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-primary/20 via-primary/60 to-primary/20 hidden md:block" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-6">
              <Step num="1" title="Search & Filter" desc="Enter your city or locality. Filter by price, gender, amenities, and more." delay={0} />
              <Step num="2" title="Compare & Visit" desc="Browse photos, read reviews, and schedule a free site visit with the owner." delay={0.15} />
              <Step num="3" title="Book & Move In" desc="Confirm your booking online or at the property. Move in stress-free!" delay={0.3} />
            </div>
          </div>
        </div>
      </section>

      {/* ======= TESTIMONIALS ======= */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-primary font-semibold text-sm mb-1 uppercase tracking-wide">Real stories</p>
            <h2 className="section-header">Loved by thousands of tenants</h2>
          </div>

          {/* Desktop: 4 cards */}
          <div className="hidden lg:grid grid-cols-4 gap-5">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="pg-card p-6"
              >
                <Quote className="w-6 h-6 text-primary/40 mb-3" />
                <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3">{t.text}</p>
                <div className="flex mb-2">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 fill-primary text-primary" />
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/50">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                       style={{ background: "var(--gradient-primary)" }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-tight">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Mobile: carousel */}
          <div className="lg:hidden relative max-w-md mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={testimonialIdx}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35 }}
                className="pg-card p-6"
              >
                <Quote className="w-6 h-6 text-primary/40 mb-3" />
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{testimonials[testimonialIdx].text}</p>
                <div className="flex mb-2">
                  {Array.from({ length: testimonials[testimonialIdx].rating }).map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 fill-primary text-primary" />
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/50">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold"
                       style={{ background: "var(--gradient-primary)" }}>
                    {testimonials[testimonialIdx].avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{testimonials[testimonialIdx].name}</p>
                    <p className="text-xs text-muted-foreground">{testimonials[testimonialIdx].role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="flex justify-center gap-2 mt-4">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setTestimonialIdx(i)}
                  className={`h-1.5 rounded-full transition-all ${i === testimonialIdx ? "w-6 bg-primary" : "w-1.5 bg-border"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======= CTA BANNER ======= */}
      <section className="py-16 bg-background">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="rounded-3xl overflow-hidden relative text-center px-8 py-16"
            style={{ background: "var(--gradient-primary)" }}
          >
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative z-10">
              <p className="text-white/80 font-medium mb-3 uppercase tracking-wide text-sm">Ready to find your home?</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 tracking-tight">
                Start your PG search today
              </h2>
              <p className="text-white/80 max-w-lg mx-auto mb-8 text-sm md:text-base leading-relaxed">
                Join over 10,000 tenants who found their perfect PG through PG Connect. It's free, fast, and verified.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/properties"
                  className="inline-flex items-center justify-center gap-2 bg-white text-primary font-bold px-8 py-3.5 rounded-full hover:bg-white/90 transition-all duration-200 hover:shadow-xl hover:scale-105"
                >
                  <Search className="w-4 h-4" /> Browse PGs
                </Link>
                <Link
                  to="/signup?role=owner"
                  className="inline-flex items-center justify-center gap-2 bg-white/20 text-white font-semibold px-8 py-3.5 rounded-full border border-white/30 hover:bg-white/30 transition-all duration-200"
                >
                  <Building2 className="w-4 h-4" /> List your PG
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
