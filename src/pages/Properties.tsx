import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search, MapPin, Star, SlidersHorizontal, X, ChevronDown,
  Grid3X3, List, Heart, CheckCircle2, ArrowUpDown, Wifi,
  Utensils, Car, Dumbbell, Wind, Lock, Droplets, Tv, Home
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { propertiesAPI } from "@/lib/api";
import { Slider } from "@/components/ui/slider";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Building2 } from "lucide-react";

// ---- Footer ----
const Footer = () => (
  <footer className="border-t border-border py-8 bg-background mt-16">
    <div className="max-w-7xl mx-auto px-4 text-center text-sm text-muted-foreground">
      © 2024 PG Connect. All rights reserved.
    </div>
  </footer>
);

// ---- Amenity icons ----
const amenityIcons: Record<string, any> = {
  WiFi: Wifi, Meals: Utensils, Parking: Car, Gym: Dumbbell,
  AC: Wind, Security: Lock, "Hot Water": Droplets, TV: Tv,
};

const ALL_AMENITIES = ["WiFi", "AC", "Meals", "Laundry", "Security", "Parking", "Gym", "Swimming Pool", "Power Backup", "Hot Water", "TV"];

// ---- Skeleton ----
const SkeletonCard = ({ viewMode }: { viewMode: string }) =>
  viewMode === "grid" ? (
    <div className="animate-pulse">
      <div className="aspect-[4/3] rounded-2xl bg-muted mb-3 skeleton-shimmer" />
      <div className="h-4 bg-muted rounded w-3/4 mb-2 skeleton-shimmer" />
      <div className="h-3 bg-muted rounded w-1/2 mb-2 skeleton-shimmer" />
      <div className="h-4 bg-muted rounded w-1/3 skeleton-shimmer" />
    </div>
  ) : (
    <div className="animate-pulse flex gap-4 p-4 rounded-2xl border border-border bg-card">
      <div className="w-48 h-32 rounded-xl bg-muted skeleton-shimmer flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <div className="h-5 bg-muted rounded w-2/3 skeleton-shimmer" />
        <div className="h-4 bg-muted rounded w-1/2 skeleton-shimmer" />
        <div className="h-4 bg-muted rounded w-1/3 skeleton-shimmer" />
      </div>
    </div>
  );

// ---- Property Card (Grid) ----
const GridCard = ({ property, index }: { property: any; index: number }) => {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.4) }}
      className="group cursor-pointer"
      onClick={() => navigate(`/property/${property.id}`)}
    >
      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-3 bg-muted img-zoom">
        <img src={property.image_url} alt={property.name} className="w-full h-full object-cover" loading="lazy" />
        <button
          className="absolute top-3 right-3 p-2 rounded-full"
          onClick={e => { e.stopPropagation(); setLiked(!liked); }}
        >
          <Heart className={`w-5 h-5 transition-all ${liked ? "fill-primary text-primary" : "fill-white/60 text-white drop-shadow-sm"}`} />
        </button>
        {property.is_verified && (
          <div className="absolute top-3 left-3 flex items-center gap-1 bg-white/95 rounded-full px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
          </div>
        )}
        <div className="absolute bottom-3 left-3">
          <span className="bg-black/60 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full capitalize">
            {property.occupancy_type === "boys" ? "👨 Boys" : property.occupancy_type === "girls" ? "👩 Girls" : "👥 Co-ed"}
          </span>
        </div>
      </div>
      <div>
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-semibold text-sm leading-snug line-clamp-1 group-hover:text-primary transition-colors">{property.name}</h3>
          <div className="flex items-center gap-1 ml-2 flex-shrink-0">
            <Star className="w-3.5 h-3.5 fill-foreground text-foreground" />
            <span className="text-sm font-semibold">{property.rating}</span>
            <span className="text-xs text-muted-foreground">({property.review_count})</span>
          </div>
        </div>
        <p className="text-muted-foreground text-sm mb-2 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" /> {property.location}
        </p>
        <p className="text-sm">
          <span className="font-bold text-foreground">₹{property.price_per_month.toLocaleString()}</span>
          <span className="text-muted-foreground"> / month</span>
        </p>
      </div>
    </motion.div>
  );
};

// ---- Property Card (List) ----
const ListCard = ({ property, index }: { property: any; index: number }) => {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.06, 0.4) }}
      className="group flex gap-4 p-3 rounded-2xl border border-border hover:border-border/80 hover:shadow-md transition-all duration-200 cursor-pointer bg-card"
      onClick={() => navigate(`/property/${property.id}`)}
    >
      <div className="relative w-48 sm:w-56 h-36 rounded-xl overflow-hidden bg-muted flex-shrink-0 img-zoom">
        <img src={property.image_url} alt={property.name} className="w-full h-full object-cover" loading="lazy" />
        <button className="absolute top-2 right-2 p-1.5 rounded-full" onClick={e => { e.stopPropagation(); setLiked(!liked); }}>
          <Heart className={`w-4 h-4 ${liked ? "fill-primary text-primary" : "fill-white/60 text-white drop-shadow-sm"}`} />
        </button>
      </div>
      <div className="flex-1 min-w-0 py-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">{property.name}</h3>
          <div className="flex items-center gap-1 flex-shrink-0">
            <Star className="w-3.5 h-3.5 fill-foreground text-foreground" />
            <span className="text-sm font-semibold">{property.rating}</span>
          </div>
        </div>
        <p className="text-muted-foreground text-xs mb-2 flex items-center gap-1">
          <MapPin className="w-3 h-3 flex-shrink-0" /> {property.location}
        </p>
        <div className="flex flex-wrap gap-1 mb-3">
          {property.amenities.slice(0, 4).map((a: string) => {
            const Icon = amenityIcons[a];
            return Icon ? (
              <span key={a} className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                <Icon className="w-3 h-3" />{a}
              </span>
            ) : null;
          })}
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="font-bold text-base">₹{property.price_per_month.toLocaleString()}</span>
            <span className="text-muted-foreground text-xs"> / month</span>
          </div>
          <span className="text-xs bg-primary/10 text-primary font-medium px-2.5 py-1 rounded-full capitalize">
            {property.occupancy_type}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

// ---- Main Component ----
export default function Properties() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("rating");

  // Filters
  const [searchQuery, setSearchQuery] = useState(params.get("location") || "");
  const [priceRange, setPriceRange] = useState([0, 30000]);
  const [occupancy, setOccupancy] = useState("all");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      const data = await propertiesAPI.getAll({
        location: searchQuery || undefined,
        minPrice: priceRange[0],
        maxPrice: priceRange[1],
        occupancy: occupancy === "all" ? undefined : occupancy,
      });

      let sorted = [...data];
      if (sortBy === "rating") sorted.sort((a, b) => b.rating - a.rating);
      else if (sortBy === "price_asc") sorted.sort((a, b) => a.price_per_month - b.price_per_month);
      else if (sortBy === "price_desc") sorted.sort((a, b) => b.price_per_month - a.price_per_month);

      setProperties(sorted);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, priceRange, occupancy, sortBy]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const toggleAmenity = (a: string) =>
    setSelectedAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);

  const activeFiltersCount =
    (priceRange[0] > 0 || priceRange[1] < 30000 ? 1 : 0) +
    (occupancy !== "all" ? 1 : 0) +
    selectedAmenities.length;

  const resetFilters = () => {
    setPriceRange([0, 30000]);
    setOccupancy("all");
    setSelectedAmenities([]);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ---- Page Header ---- */}
      <div className="pt-20 md:pt-24 bg-background border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <h1 className="text-2xl md:text-3xl font-bold mb-4">
            {searchQuery ? (
              <>PGs in <span className="text-gradient">{searchQuery}</span></>
            ) : "All PG Accommodations"}
          </h1>

          {/* Search Bar */}
          <form
            onSubmit={e => { e.preventDefault(); fetchProperties(); }}
            className="flex items-center gap-3 max-w-2xl"
          >
            <div className="flex-1 flex items-center gap-2 bg-white dark:bg-card border border-border rounded-full px-4 py-2.5 shadow-sm">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                type="text"
                placeholder="Search city, locality..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="flex-1 text-sm bg-transparent outline-none"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")}>
                  <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="btn-primary px-5 py-2.5 text-sm font-semibold rounded-full flex-shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        {/* Filter Bar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-1">
            {/* Filters button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`filter-pill flex items-center gap-2 flex-shrink-0 ${showFilters ? "active" : ""}`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="bg-primary text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Occupancy pills */}
            {["all", "boys", "girls", "coed"].map(o => (
              <button
                key={o}
                onClick={() => setOccupancy(o)}
                className={`filter-pill flex-shrink-0 capitalize ${occupancy === o ? "active" : ""}`}
              >
                {o === "all" ? "Any" : o === "boys" ? "👨 Boys" : o === "girls" ? "👩 Girls" : "👥 Co-ed"}
              </button>
            ))}

            {/* Quick amenity pills */}
            {["WiFi", "AC", "Meals", "Gym"].map(a => (
              <button
                key={a}
                onClick={() => toggleAmenity(a)}
                className={`filter-pill flex-shrink-0 ${selectedAmenities.includes(a) ? "active" : ""}`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ---- Expanded Filters Panel ---- */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden bg-white dark:bg-card border-b border-border shadow-sm"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Price Range */}
                <div>
                  <p className="font-semibold text-sm mb-3">Price Range</p>
                  <Slider
                    min={0} max={30000} step={500}
                    value={priceRange}
                    onValueChange={v => setPriceRange(v as number[])}
                    className="mb-3"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>₹{priceRange[0].toLocaleString()}</span>
                    <span>₹{priceRange[1].toLocaleString()}</span>
                  </div>
                </div>

                {/* Amenities */}
                <div className="md:col-span-2">
                  <p className="font-semibold text-sm mb-3">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_AMENITIES.map(a => {
                      const Icon = amenityIcons[a];
                      return (
                        <button
                          key={a}
                          onClick={() => toggleAmenity(a)}
                          className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${
                            selectedAmenities.includes(a)
                              ? "bg-foreground text-background border-foreground"
                              : "border-border hover:border-foreground"
                          }`}
                        >
                          {Icon && <Icon className="w-3.5 h-3.5" />}
                          {a}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              {activeFiltersCount > 0 && (
                <button onClick={resetFilters} className="mt-4 text-sm text-primary font-semibold hover:underline">
                  Clear all filters
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---- Results Area ---- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground font-medium">
            {loading ? "Searching..." : `${properties.length} PG${properties.length !== 1 ? "s" : ""} found`}
          </p>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40 h-9 text-sm rounded-full border-border">
                <ArrowUpDown className="w-3.5 h-3.5 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Top Rated</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>

            {/* View toggle */}
            <div className="flex items-center border border-border rounded-full overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 transition-colors ${viewMode === "grid" ? "bg-foreground text-background" : "hover:bg-accent"}`}
                aria-label="Grid view"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 transition-colors ${viewMode === "list" ? "bg-foreground text-background" : "hover:bg-accent"}`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Property Grid / List */}
        {loading ? (
          <div className={viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            : "flex flex-col gap-3"}>
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} viewMode={viewMode} />)}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Home className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-bold mb-2">No PGs found</h3>
            <p className="text-muted-foreground text-sm mb-6">Try adjusting your filters or search for a different location.</p>
            <button onClick={resetFilters} className="btn-primary px-6 py-2.5 text-sm font-semibold rounded-full">
              Clear filters
            </button>
          </div>
        ) : (
          <div className={viewMode === "grid"
            ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            : "flex flex-col gap-3"}>
            {properties.map((p, i) =>
              viewMode === "grid"
                ? <GridCard key={p.id} property={p} index={i} />
                : <ListCard key={p.id} property={p} index={i} />
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
