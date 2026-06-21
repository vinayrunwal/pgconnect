import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Home, Plus, Bell, LogOut, Building2, Users, DollarSign,
  TrendingUp, Eye, Edit, Trash2, BarChart3, CheckCircle2,
  Clock, XCircle, Settings, ChevronRight, Star, ArrowUpRight
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { propertiesAPI } from "@/lib/api";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

// ---- Sidebar ----
const Sidebar = ({ active }: { active: string }) => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const links = [
    { label: "Overview", icon: BarChart3, href: "/owner/dashboard" },
    { label: "List Property", icon: Plus, href: "/owner/list-property" },
    { label: "Browse PGs", icon: Home, href: "/properties" },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-card border-r border-border min-h-screen fixed top-0 left-0 z-30">
      <div className="p-5 border-b border-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
            <Building2 className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-base text-gradient">PG Connect</span>
        </Link>
      </div>
      <div className="p-4 flex-1">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-3">Owner Panel</p>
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
            {user?.name?.charAt(0) || "O"}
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

// ---- Revenue chart data ----
const revenueData = [
  { month: "Jan", revenue: 4.2, occupancy: 88 },
  { month: "Feb", revenue: 4.8, occupancy: 92 },
  { month: "Mar", revenue: 5.1, occupancy: 95 },
  { month: "Apr", revenue: 4.9, occupancy: 90 },
  { month: "May", revenue: 5.4, occupancy: 96 },
  { month: "Jun", revenue: 5.8, occupancy: 98 },
];

const recentBookings = [
  { tenant: "Aryan Mehta", property: "Sunshine Residency", room: "Single", date: "Today", status: "confirmed" },
  { tenant: "Priya Sharma", property: "Green Valley PG", room: "Double", date: "Yesterday", status: "pending" },
  { tenant: "Rohit Kumar", property: "Royal Suites", room: "Triple", date: "2 days ago", status: "confirmed" },
  { tenant: "Ananya Singh", property: "Sunshine Residency", room: "Single", date: "3 days ago", status: "cancelled" },
];

export default function OwnerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    const loadProperties = async () => {
      try {
        const data = await propertiesAPI.getMyProperties();
        setProperties(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Failed to load properties:', error);
        toast.error('Failed to load your properties');
      } finally {
        setLoading(false);
      }
    };
    loadProperties();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return;
    setDeleting(id);
    try {
      await propertiesAPI.delete(id);
      setProperties(properties.filter(p => p.id !== id));
      toast.success('Property deleted successfully');
    } catch (error) {
      toast.error('Failed to delete property');
    } finally {
      setDeleting(null);
    }
  };

  const displayProperties = properties;
  const totalRooms = displayProperties.reduce((sum, property) => (
    sum + (property.rooms?.reduce((roomSum: number, room: any) => roomSum + (room.total_beds || room.available_count || 0), 0) || 0)
  ), 0);
  const availableBeds = displayProperties.reduce((sum, property) => (
    sum + (property.rooms?.reduce((roomSum: number, room: any) => roomSum + (room.available_count || 0), 0) || 0)
  ), 0);
  const occupiedBeds = Math.max(totalRooms - availableBeds, 0);
  const monthlyRevenue = displayProperties.reduce((sum, property) => sum + (property.price_per_month || 0), 0);

  const stats = [
    { icon: Building2, label: "Total Properties", value: displayProperties.length.toString(), change: "+1 this month", positive: true, color: "text-blue-600", bg: "bg-blue-50" },
    { icon: Users, label: "Active Tenants", value: occupiedBeds.toString(), change: totalRooms ? `${Math.round((occupiedBeds / totalRooms) * 100)}% occupancy` : "No rooms yet", positive: true, color: "text-emerald-600", bg: "bg-emerald-50" },
    { icon: DollarSign, label: "Monthly Revenue", value: `₹${monthlyRevenue.toLocaleString()}`, change: "Starting rent total", positive: true, color: "text-primary", bg: "bg-primary/10" },
    { icon: Star, label: "Avg. Rating", value: displayProperties.length ? (displayProperties.reduce((sum, p) => sum + (p.rating || 0), 0) / displayProperties.length).toFixed(1) : "0.0", change: "From listed PGs", positive: true, color: "text-amber-600", bg: "bg-amber-50" },
  ];

  const statusBadge = (s: string) =>
    s === "confirmed" ? <span className="badge-success">Confirmed</span>
    : s === "pending" ? <span className="badge-warning">Pending</span>
    : <span className="badge-danger">Cancelled</span>;

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar active="Overview" />

      <main className="flex-1 lg:ml-64 min-h-screen">
        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-20 bg-card border-b border-border px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
              <Building2 className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-sm text-gradient">PG Connect</span>
          </Link>
          <Link to="/owner/list-property">
            <button className="btn-primary px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Add PG
            </button>
          </Link>
        </div>

        <div className="p-6 lg:p-8 max-w-7xl">
          {/* Welcome */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Welcome back, {user?.name?.split(" ")[0]} 👋
              </h1>
              <p className="text-muted-foreground mt-1">Here's your property portfolio overview</p>
            </div>
            <Link to="/owner/list-property"
                  className="hidden lg:flex btn-primary px-5 py-2.5 rounded-full text-sm font-semibold items-center gap-2">
              <Plus className="w-4 h-4" /> List New PG
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s, i) => (
              <motion.div key={s.label}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="bg-card rounded-2xl border border-border p-5 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.bg}`}>
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <span className={`text-xs font-medium flex items-center gap-0.5 ${s.positive ? "text-emerald-600" : "text-destructive"}`}>
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>
                <p className="text-2xl font-extrabold mb-0.5">{s.value}</p>
                <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                <p className="text-xs text-emerald-600 font-medium mt-1">{s.change}</p>
              </motion.div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Revenue chart */}
            <div className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold">Monthly Revenue</h3>
                  <p className="text-xs text-muted-foreground">Last 6 months (in Lakhs)</p>
                </div>
                <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-1 rounded-full">+12% ↑</span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={revenueData} barSize={28}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis hide />
                  <Tooltip
                    formatter={(v: any) => [`₹${v}L`, "Revenue"]}
                    contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", fontSize: "12px" }}
                  />
                  <Bar dataKey="revenue" fill="#FF385C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Occupancy chart */}
            <div className="bg-card rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold">Occupancy Rate</h3>
                  <p className="text-xs text-muted-foreground">Last 6 months (%)</p>
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2.5 py-1 rounded-full">98% peak</span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={revenueData}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                  <YAxis domain={[80, 100]} hide />
                  <Tooltip
                    formatter={(v: any) => [`${v}%`, "Occupancy"]}
                    contentStyle={{ borderRadius: "12px", border: "1px solid hsl(var(--border))", fontSize: "12px" }}
                  />
                  <Line type="monotone" dataKey="occupancy" stroke="#FF385C" strokeWidth={2.5}
                        dot={{ fill: "#FF385C", strokeWidth: 2, r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Properties List */}
          <div className="bg-card rounded-2xl border border-border mb-8">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-bold">Your Properties</h3>
              <Link to="/owner/list-property"
                    className="text-sm text-primary font-semibold hover:underline flex items-center gap-1">
                Add new <Plus className="w-3.5 h-3.5" />
              </Link>
            </div>
            {loading ? (
              <div className="p-8 text-center text-muted-foreground">Loading your properties...</div>
            ) : displayProperties.length === 0 ? (
              <div className="p-8 text-center">
                <Building2 className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No properties yet. Start by listing your first PG!</p>
                <Link to="/owner/list-property"
                      className="btn-primary px-4 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-2">
                  <Plus className="w-4 h-4" /> List Your First Property
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {displayProperties.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-accent/50 transition-colors">
                    <div className="w-16 h-12 rounded-xl overflow-hidden flex-shrink-0 img-zoom">
                      <img src={p.image_url || p.img || "https://via.placeholder.com/64x48"} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.location} · {p.rooms?.length || 0} room type{p.rooms?.length === 1 ? "" : "s"}
                      </p>
                    </div>
                    <div className="hidden sm:block text-right">
                      <p className="font-bold text-sm">₹{(p.price_per_month || 0).toLocaleString()}/mo</p>
                      <div className="flex items-center justify-end gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-semibold">{p.rating}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => navigate(`/property/${p.id}`)}
                              className="p-2 rounded-lg hover:bg-muted transition-colors" title="View">
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button onClick={() => navigate(`/owner/list-property?id=${p.id}`)}
                              className="p-2 rounded-lg hover:bg-muted transition-colors" title="Edit">
                        <Edit className="w-4 h-4 text-muted-foreground" />
                      </button>
                      <button onClick={() => handleDelete(p.id)}
                              disabled={deleting === p.id}
                              className="p-2 rounded-lg hover:bg-destructive/10 transition-colors disabled:opacity-50" title="Delete">
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Bookings */}
          <div className="bg-card rounded-2xl border border-border">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h3 className="font-bold">Recent Bookings</h3>
              <span className="text-xs text-muted-foreground">{recentBookings.length} total</span>
            </div>
            <div className="divide-y divide-border">
              {recentBookings.map((b, i) => (
                <div key={i} className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                         style={{ background: "var(--gradient-primary)" }}>
                      {b.tenant.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{b.tenant}</p>
                      <p className="text-xs text-muted-foreground">{b.property} · {b.room} room</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground hidden sm:block">{b.date}</span>
                    {statusBadge(b.status)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
