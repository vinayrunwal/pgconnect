import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Heart, Calendar, User, LogOut,
  Building2, MapPin, Star, CheckCircle2, Search, ArrowRight,
  Clock, XCircle
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { propertiesAPI, MOCK_PROPERTIES } from "@/lib/api";
import { toast } from "sonner";

// ---- Tenant Sidebar ----
export const TenantSidebar = ({ active }: { active: string }) => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const links = [
    { label: "Dashboard", icon: LayoutDashboard, href: "/tenant/dashboard" },
    { label: "My Bookings", icon: Heart, href: "/tenant/bookings" },
    { label: "Appointments", icon: Calendar, href: "/tenant/appointments" },
    { label: "Profile", icon: User, href: "/tenant/profile" },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-card border-r border-border min-h-screen fixed top-0 left-0 z-30">
      <div className="p-5 border-b border-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
            <HomeIcon className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-base text-gradient">PG Connect</span>
        </Link>
      </div>
      <div className="p-4 flex-1">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-3">Tenant Panel</p>
        <nav className="space-y-1">
          {links.map(l => (
            <Link key={l.label} to={l.href}
                  className={`sidebar-link ${active === l.label ? "active" : ""}`}>
              <l.icon className="w-4 h-4" />
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
               style={{ background: "var(--gradient-primary)" }}>
            {user?.name?.charAt(0) || "T"}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={async () => { await signOut(); navigate("/"); toast.success("Logged out"); }}
                className="sidebar-link w-full text-destructive hover:text-destructive hover:bg-destructive/5">
          <LogOut className="w-4 h-4" /> Log out
        </button>
      </div>
    </aside>
  );
};

const HomeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
);

export default function TenantDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [availablePGs, setAvailablePGs] = useState<any[]>([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);

  // Mock data for dashboard
  const upcomingRent = { amount: 12500, date: "5th July", property: "Sunshine Residency" };
  const activeBooking = {
    id: "BK1029", property: "Sunshine Residency", location: "Kothrud, Pune",
    moveIn: "2024-07-01", rent: 12500, status: "confirmed",
    image: MOCK_PROPERTIES[0].image_url
  };

  useEffect(() => {
    const loadAvailablePGs = async () => {
      try {
        const properties = await propertiesAPI.getAll();
        setAvailablePGs(properties.slice(0, 3));
      } catch (error) {
        console.error("Failed to load tenant properties:", error);
        setAvailablePGs([]);
      } finally {
        setPropertiesLoading(false);
      }
    };

    loadAvailablePGs();
  }, []);

  return (
    <div className="min-h-screen bg-background flex">
      <TenantSidebar active="Dashboard" />

      <main className="flex-1 lg:ml-64 min-h-screen">
        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-20 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
              <HomeIcon className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-sm text-gradient">PG Connect</span>
          </Link>
        </div>

        <div className="p-6 lg:p-8 max-w-5xl">
          {/* Welcome */}
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Hello, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="text-muted-foreground mt-1">Welcome back to your tenant portal</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Quick Action: Search */}
            <div className="bg-[linear-gradient(135deg,var(--primary)_0%,#E31C5F_100%)] rounded-2xl p-6 text-white col-span-1 md:col-span-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full translate-x-1/3 -translate-y-1/3 blur-xl" />
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-2">Looking for a new PG?</h3>
                <p className="text-white/80 text-sm mb-6 max-w-sm">Search through 5000+ verified PGs across Pune. Filter by budget, gender, and amenities.</p>
                <button onClick={() => navigate("/properties")}
                        className="bg-white text-primary px-5 py-2.5 rounded-full text-sm font-bold shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2">
                  <Search className="w-4 h-4" /> Start Searching
                </button>
              </div>
            </div>

            {/* Upcoming Rent Reminder */}
            <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-amber-600" />
                </div>
                <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">Due in 5 days</span>
              </div>
              <p className="text-sm font-semibold text-muted-foreground mb-1">Upcoming Rent</p>
              <p className="text-2xl font-extrabold mb-1">₹{upcomingRent.amount.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">For {upcomingRent.property}</p>
              <button className="w-full mt-4 py-2.5 rounded-xl border border-border text-sm font-semibold hover:border-foreground/40 transition-colors">
                Pay Now
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Active Booking */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Active Booking</h2>
                <Link to="/tenant/bookings" className="text-sm text-primary font-semibold hover:underline flex items-center gap-1">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <div className="bg-card rounded-2xl border border-border p-5 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border">
                  <div className="w-20 h-16 rounded-xl overflow-hidden img-zoom flex-shrink-0">
                    <img src={activeBooking.image} alt="PG" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-bold truncate">{activeBooking.property}</h3>
                      <span className="badge-success">Confirmed</span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {activeBooking.location}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Move-in Date</p>
                    <p className="font-semibold text-sm">{activeBooking.moveIn}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Monthly Rent</p>
                    <p className="font-semibold text-sm">₹{activeBooking.rent.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Available PGs */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Available Properties</h2>
                <span className="text-sm text-muted-foreground font-medium">{availablePGs.length} listed</span>
              </div>
              <div className="bg-card rounded-2xl border border-border divide-y divide-border">
                {propertiesLoading ? (
                  <div className="p-4 text-sm text-muted-foreground">Loading properties...</div>
                ) : availablePGs.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground">No properties listed yet.</div>
                ) : availablePGs.map(p => (
                  <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-accent/50 transition-colors group cursor-pointer"
                       onClick={() => navigate(`/property/${p.id}`)}>
                    <div className="w-16 h-12 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">{p.name}</h3>
                      <p className="text-xs text-muted-foreground">{p.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">₹{p.price_per_month.toLocaleString()}</p>
                      <div className="flex items-center justify-end gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-semibold">{p.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
