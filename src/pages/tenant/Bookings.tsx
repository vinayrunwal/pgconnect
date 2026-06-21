import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Building2, CheckCircle2, Clock, XCircle, Search } from "lucide-react";
import { TenantSidebar } from "./Dashboard";
import { bookingsAPI, MOCK_PROPERTIES } from "@/lib/api";

const statusBadge = (s: string) =>
  s === "confirmed" ? <span className="badge-success"><CheckCircle2 className="w-3 h-3 mr-1" /> Confirmed</span>
  : s === "pending" ? <span className="badge-warning"><Clock className="w-3 h-3 mr-1" /> Pending</span>
  : <span className="badge-danger"><XCircle className="w-3 h-3 mr-1" /> Cancelled</span>;

export default function TenantBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsAPI.getMyBookings().then(b => {
      // adding some mock past/pending bookings for UI demonstration
      setBookings([
        ...b,
        { id: "bk2", property_name: "Green Valley PG", location: "Hinjewadi, Pune", status: "pending", move_in_date: "2024-08-15", rent: 11000, image: MOCK_PROPERTIES[1].image_url },
        { id: "bk3", property_name: "Royal Suites", location: "Baner, Pune", status: "cancelled", move_in_date: "2024-01-10", rent: 15000, image: MOCK_PROPERTIES[4].image_url }
      ]);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-background flex">
      <TenantSidebar active="My Bookings" />

      <main className="flex-1 lg:ml-64 min-h-screen">
        <div className="lg:hidden sticky top-0 z-20 bg-card border-b border-border px-4 py-3">
          <span className="font-bold text-sm text-gradient">PG Connect</span>
        </div>

        <div className="p-6 lg:p-8 max-w-5xl">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">My Bookings</h1>
            <p className="text-muted-foreground">Manage your past and upcoming PG bookings.</p>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-32 bg-muted animate-pulse rounded-2xl" />)}
            </div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-2xl border border-border">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-bold mb-2">No bookings yet</h3>
              <p className="text-muted-foreground mb-6">You haven't booked any PG accommodations yet.</p>
              <Link to="/properties" className="btn-primary px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2">
                <Search className="w-4 h-4" /> Browse PGs
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map(b => (
                <div key={b.id} className="bg-card border border-border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row gap-5 hover:shadow-md transition-shadow">
                  <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden flex-shrink-0">
                    <img src={b.image} alt={b.property_name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-lg">{b.property_name}</h3>
                        {statusBadge(b.status)}
                      </div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1.5 mb-4">
                        <MapPin className="w-4 h-4" /> {b.location}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-x-8 gap-y-3 pt-4 border-t border-border">
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">Move-in Date</p>
                        <p className="font-semibold text-sm">{new Date(b.move_in_date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">Rent</p>
                        <p className="font-semibold text-sm">₹{b.rent.toLocaleString()}/mo</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">Booking ID</p>
                        <p className="font-semibold text-sm font-mono">{b.id}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
