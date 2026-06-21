import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  MapPin, Star, Check, ChevronLeft, ChevronRight, Share2, Heart,
  Wifi, Utensils, Car, Dumbbell, Wind, Lock, Droplets, Tv,
  Phone, MessageSquare, Calendar, Clock, User, Home, X,
  CheckCircle2, Users, Building2, ArrowLeft, Shield
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { propertiesAPI, reviewsAPI, bookingsAPI, MOCK_PROPERTIES } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// ---- Amenity icon map ----
const amenityIcons: Record<string, any> = {
  WiFi: Wifi, Meals: Utensils, Parking: Car, Gym: Dumbbell,
  AC: Wind, Security: Lock, "Hot Water": Droplets, TV: Tv,
  Laundry: Home, "Power Backup": Shield, "Swimming Pool": Droplets,
};

// ---- Gallery ----
const Gallery = ({ images, name }: { images: string[]; name: string }) => {
  const [selected, setSelected] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  return (
    <>
      {/* Main gallery grid */}
      <div className="relative rounded-2xl overflow-hidden mb-2">
        {/* Desktop: Airbnb-style split grid */}
        <div className="hidden md:grid grid-cols-2 gap-2 h-[480px]">
          <div className="cursor-pointer img-zoom" onClick={() => { setSelected(0); setLightbox(true); }}>
            <img src={images[0]} alt={name} className="w-full h-full object-cover rounded-l-2xl" />
          </div>
          <div className="grid grid-rows-2 gap-2">
            {[1, 2].map(i => (
              <div key={i} className={`cursor-pointer img-zoom ${i === 2 ? "rounded-tr-2xl rounded-br-2xl" : ""}`}
                   onClick={() => { setSelected(i); setLightbox(true); }}>
                {images[i] ? (
                  <img src={images[i]} alt={`${name} ${i}`} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Mobile: single image carousel */}
        <div className="md:hidden relative h-72 cursor-pointer" onClick={() => setLightbox(true)}>
          <img src={images[selected] || images[0]} alt={name} className="w-full h-full object-cover rounded-2xl" />
          {images.length > 1 && (
            <>
              <button onClick={e => { e.stopPropagation(); setSelected(s => Math.max(0, s - 1)); }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-md">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={e => { e.stopPropagation(); setSelected(s => Math.min(images.length - 1, s + 1)); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center shadow-md">
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.map((_, i) => (
                  <span key={i} className={`h-1.5 rounded-full transition-all ${i === selected ? "w-4 bg-white" : "w-1.5 bg-white/50"}`} />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Show all photos button */}
        <button
          onClick={() => setLightbox(true)}
          className="absolute bottom-4 right-4 bg-white dark:bg-card text-foreground text-sm font-semibold px-4 py-2 rounded-xl border border-border shadow-md hover:shadow-lg transition-shadow hidden md:flex items-center gap-2"
        >
          <Building2 className="w-4 h-4" />
          Show all {images.length} photos
        </button>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          >
            <button onClick={() => setLightbox(false)}
                    className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="relative max-w-4xl w-full">
              <img src={images[selected]} alt={name} className="w-full max-h-[80vh] object-contain rounded-xl" />
              {images.length > 1 && (
                <>
                  <button onClick={() => setSelected(s => Math.max(0, s - 1))}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button onClick={() => setSelected(s => Math.min(images.length - 1, s + 1))}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              <div className="flex justify-center gap-2 mt-4">
                {images.map((_, i) => (
                  <button key={i} onClick={() => setSelected(i)}
                          className={`h-1.5 rounded-full transition-all ${i === selected ? "w-6 bg-white" : "w-1.5 bg-white/40"}`} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// ---- Review Card ----
const ReviewCard = ({ review }: { review: any }) => (
  <div className="border-b border-border pb-6 last:border-0">
    <div className="flex items-start gap-3 mb-3">
      <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
           style={{ background: "var(--gradient-primary)" }}>
        {review.tenant_name.charAt(0)}
      </div>
      <div>
        <p className="font-semibold text-sm">{review.tenant_name}</p>
        <p className="text-xs text-muted-foreground">{new Date(review.date).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</p>
      </div>
    </div>
    <div className="flex gap-0.5 mb-2">
      {Array.from({ length: review.rating }).map((_, i) => (
        <Star key={i} className="w-3.5 h-3.5 fill-primary text-primary" />
      ))}
    </div>
    <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
  </div>
);

// ---- Booking Panel ----
const BookingPanel = ({ property, rooms }: { property: any; rooms: any[] }) => {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const [selectedSharing, setSelectedSharing] = useState("");
  const [bookingType, setBookingType] = useState<"" | "book" | "visit">("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const selectedRoom = rooms.find(r => r.sharing_type === selectedSharing);

  const handleBook = async () => {
    if (!user) {
      toast.error("Please log in to book");
      navigate("/login");
      return;
    }
    if (!selectedSharing) { toast.error("Please select a room type"); return; }
    setSubmitting(true);
    try {
      await bookingsAPI.create({
        property_id: property.id,
        sharing_type: selectedSharing,
        move_in_date: new Date().toISOString().split("T")[0],
      });
      setSuccess(true);
      toast.success("Booking request sent!");
      setTimeout(() => navigate("/tenant/dashboard"), 2000);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVisit = async () => {
    if (!user) { toast.error("Please log in"); navigate("/login"); return; }
    if (!appointmentDate || !appointmentTime) { toast.error("Please pick a date and time"); return; }
    setSubmitting(true);
    try {
      await new Promise(r => setTimeout(r, 800));
      toast.success("Site visit scheduled!");
      setBookingType("");
      setAppointmentDate("");
      setAppointmentTime("");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </div>
        <h3 className="font-bold text-lg mb-2">Booking Request Sent! 🎉</h3>
        <p className="text-muted-foreground text-sm">The owner will contact you shortly.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Price display */}
      <div className="flex items-baseline justify-between">
        <div>
          <span className="text-2xl font-extrabold">₹{property.price_per_month.toLocaleString()}</span>
          <span className="text-muted-foreground text-sm font-normal"> / month</span>
        </div>
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-foreground text-foreground" />
          <span className="font-semibold text-sm">{property.rating}</span>
          <span className="text-muted-foreground text-sm">({property.review_count})</span>
        </div>
      </div>

      {/* Room type selection */}
      {rooms.length > 0 && (
        <div>
          <p className="text-sm font-semibold mb-2">Select room type</p>
          <div className="space-y-2">
            {rooms.map(room => (
              <button
                key={room.sharing_type}
                onClick={() => setSelectedSharing(room.sharing_type)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all text-left ${
                  selectedSharing === room.sharing_type
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-foreground/40"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm capitalize">{room.sharing_type} sharing</span>
                  {room.available_count > 0 && (
                    <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      {room.available_count} left
                    </span>
                  )}
                </div>
                <span className="font-bold text-sm">₹{room.price_per_month.toLocaleString()}/mo</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      {selectedSharing && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
          <button
            onClick={() => setBookingType(bookingType === "book" ? "" : "book")}
            className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
              bookingType === "book"
                ? "btn-primary"
                : "border-2 border-primary text-primary hover:bg-primary/5"
            }`}
          >
            Book Now — Pay at Property
          </button>
          <button
            onClick={() => setBookingType(bookingType === "visit" ? "" : "visit")}
            className={`w-full py-3 rounded-xl font-semibold text-sm border-2 transition-all ${
              bookingType === "visit"
                ? "bg-foreground text-background border-foreground"
                : "border-border hover:border-foreground/40"
            }`}
          >
            <Calendar className="w-4 h-4 inline mr-2" />
            Schedule a Visit
          </button>
        </motion.div>
      )}

      {/* Book form */}
      <AnimatePresence>
        {bookingType === "book" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <div className="border-t border-border pt-4 space-y-3">
              <p className="text-xs text-muted-foreground">Your booking request will be sent to the owner. You pay when you move in.</p>
              <button onClick={handleBook} disabled={submitting}
                      className="btn-primary w-full py-3.5 rounded-xl font-semibold text-sm">
                {submitting ? "Sending..." : "Confirm Booking Request"}
              </button>
            </div>
          </motion.div>
        )}

        {bookingType === "visit" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            <div className="border-t border-border pt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Date</label>
                  <Input type="date" value={appointmentDate} onChange={e => setAppointmentDate(e.target.value)}
                         min={new Date().toISOString().split("T")[0]} className="text-sm rounded-xl" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Time</label>
                  <Input type="time" value={appointmentTime} onChange={e => setAppointmentTime(e.target.value)}
                         className="text-sm rounded-xl" />
                </div>
              </div>
              <button onClick={handleVisit} disabled={submitting}
                      className="w-full py-3 rounded-xl font-semibold text-sm bg-foreground text-background hover:bg-foreground/90 transition-colors">
                {submitting ? "Scheduling..." : "Confirm Visit"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No charge notice */}
      <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1">
        <Shield className="w-3.5 h-3.5" /> No booking fee · Zero brokerage
      </p>
    </div>
  );
};

// ---- Main Component ----
export default function PropertyDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [similar, setSimilar] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetch = async () => {
      try {
        const [prop, revs] = await Promise.all([
          propertiesAPI.getById(id!),
          reviewsAPI.getByProperty(id!),
        ]);
        setProperty(prop);
        setReviews(revs);
        const sim = await propertiesAPI.getSimilar(prop.city, id!);
        setSimilar(sim);
      } catch (e) {
        toast.error("Property not found");
        navigate("/properties");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 pt-24 animate-pulse">
          <div className="h-8 bg-muted rounded w-1/3 mb-6 skeleton-shimmer" />
          <div className="aspect-[16/7] bg-muted rounded-2xl mb-6 skeleton-shimmer" />
          <div className="grid grid-cols-3 gap-8">
            <div className="col-span-2 space-y-4">
              <div className="h-6 bg-muted rounded w-1/2 skeleton-shimmer" />
              <div className="h-4 bg-muted rounded skeleton-shimmer" />
              <div className="h-4 bg-muted rounded w-4/5 skeleton-shimmer" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) return null;

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : property.rating;

  const images = property.images?.length ? property.images : [property.image_url];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 md:pt-24 pb-16">

        {/* Breadcrumb + Actions */}
        <div className="flex items-center justify-between mb-4 pt-4">
          <button onClick={() => navigate(-1)}
                  className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 text-sm font-medium hover:text-foreground text-muted-foreground hover:underline transition-colors">
              <Share2 className="w-4 h-4" /> Share
            </button>
            <button
              onClick={() => setLiked(!liked)}
              className="flex items-center gap-2 text-sm font-medium hover:text-foreground text-muted-foreground hover:underline transition-colors"
            >
              <Heart className={`w-4 h-4 ${liked ? "fill-primary text-primary" : ""}`} /> Save
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="mb-4">
          <h1 className="text-2xl md:text-3xl font-extrabold mb-2 tracking-tight">{property.name}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="flex items-center gap-1 font-semibold">
              <Star className="w-4 h-4 fill-foreground text-foreground" />
              <span>{avgRating}</span>
              <span className="text-muted-foreground font-normal">({reviews.length} reviews)</span>
            </div>
            {property.is_verified && (
              <span className="verified-badge">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Property
              </span>
            )}
            <span className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="w-3.5 h-3.5" /> {property.location}
            </span>
          </div>
        </div>

        {/* Gallery */}
        <Gallery images={images} name={property.name} />

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 mt-8">
          {/* Left column */}
          <div className="min-w-0">
            {/* Property overview */}
            <div className="flex items-center justify-between pb-6 border-b border-border">
              <div>
                <h2 className="text-xl font-bold mb-1">
                  {property.occupancy_type === "boys" ? "Boys-Only PG" : property.occupancy_type === "girls" ? "Girls-Only PG" : "Co-ed PG"}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {property.rooms?.length} room type{property.rooms?.length !== 1 ? "s" : ""} available
                </p>
              </div>
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold flex-shrink-0"
                   style={{ background: "var(--gradient-primary)" }}>
                {property.owner?.name?.charAt(0) || "O"}
              </div>
            </div>

            {/* Highlights */}
            <div className="py-6 border-b border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: Shield, title: "Verified listing", desc: "Physically inspected by PG Connect team" },
                { icon: CheckCircle2, title: "No brokerage", desc: "Direct contact with owner. Zero commission." },
                { icon: Users, title: "Community living", desc: `${property.occupancy_type === "boys" ? "Men" : property.occupancy_type === "girls" ? "Women" : "Mixed"} co-living space` },
                { icon: Home, title: `₹${property.price_per_month.toLocaleString()}/mo`, desc: "Starting rent per person" },
              ].map(h => (
                <div key={h.title} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                    <h.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{h.title}</p>
                    <p className="text-muted-foreground text-xs">{h.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="py-6 border-b border-border">
              <h2 className="text-lg font-bold mb-3">About this PG</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{property.description}</p>
            </div>

            {/* Amenities */}
            <div className="py-6 border-b border-border">
              <h2 className="text-lg font-bold mb-4">What this place offers</h2>
              <div className="grid grid-cols-2 gap-3">
                {property.amenities?.map((a: string) => {
                  const Icon = amenityIcons[a] || Check;
                  return (
                    <div key={a} className="flex items-center gap-3 text-sm">
                      <Icon className="w-5 h-5 text-foreground" />
                      <span>{a}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Room types */}
            {property.rooms?.length > 0 && (
              <div className="py-6 border-b border-border">
                <h2 className="text-lg font-bold mb-4">Available room types</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {property.rooms.map((room: any) => (
                    <div key={room.sharing_type} className="rounded-2xl border border-border p-4 hover:border-foreground/40 transition-colors">
                      <Users className="w-5 h-5 mb-2 text-muted-foreground" />
                      <p className="font-semibold capitalize text-sm">{room.sharing_type} Room</p>
                      <p className="text-xs text-muted-foreground mb-2">{room.available_count} beds available</p>
                      <p className="font-bold text-base">₹{room.price_per_month.toLocaleString()}<span className="text-xs font-normal text-muted-foreground">/mo</span></p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Owner contact */}
            <div className="py-6 border-b border-border">
              <h2 className="text-lg font-bold mb-4">Hosted by {property.owner?.name}</h2>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                     style={{ background: "var(--gradient-primary)" }}>
                  {property.owner?.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold">{property.owner?.name}</p>
                  <p className="text-sm text-muted-foreground">PG Owner · Member since 2022</p>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <a href={`tel:${property.owner?.phone}`}
                   className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-foreground text-sm font-semibold hover:bg-accent transition-colors">
                  <Phone className="w-4 h-4" /> Call Owner
                </a>
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm font-medium hover:border-foreground/40 transition-colors">
                  <MessageSquare className="w-4 h-4" /> Message
                </button>
              </div>
            </div>

            {/* Reviews */}
            <div className="py-6 border-b border-border">
              <div className="flex items-center gap-3 mb-6">
                <Star className="w-5 h-5 fill-foreground text-foreground" />
                <h2 className="text-lg font-bold">{avgRating} · {reviews.length} reviews</h2>
              </div>
              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map(r => <ReviewCard key={r.id} review={r} />)}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">No reviews yet. Be the first to review!</p>
              )}
            </div>

            {/* Similar PGs */}
            {similar.length > 0 && (
              <div className="py-6">
                <h2 className="text-lg font-bold mb-5">Similar PGs in {property.city}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {similar.map((p, i) => (
                    <div key={p.id} className="cursor-pointer group" onClick={() => navigate(`/property/${p.id}`)}>
                      <div className="aspect-[4/3] rounded-xl overflow-hidden mb-2 img-zoom">
                        <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                      </div>
                      <p className="font-semibold text-sm group-hover:text-primary transition-colors line-clamp-1">{p.name}</p>
                      <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />{p.location}
                      </p>
                      <p className="text-sm"><span className="font-bold">₹{p.price_per_month.toLocaleString()}</span><span className="text-muted-foreground">/mo</span></p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sticky panel */}
          <div className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-border/60 bg-card shadow-lg p-6">
              <BookingPanel property={property} rooms={property.rooms || []} />
            </div>
          </div>
        </div>

        {/* Mobile sticky bottom bar */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-3 flex items-center justify-between z-40">
          <div>
            <span className="font-bold text-lg">₹{property.price_per_month.toLocaleString()}</span>
            <span className="text-muted-foreground text-sm">/month</span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2.5 rounded-xl border border-border text-sm font-medium">
              <Phone className="w-4 h-4" />
            </button>
            <button className="btn-primary px-5 py-2.5 rounded-xl text-sm font-semibold">
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
