import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, Globe, ChevronDown, Home, LayoutDashboard, User, LogOut, Heart, Building2, Plus } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, userRole, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const userInitial = user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U";

  const navLinks = [
    { label: "Properties", href: "/properties" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const isTransparent = isHome && !scrolled && !mobileOpen;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? "bg-transparent"
          : "bg-white/95 dark:bg-neutral-950/95 backdrop-blur-xl border-b border-border/60"
      }`}
      style={!isTransparent ? { boxShadow: "0 1px 4px rgba(0,0,0,0.08)" } : {}}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                 style={{ background: "var(--gradient-primary)" }}>
              <Home className="w-4 h-4 text-white" />
            </div>
            <span
              className={`text-xl font-bold tracking-tight transition-colors ${
                isTransparent ? "text-white" : "text-gradient"
              }`}
            >
              PG Connect
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/10 ${
                  isTransparent
                    ? "text-white/90 hover:text-white hover:bg-white/15"
                    : location.pathname === link.href
                    ? "text-primary font-semibold"
                    : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* List your PG */}
            {(!user || userRole === "owner") && (
              <Link
                to={user ? "/owner/list-property" : "/signup?role=owner"}
                className={`hidden md:flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-full transition-all duration-200 ${
                  isTransparent
                    ? "text-white hover:bg-white/15"
                    : "text-foreground hover:bg-accent"
                }`}
              >
                <Plus className="w-4 h-4" />
                List your PG
              </Link>
            )}

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className={`flex items-center gap-2 px-2 py-1.5 rounded-full border transition-all duration-200 hover:shadow-md ${
                    isTransparent
                      ? "border-white/40 hover:bg-white/10"
                      : "border-border bg-white dark:bg-card hover:border-border/80"
                  }`}>
                    <Menu className={`w-4 h-4 ${isTransparent ? "text-white" : "text-foreground"}`} />
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                         style={{ background: "var(--gradient-primary)" }}>
                      {userInitial}
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 mt-1 rounded-2xl border border-border/60 shadow-xl">
                  <div className="px-3 py-2.5 border-b border-border/50">
                    <p className="text-sm font-semibold truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  {userRole === "tenant" && (
                    <>
                      <DropdownMenuItem asChild className="mt-1">
                        <Link to="/tenant/dashboard" className="flex items-center gap-2 cursor-pointer">
                          <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/tenant/bookings" className="flex items-center gap-2 cursor-pointer">
                          <Heart className="w-4 h-4" /> My Bookings
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/tenant/profile" className="flex items-center gap-2 cursor-pointer">
                          <User className="w-4 h-4" /> Profile
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  {userRole === "owner" && (
                    <>
                      <DropdownMenuItem asChild className="mt-1">
                        <Link to="/owner/dashboard" className="flex items-center gap-2 cursor-pointer">
                          <Building2 className="w-4 h-4" /> Dashboard
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to="/owner/list-property" className="flex items-center gap-2 cursor-pointer">
                          <Plus className="w-4 h-4" /> List Property
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive gap-2 cursor-pointer">
                    <LogOut className="w-4 h-4" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className={`flex items-center gap-2 px-2 py-1.5 rounded-full border transition-all duration-200 hover:shadow-md ${
                    isTransparent
                      ? "border-white/40 hover:bg-white/10"
                      : "border-border bg-white dark:bg-card hover:border-border/80"
                  }`}>
                    <Menu className={`w-4 h-4 ${isTransparent ? "text-white" : "text-foreground"}`} />
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 mt-1 rounded-2xl border border-border/60 shadow-xl">
                  <DropdownMenuItem asChild>
                    <Link to="/login" className="cursor-pointer font-semibold">Log in</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/signup" className="cursor-pointer">Sign up</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/signup?role=owner" className="cursor-pointer">List your PG</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/about" className="cursor-pointer">About</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Mobile menu button */}
            <button
              className={`md:hidden p-2 rounded-xl transition-colors ${
                isTransparent ? "text-white hover:bg-white/15" : "text-foreground hover:bg-accent"
              }`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border/50 bg-white dark:bg-card pb-4 animate-fade-in">
            <nav className="flex flex-col pt-3 gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 text-sm font-medium hover:bg-accent rounded-xl mx-2 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-border/50 mt-2 pt-3 mx-2 flex flex-col gap-1">
                {user ? (
                  <>
                    <div className="px-4 py-2">
                      <p className="text-sm font-semibold">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <Link to={userRole === "owner" ? "/owner/dashboard" : "/tenant/dashboard"}
                          onClick={() => setMobileOpen(false)}
                          className="px-4 py-3 text-sm hover:bg-accent rounded-xl flex items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" /> Dashboard
                    </Link>
                    <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                            className="px-4 py-3 text-sm text-destructive hover:bg-accent rounded-xl text-left flex items-center gap-2">
                      <LogOut className="w-4 h-4" /> Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)}
                          className="px-4 py-3 text-sm font-semibold hover:bg-accent rounded-xl">
                      Log in
                    </Link>
                    <Link to="/signup" onClick={() => setMobileOpen(false)}
                          className="px-4 py-3 text-sm hover:bg-accent rounded-xl">
                      Sign up
                    </Link>
                    <Link to="/signup?role=owner" onClick={() => setMobileOpen(false)}
                          className="px-4 py-3 text-sm hover:bg-accent rounded-xl">
                      List your PG
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
