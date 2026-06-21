import { Link } from "react-router-dom";
import { Search, Shield, Heart, Zap, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight text-center">About PG Connect</h1>
          <p className="text-xl text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            We're on a mission to make finding safe, affordable, and comfortable PG accommodations easier than ever.
          </p>

          <div className="rounded-3xl overflow-hidden mb-16 h-80 relative">
            <img src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&auto=format&fit=crop" alt="Team" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="text-center text-white p-6">
                <h2 className="text-3xl font-bold mb-2">Our Story</h2>
                <p className="max-w-lg mx-auto">Founded in 2024, PG Connect was born out of the frustration of dealing with brokers and fake listings. We wanted a transparent platform for students and young professionals.</p>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-8 mb-16">
            <div className="bg-card p-6 rounded-2xl border border-border">
              <Shield className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Verified Listings</h3>
              <p className="text-muted-foreground">Every property on our platform is physically verified by our team. No more surprises when you move in.</p>
            </div>
            <div className="bg-card p-6 rounded-2xl border border-border">
              <Heart className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Zero Brokerage</h3>
              <p className="text-muted-foreground">We connect you directly with property owners. Save money by paying zero brokerage fees.</p>
            </div>
            <div className="bg-card p-6 rounded-2xl border border-border">
              <Zap className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Instant Booking</h3>
              <p className="text-muted-foreground">Schedule visits or book your bed instantly through our platform. A hassle-free process from start to finish.</p>
            </div>
            <div className="bg-card p-6 rounded-2xl border border-border">
              <MapPin className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-bold mb-2">Pan India Reach</h3>
              <p className="text-muted-foreground">Starting in Pune, we are rapidly expanding to all major educational and IT hubs across India.</p>
            </div>
          </div>

          <div className="text-center bg-primary/5 rounded-3xl p-10 border border-primary/20">
            <h2 className="text-2xl font-bold mb-4">Ready to find your next home?</h2>
            <Link to="/properties" className="btn-primary px-8 py-3 rounded-full font-bold inline-block">
              Browse Properties
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
