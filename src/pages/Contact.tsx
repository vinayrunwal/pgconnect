import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

export default function Contact() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Message sent successfully! We'll get back to you soon.");
      (e.target as HTMLFormElement).reset();
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            
            {/* Left side info */}
            <div>
              <h1 className="text-4xl font-extrabold mb-4 tracking-tight">Get in touch</h1>
              <p className="text-muted-foreground mb-8 text-lg">
                Have questions about finding a PG, listing your property, or just want to say hi? We'd love to hear from you.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Our Office</h3>
                    <p className="text-muted-foreground">123 Tech Park, Hinjewadi Phase 1<br/>Pune, Maharashtra 411057</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Phone</h3>
                    <p className="text-muted-foreground">+91 98765 43210</p>
                    <p className="text-sm text-muted-foreground mt-1">Mon-Fri from 9am to 6pm</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Email</h3>
                    <p className="text-muted-foreground">support@pgconnect.com</p>
                    <p className="text-sm text-muted-foreground mt-1">We usually respond within 24 hours</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side form */}
            <div className="bg-card border border-border p-8 rounded-3xl shadow-lg">
              <h2 className="text-2xl font-bold mb-6">Send us a message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-semibold mb-1.5">First Name</label>
                    <input type="text" className="pg-input" required />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-semibold mb-1.5">Last Name</label>
                    <input type="text" className="pg-input" required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Email</label>
                  <input type="email" className="pg-input" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5">Message</label>
                  <textarea className="pg-input min-h-[120px] resize-y" required></textarea>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 mt-2">
                  {loading ? "Sending..." : <><Send className="w-4 h-4" /> Send Message</>}
                </button>
              </form>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
