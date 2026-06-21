import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Home, ArrowLeft, Building2, User, Users } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export default function SignUp() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [role, setRole] = useState<"tenant" | "owner">(
    (searchParams.get("role") as "tenant" | "owner") || "tenant"
  );
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error("Passwords don't match"); return; }
    if (form.password.length < 6) { toast.error("Password must be at least 6 characters"); return; }

    setLoading(true);
    try {
      await signUp({ ...form, role });
      toast.success("Account created! Welcome to PG Connect 🎉");
      setTimeout(() => {
        navigate(role === "owner" ? "/owner/dashboard" : "/tenant/dashboard");
      }, 500);
    } catch (e: any) {
      toast.error(e.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden"
           style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)" }}>
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80"
            alt="PG room"
            className="w-full h-full object-cover opacity-15"
          />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
              <Home className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-xl">PG Connect</span>
          </Link>
          <div>
            <h2 className="text-4xl font-extrabold text-white mb-4 leading-tight">
              Start your journey<br />with PG Connect
            </h2>
            <div className="space-y-4">
              {[
                { icon: "🔍", text: "Browse 5,000+ verified PG listings" },
                { icon: "💬", text: "Chat directly with owners — no broker" },
                { icon: "🏠", text: "Move in stress-free with our support" },
              ].map(item => (
                <div key={item.text} className="flex items-center gap-3">
                  <span className="text-xl">{item.icon}</span>
                  <p className="text-white/80 text-sm">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-4 text-white/50 text-xs">
            <span>10,000+ Happy Tenants</span>
            <span>·</span>
            <span>500+ Verified Owners</span>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-12 bg-background overflow-y-auto">
        <div className="max-w-md w-full mx-auto">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-gradient">PG Connect</span>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="text-3xl font-extrabold mb-1">Create your account</h1>
            <p className="text-muted-foreground mb-6">Join thousands finding their perfect PG</p>

            {/* Role selection */}
            <div className="mb-6">
              <p className="text-sm font-semibold mb-2">I want to</p>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { value: "tenant", label: "Find a PG", desc: "I'm looking for accommodation", icon: User },
                  { value: "owner", label: "List my PG", desc: "I own/manage a property", icon: Building2 },
                ] as const).map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`flex flex-col items-center text-center p-4 rounded-2xl border-2 transition-all duration-200 ${
                      role === opt.value
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-foreground/40"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${
                      role === opt.value ? "bg-primary/10" : "bg-muted"
                    }`}>
                      <opt.icon className={`w-5 h-5 ${role === opt.value ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <p className="font-semibold text-sm">{opt.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label htmlFor="name" className="block text-sm font-semibold mb-1.5">Full name</label>
                  <input id="name" type="text" placeholder="Aryan Mehta" value={form.name}
                         onChange={e => setForm({ ...form, name: e.target.value })}
                         className="pg-input" required />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="signup-email" className="block text-sm font-semibold mb-1.5">Email</label>
                  <input id="signup-email" type="email" placeholder="you@example.com" value={form.email}
                         onChange={e => setForm({ ...form, email: e.target.value })}
                         className="pg-input" required />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="phone" className="block text-sm font-semibold mb-1.5">Phone</label>
                  <input id="phone" type="tel" placeholder="+91 98765 43210" value={form.phone}
                         onChange={e => setForm({ ...form, phone: e.target.value })}
                         className="pg-input" required />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="signup-password" className="block text-sm font-semibold mb-1.5">Password</label>
                  <div className="relative">
                    <input id="signup-password" type={showPassword ? "text" : "password"}
                           placeholder="Min. 6 characters" value={form.password}
                           onChange={e => setForm({ ...form, password: e.target.value })}
                           className="pg-input pr-11" required minLength={6} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="confirm-password" className="block text-sm font-semibold mb-1.5">Confirm password</label>
                  <input id="confirm-password" type="password" placeholder="Re-enter password" value={form.confirmPassword}
                         onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                         className="pg-input" required />
                </div>
              </div>

              <button type="submit" disabled={loading}
                      className="btn-primary w-full py-3.5 rounded-xl text-sm font-bold mt-2">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </span>
                ) : `Create ${role === "owner" ? "Owner" : ""} Account`}
              </button>
            </form>

            <p className="text-center text-xs text-muted-foreground mt-4">
              By creating an account, you agree to our{" "}
              <Link to="/contact" className="underline hover:text-foreground">Terms</Link>
              {" "}and{" "}
              <Link to="/contact" className="underline hover:text-foreground">Privacy Policy</Link>
            </p>

            <div className="divider-text my-5">already have an account?</div>

            <Link to="/login"
                  className="block text-center py-3 rounded-xl border-2 border-foreground text-sm font-bold hover:bg-accent transition-colors">
              Sign in instead
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
