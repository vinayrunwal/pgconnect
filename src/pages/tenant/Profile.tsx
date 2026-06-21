import { useState } from "react";
import { User, Mail, Phone, MapPin, Building2, Shield, Settings, Camera } from "lucide-react";
import { TenantSidebar } from "./Dashboard";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export default function TenantProfile() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "+91 98765 43210", // Mock data
    address: "Hinjewadi Phase 1, Pune",
    emergencyContact: "+91 87654 32109",
    company: "Tech Solutions Pvt Ltd",
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setEditing(false);
    toast.success("Profile updated successfully!");
  };

  return (
    <div className="min-h-screen bg-background flex">
      <TenantSidebar active="Profile" />

      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="lg:hidden sticky top-0 z-20 bg-card border-b border-border px-4 py-3">
          <span className="font-bold text-sm text-gradient">PG Connect</span>
        </div>

        <div className="p-6 lg:p-8 max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">My Profile</h1>
              <p className="text-muted-foreground">Manage your personal information and preferences.</p>
            </div>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn-primary px-5 py-2.5 rounded-full text-sm font-semibold">
                Edit Profile
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8">
            {/* Left Column - Avatar & Verification */}
            <div className="space-y-6">
              <div className="bg-card border border-border rounded-2xl p-6 text-center">
                <div className="w-24 h-24 mx-auto rounded-full mb-4 relative group">
                  <div className="w-full h-full rounded-full flex items-center justify-center text-white text-3xl font-bold"
                       style={{ background: "var(--gradient-primary)" }}>
                    {form.name.charAt(0) || "T"}
                  </div>
                  {editing && (
                    <button className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white">
                      <Camera className="w-6 h-6" />
                    </button>
                  )}
                </div>
                <h3 className="font-bold text-lg">{form.name}</h3>
                <p className="text-sm text-muted-foreground">{form.email}</p>
                <div className="mt-4 pt-4 border-t border-border flex items-center justify-center gap-2 text-sm font-semibold text-emerald-600 bg-emerald-50 py-2 rounded-xl">
                  <Shield className="w-4 h-4" /> Verified Tenant
                </div>
              </div>

              <div className="bg-card border border-border rounded-2xl p-4">
                <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-accent transition-colors text-left">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-muted-foreground" />
                    <span className="font-medium text-sm">Account Settings</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Right Column - Form */}
            <div className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-lg font-bold mb-6">Personal Information</h2>
              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="text" value={form.name} disabled={!editing}
                             onChange={e => setForm({...form, name: e.target.value})}
                             className={`pg-input pl-10 ${!editing ? 'bg-muted/50 border-transparent' : ''}`} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="email" value={form.email} disabled={true} // Email usually not editable
                             className="pg-input pl-10 bg-muted/50 border-transparent text-muted-foreground" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="tel" value={form.phone} disabled={!editing}
                             onChange={e => setForm({...form, phone: e.target.value})}
                             className={`pg-input pl-10 ${!editing ? 'bg-muted/50 border-transparent' : ''}`} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">Emergency Contact</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="tel" value={form.emergencyContact} disabled={!editing}
                             onChange={e => setForm({...form, emergencyContact: e.target.value})}
                             className={`pg-input pl-10 ${!editing ? 'bg-muted/50 border-transparent' : ''}`} />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">Current Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="text" value={form.address} disabled={!editing}
                             onChange={e => setForm({...form, address: e.target.value})}
                             className={`pg-input pl-10 ${!editing ? 'bg-muted/50 border-transparent' : ''}`} />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold mb-1.5 text-muted-foreground">College / Company</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input type="text" value={form.company} disabled={!editing}
                             onChange={e => setForm({...form, company: e.target.value})}
                             className={`pg-input pl-10 ${!editing ? 'bg-muted/50 border-transparent' : ''}`} />
                    </div>
                  </div>
                </div>

                {editing && (
                  <div className="flex gap-3 pt-4 border-t border-border mt-6">
                    <button type="button" onClick={() => setEditing(false)}
                            className="px-6 py-2.5 rounded-full border border-border text-sm font-semibold hover:bg-accent transition-colors">
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary px-6 py-2.5 rounded-full text-sm font-semibold">
                      Save Changes
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
