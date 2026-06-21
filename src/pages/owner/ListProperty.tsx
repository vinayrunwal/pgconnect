import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft, Upload, Plus, Trash2, Building2, Check,
  MapPin, DollarSign, Users, Info, ChevronRight, X, ImagePlus
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { propertiesAPI, imagesAPI } from "@/lib/api";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const STEPS = ["Basic Info", "Location", "Amenities", "Rooms", "Photos", "Review"];

const AMENITIES = [
  { label: "WiFi", icon: "📶" }, { label: "AC", icon: "❄️" },
  { label: "Meals", icon: "🍽️" }, { label: "Laundry", icon: "👗" },
  { label: "Security", icon: "🔒" }, { label: "Parking", icon: "🚗" },
  { label: "Gym", icon: "💪" }, { label: "Swimming Pool", icon: "🏊" },
  { label: "Power Backup", icon: "⚡" }, { label: "Hot Water", icon: "🚿" },
  { label: "TV", icon: "📺" }, { label: "Refrigerator", icon: "🧊" },
];

const StepIndicator = ({ step, total }: { step: number; total: number }) => (
  <div className="mb-8">
    <div className="flex items-center gap-1.5 mb-3 overflow-x-auto scrollbar-hide pb-1">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-1.5 flex-shrink-0">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
            i < step ? "bg-emerald-500 text-white" : i === step ? "text-white" : "bg-muted text-muted-foreground"
          }`} style={i === step ? { background: "var(--gradient-primary)" } : {}}>
            {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
          </div>
          <span className={`text-xs font-medium hidden sm:block ${i === step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
          {i < STEPS.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />}
        </div>
      ))}
    </div>
    <div className="w-full bg-muted rounded-full h-1.5">
      <div className="h-1.5 rounded-full transition-all duration-500"
           style={{ width: `${((step) / (total - 1)) * 100}%`, background: "var(--gradient-primary)" }} />
    </div>
  </div>
);

export default function ListProperty() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<{ url: string; name: string }[]>([]);

  const [form, setForm] = useState({
    name: "", description: "",
    address: "", city: "Pune", state: "Maharashtra",
    price_per_month: "", occupancy_type: "boys" as "boys" | "girls" | "coed",
    amenities: [] as string[],
    rooms: [] as { sharing_type: "single" | "double" | "triple"; price: string; count: string }[],
  });

  const setField = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

  const toggleAmenity = (a: string) => setField("amenities",
    form.amenities.includes(a) ? form.amenities.filter(x => x !== a) : [...form.amenities, a]);

  const addRoom = () => setField("rooms", [...form.rooms, { sharing_type: "single", price: "", count: "1" }]);
  const removeRoom = (i: number) => setField("rooms", form.rooms.filter((_, idx) => idx !== i));
  const updateRoom = (i: number, k: string, v: string) => {
    const r = [...form.rooms];
    (r[i] as any)[k] = v;
    setField("rooms", r);
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploads = await Promise.all(Array.from(files).slice(0, 8).map(f => imagesAPI.upload(f)));
      setUploadedImages(prev => [...prev, ...uploads.map((u, i) => ({ url: u.url, name: files[i].name }))]);
      toast.success(`${uploads.length} image${uploads.length > 1 ? "s" : ""} uploaded`);
    } catch {
      toast.error("Failed to upload images");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await propertiesAPI.create({
        ...form,
        owner_id: user?.id,
        price_per_month: parseFloat(form.price_per_month),
        images: uploadedImages.map(i => i.url),
        image_url: uploadedImages[0]?.url || "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800",
        available: true,
      });
      toast.success("🎉 Property listed successfully!");
      navigate("/owner/dashboard");
    } catch (e: any) {
      toast.error(e.message || "Failed to list property");
    } finally {
      setSubmitting(false);
    }
  };

  const canNext = () => {
    if (step === 0) return form.name.trim() && form.description.trim();
    if (step === 1) return form.address.trim() && form.city.trim();
    if (step === 2) return form.amenities.length >= 1;
    if (step === 3) return form.rooms.length >= 1 && form.price_per_month;
    return true;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/owner/dashboard" className="p-2 hover:bg-accent rounded-xl transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-base">List your PG</h1>
              <p className="text-xs text-muted-foreground">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
            </div>
          </div>
          <button onClick={() => navigate("/owner/dashboard")}
                  className="text-sm text-muted-foreground hover:text-foreground font-medium">
            Save & exit
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <StepIndicator step={step} total={STEPS.length} />

        <AnimatePresence mode="wait">
          <motion.div key={step}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25 }}>

            {/* Step 0: Basic Info */}
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold mb-1">Tell us about your PG</h2>
                  <p className="text-muted-foreground text-sm">Give your PG a name and describe what makes it special.</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">PG Name <span className="text-destructive">*</span></label>
                  <input type="text" placeholder="e.g., Sunshine Residency PG"
                         value={form.name} onChange={e => setField("name", e.target.value)}
                         className="pg-input" maxLength={100} />
                  <p className="text-xs text-muted-foreground mt-1">{form.name.length}/100</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Description <span className="text-destructive">*</span></label>
                  <textarea placeholder="Describe your PG — amenities, environment, nearby landmarks, rules..."
                            value={form.description} onChange={e => setField("description", e.target.value)}
                            className="pg-input resize-none" rows={5} maxLength={1000} />
                  <p className="text-xs text-muted-foreground mt-1">{form.description.length}/1000</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Who is this PG for? <span className="text-destructive">*</span></label>
                  <div className="grid grid-cols-3 gap-3">
                    {(["boys", "girls", "coed"] as const).map(o => (
                      <button key={o} type="button" onClick={() => setField("occupancy_type", o)}
                              className={`py-3 rounded-xl border-2 text-sm font-semibold capitalize transition-all ${
                                form.occupancy_type === o ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-foreground/40"
                              }`}>
                        {o === "boys" ? "👨 Boys" : o === "girls" ? "👩 Girls" : "👥 Co-ed"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 1: Location */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold mb-1">Where is your PG?</h2>
                  <p className="text-muted-foreground text-sm">Help tenants find you easily.</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Full Address <span className="text-destructive">*</span></label>
                  <input type="text" placeholder="123 Main Road, Kothrud"
                         value={form.address} onChange={e => setField("address", e.target.value)}
                         className="pg-input" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">City <span className="text-destructive">*</span></label>
                    <input type="text" placeholder="Pune" value={form.city}
                           onChange={e => setField("city", e.target.value)} className="pg-input" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5">State</label>
                    <input type="text" placeholder="Maharashtra" value={form.state}
                           onChange={e => setField("state", e.target.value)} className="pg-input" />
                  </div>
                </div>
                <div className="rounded-2xl border border-dashed border-border p-6 text-center bg-muted/30">
                  <MapPin className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Google Maps integration coming soon</p>
                  <p className="text-xs text-muted-foreground">Tenants will be able to see your exact location</p>
                </div>
              </div>
            )}

            {/* Step 2: Amenities */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold mb-1">What amenities do you offer?</h2>
                  <p className="text-muted-foreground text-sm">Select all that apply (minimum 1 required).</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {AMENITIES.map(a => (
                    <button key={a.label} type="button" onClick={() => toggleAmenity(a.label)}
                            className={`flex items-center gap-2.5 p-3.5 rounded-xl border-2 text-sm font-medium transition-all ${
                              form.amenities.includes(a.label)
                                ? "border-primary bg-primary/5 text-primary"
                                : "border-border hover:border-foreground/40"
                            }`}>
                      <span className="text-lg">{a.icon}</span>
                      {a.label}
                      {form.amenities.includes(a.label) && <Check className="w-4 h-4 ml-auto" />}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{form.amenities.length} amenities selected</p>
              </div>
            )}

            {/* Step 3: Rooms & Pricing */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold mb-1">Rooms & Pricing</h2>
                  <p className="text-muted-foreground text-sm">Set your starting rent and add room types.</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Starting Rent (per month) <span className="text-destructive">*</span></label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">₹</span>
                    <input type="number" placeholder="10000" value={form.price_per_month}
                           onChange={e => setField("price_per_month", e.target.value)}
                           className="pg-input pl-8" min={1000} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold">Room Types <span className="text-destructive">*</span></label>
                    <button type="button" onClick={addRoom}
                            className="flex items-center gap-1.5 text-sm text-primary font-semibold hover:underline">
                      <Plus className="w-4 h-4" /> Add room type
                    </button>
                  </div>
                  <div className="space-y-3">
                    {form.rooms.map((r, i) => (
                      <div key={i} className="flex flex-col sm:flex-row gap-3 p-4 rounded-xl bg-muted/50 border border-border">
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Sharing Type</label>
                          <div className="flex gap-2">
                            {(["single", "double", "triple"] as const).map(t => (
                              <button key={t} type="button" onClick={() => updateRoom(i, "sharing_type", t)}
                                      className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize border-2 transition-all ${
                                        r.sharing_type === t ? "border-primary bg-primary/5 text-primary" : "border-border"
                                      }`}>
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="w-full sm:w-28">
                          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Price/Month</label>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">₹</span>
                            <input type="number" placeholder="12000" value={r.price}
                                   onChange={e => updateRoom(i, "price", e.target.value)}
                                   className="pg-input pl-6 text-sm" />
                          </div>
                        </div>
                        <div className="w-full sm:w-20">
                          <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Available</label>
                          <input type="number" placeholder="1" min={1} value={r.count}
                                 onChange={e => updateRoom(i, "count", e.target.value)}
                                 className="pg-input text-sm" />
                        </div>
                        <button type="button" onClick={() => removeRoom(i)}
                                className="self-end p-2.5 rounded-xl hover:bg-destructive/10 text-destructive transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {form.rooms.length === 0 && (
                      <div className="text-center py-8 border-2 border-dashed border-border rounded-xl">
                        <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">No room types added yet</p>
                        <button type="button" onClick={addRoom}
                                className="mt-2 text-sm text-primary font-semibold hover:underline">
                          Add your first room type
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Photos */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold mb-1">Add photos of your PG</h2>
                  <p className="text-muted-foreground text-sm">Great photos attract more tenants. Add up to 8 photos.</p>
                </div>
                {/* Upload zone */}
                <label htmlFor="photo-upload"
                       className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-10 cursor-pointer transition-colors hover:bg-accent ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                  <input id="photo-upload" type="file" multiple accept="image/*" className="sr-only"
                         onChange={e => handleImageUpload(e.target.files)} disabled={uploading} />
                  <ImagePlus className="w-10 h-10 text-muted-foreground mb-3" />
                  <p className="font-semibold text-sm">
                    {uploading ? "Uploading..." : "Click to upload photos"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB each</p>
                </label>

                {/* Preview grid */}
                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {uploadedImages.map((img, i) => (
                      <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                        <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                        {i === 0 && (
                          <div className="absolute top-2 left-2 bg-foreground/80 text-background text-xs font-semibold px-2 py-0.5 rounded-full">
                            Cover
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setUploadedImages(prev => prev.filter((_, j) => j !== i))}
                          className="absolute top-2 right-2 w-6 h-6 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3.5 h-3.5 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">{uploadedImages.length}/8 photos · First photo will be the cover</p>
              </div>
            )}

            {/* Step 5: Review */}
            {step === 5 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold mb-1">Review your listing</h2>
                  <p className="text-muted-foreground text-sm">Everything looks good? Submit to go live!</p>
                </div>
                <div className="rounded-2xl border border-border overflow-hidden">
                  {uploadedImages[0] && (
                    <img src={uploadedImages[0].url} alt="Cover" className="w-full h-48 object-cover" />
                  )}
                  <div className="p-5 space-y-3">
                    <h3 className="text-xl font-bold">{form.name || "—"}</h3>
                    <p className="text-muted-foreground text-sm flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {[form.address, form.city, form.state].filter(Boolean).join(", ") || "—"}
                    </p>
                    <p className="text-sm">{form.description || "—"}</p>
                    <div className="divider" />
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Starting from</p>
                        <p className="font-bold">₹{Number(form.price_per_month).toLocaleString() || "—"}/mo</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Occupancy</p>
                        <p className="font-bold capitalize">{form.occupancy_type}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Room types</p>
                        <p className="font-bold">{form.rooms.length}</p>
                      </div>
                    </div>
                    {form.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {form.amenities.map(a => (
                          <span key={a} className="text-xs bg-muted px-2.5 py-1 rounded-full font-medium">{a}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-sm">
                  <p className="font-semibold text-primary flex items-center gap-2 mb-1">
                    <Info className="w-4 h-4" /> Before you submit
                  </p>
                  <p className="text-muted-foreground text-xs">Your listing will be reviewed by our team within 24 hours. Once approved, it will go live for tenants to find.</p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-10 pt-6 border-t border-border">
          <button
            type="button"
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border text-sm font-medium disabled:opacity-30 hover:bg-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => { if (canNext()) setStep(s => s + 1); else toast.error("Please fill all required fields"); }}
              className="btn-primary px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2"
            >
              {submitting ? (
                <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Listing...</>
              ) : (
                <><Check className="w-4 h-4" /> Publish Listing</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
