import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Home, ArrowLeft, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const { signIn, userRole } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const returnTo = new URLSearchParams(window.location.search).get("returnTo");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error("Please fill all fields"); return; }
    setLoading(true);
    try {
      await signIn(form.email, form.password);
      toast.success("Welcome back!");
      const user = JSON.parse(localStorage.getItem("pg_user") || "{}");
      setTimeout(() => {
        if (returnTo) navigate(returnTo);
        else if (user.role === "owner") navigate("/owner/dashboard");
        else navigate("/tenant/dashboard");
      }, 300);
    } catch (e: any) {
      toast.error(e.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
           style={{ background: "var(--gradient-primary)" }}>
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&auto=format&fit=crop&q=80"
            alt="PG interior"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Home className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-bold text-xl">PG Connect</span>
          </Link>
          <div>
            <h2 className="text-4xl font-extrabold text-white mb-4 leading-tight">
              Your perfect PG is<br />one click away
            </h2>
            <p className="text-white/80 text-lg mb-8">
              Join 10,000+ tenants who found their ideal PG through PG Connect.
            </p>
            {/* Mini testimonial */}
            <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-5 border border-white/20">
              <p className="text-white/90 text-sm italic mb-3">"Found an amazing PG in Hinjewadi in just 2 days. The process was seamless!"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/30 flex items-center justify-center text-white text-sm font-bold">PS</div>
                <div>
                  <p className="text-white text-sm font-semibold">Priya Sharma</p>
                  <p className="text-white/60 text-xs">MBA Student, Pune</p>
                </div>
              </div>
            </div>
          </div>
          <p className="text-white/50 text-sm">© 2024 PG Connect</p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-16 bg-background">
        <div className="max-w-md w-full mx-auto">
          {/* Back button */}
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

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-extrabold mb-1">Welcome back</h1>
            <p className="text-muted-foreground mb-8">Sign in to your PG Connect account</p>

            {/* Demo hint */}
            <div className="bg-primary/8 border border-primary/20 rounded-xl p-3 mb-6 text-sm">
              <p className="font-semibold text-primary mb-1">Demo credentials</p>
              <p className="text-muted-foreground text-xs">Owner: <code className="bg-muted px-1 py-0.5 rounded">owner@pgconnect.com</code> / <code className="bg-muted px-1 py-0.5 rounded">password</code></p>
              <p className="text-muted-foreground text-xs">Tenant: <code className="bg-muted px-1 py-0.5 rounded">tenant@pgconnect.com</code> / <code className="bg-muted px-1 py-0.5 rounded">password</code></p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold mb-1.5">Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="pg-input"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-sm font-semibold">Password</label>
                  <Link to="/forgot-password" className="text-xs text-primary font-medium hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="pg-input pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 rounded-xl text-sm font-bold mt-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </span>
                ) : "Sign in"}
              </button>
            </form>

            <div className="divider-text my-6">or</div>

            <p className="text-center text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary font-semibold hover:underline">
                Create one
              </Link>
            </p>

            <p className="text-center text-sm text-muted-foreground mt-2">
              Want to list your PG?{" "}
              <Link to="/signup?role=owner" className="text-primary font-semibold hover:underline">
                Register as owner
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
