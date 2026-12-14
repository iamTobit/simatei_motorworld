import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarClock,
  Car,
  Cookie,
  FileText,
  Heart,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Scale,
  ShieldCheck,
  Tag,
  User2,
  UserPlus,
} from "lucide-react";
import { CookieConsent, openCookiePreferences } from "@/components/common/CookieConsent";
import { LegalDialog, openLegalDialog } from "@/components/common/LegalDialog";
import { Chatbot } from "@/components/common/Chatbot";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/auth";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import companyLogo from "@/assets/company-logo.jpeg";

const navLinks = [
  { to: "/", label: "Home", icon: Home },
  { to: "/cars", label: "Inventory", icon: Car },
  { to: "/sell", label: "Sell", icon: Tag },
] as const;

function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="Simatei Motorworld home">
      <img
        src={companyLogo}
        alt="Simatei Motorworld"
        className="h-9 sm:h-11 w-auto max-w-[140px] sm:max-w-[200px] object-contain"
      />
    </Link>
  );
}

function AccountMenu() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    await signOut();
    queryClient.clear();
    toast.success("You have been signed out");
    void navigate({ to: "/", replace: true });
  }

  if (!user) return null;

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex gap-1.5">
        <Link to={isAdmin ? "/admin" : "/sell/cars"}>
          <LayoutDashboard className="size-3.5" aria-hidden="true" />
          <span>{isAdmin ? "Admin" : "Dashboard"}</span>
        </Link>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="sm" className="gap-1.5 px-2.5 sm:px-3">
            <User2 className="size-4 shrink-0" aria-hidden="true" />
            <span className="max-w-[84px] sm:max-w-28 truncate">{user.name}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/account">
              <User2 className="size-4" aria-hidden="true" /> My account
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/account/favourites">
              <Heart className="size-4" aria-hidden="true" /> Favourites
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/account/enquiries">
              <MessageSquare className="size-4" aria-hidden="true" /> Enquiries
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/account/test-drives">
              <CalendarClock className="size-4" aria-hidden="true" /> Test drives
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/sell/cars">
              <LayoutDashboard className="size-4" aria-hidden="true" /> Seller dashboard
            </Link>
          </DropdownMenuItem>
          {isAdmin ? (
            <DropdownMenuItem asChild>
              <Link to="/admin">
                <ShieldCheck className="size-4" aria-hidden="true" /> Admin dashboard
              </Link>
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => void handleSignOut()}>
            <LogOut className="size-4" aria-hidden="true" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const { isAuthenticated, isReady, isAdmin, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleMobileSignOut() {
    setMobileOpen(false);
    await queryClient.cancelQueries();
    await signOut();
    queryClient.clear();
    toast.success("You have been signed out");
    void navigate({ to: "/", replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 lg:px-8">
          <Brand />

          <nav aria-label="Main" className="hidden items-center gap-2 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: link.to === "/" }}
                activeProps={{ className: "bg-primary/10 text-primary font-semibold" }}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {isReady && isAuthenticated ? (
              <AccountMenu />
            ) : isReady ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Button asChild variant="outline" size="sm" className="h-9 px-2.5 sm:px-3.5 text-xs sm:text-sm">
                  <Link to="/login" className="gap-1.5">
                    <LogIn className="size-3.5 sm:hidden" aria-hidden="true" />
                    <span>Sign in</span>
                  </Link>
                </Button>
                <Button asChild size="sm" className="hidden sm:inline-flex h-9 px-3.5">
                  <Link to="/register">Create account</Link>
                </Button>
              </div>
            ) : null}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="size-9 md:hidden" aria-label="Open menu">
                  <Menu className="size-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[min(86vw,19rem)] p-6 flex flex-col">
                <SheetTitle className="mb-4">Navigation</SheetTitle>
                <div className="flex flex-1 flex-col gap-1 overflow-y-auto">
                  {navLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      activeOptions={{ exact: link.to === "/" }}
                      activeProps={{ className: "bg-primary/10 text-primary font-semibold" }}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent flex items-center gap-2.5 transition-colors"
                    >
                      <link.icon className="size-4 shrink-0" aria-hidden="true" />
                      <span>{link.label}</span>
                    </Link>
                  ))}

                  <div className="my-2 border-t border-border" />

                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/sell/cars"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent flex items-center gap-2.5"
                      >
                        <LayoutDashboard className="size-4 text-primary" aria-hidden="true" />
                        Seller dashboard
                      </Link>
                      {isAdmin ? (
                        <Link
                          to="/admin"
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent flex items-center gap-2.5"
                        >
                          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                          Admin dashboard
                        </Link>
                      ) : null}
                      <Link
                        to="/account"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent flex items-center gap-2.5"
                      >
                        <User2 className="size-4" aria-hidden="true" />
                        My account
                      </Link>
                      <Link
                        to="/account/favourites"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent flex items-center gap-2.5"
                      >
                        <Heart className="size-4" aria-hidden="true" />
                        Favourites
                      </Link>
                      <Link
                        to="/account/enquiries"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent flex items-center gap-2.5"
                      >
                        <MessageSquare className="size-4" aria-hidden="true" />
                        Enquiries
                      </Link>
                      <Link
                        to="/account/test-drives"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent flex items-center gap-2.5"
                      >
                        <CalendarClock className="size-4" aria-hidden="true" />
                        Test drives
                      </Link>

                      <div className="my-2 border-t border-border" />
                      <button
                        type="button"
                        onClick={() => void handleMobileSignOut()}
                        className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10 flex items-center gap-2.5 cursor-pointer"
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        Sign out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent flex items-center gap-2.5"
                      >
                        <LogIn className="size-4" aria-hidden="true" />
                        Sign in
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-3 py-2.5 text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2.5 mt-1"
                      >
                        <UserPlus className="size-4" aria-hidden="true" />
                        Create account
                      </Link>
                    </>
                  )}
                </div>

                <div className="mt-4 border-t border-border pt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openLegalDialog("privacy");
                    }}
                    className="hover:text-foreground cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  <span>·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openLegalDialog("terms");
                    }}
                    className="hover:text-foreground cursor-pointer"
                  >
                    Terms
                  </button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border bg-card/50">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-1.5">
              <Brand />
              <p className="text-xs text-muted-foreground">
                Kenya&apos;s verified automotive marketplace. Transparent KES pricing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-foreground">Admin Hotline:</span>
                <a
                  href="tel:+254740892332"
                  className="hover:text-primary font-mono font-bold transition-colors"
                >
                  +254 740 892 332
                </a>
              </div>
              <span aria-hidden="true">•</span>
              <a
                href="https://wa.me/254740892332?text=Hi%20Simatei%20Admin%2C%20I%20have%20an%20enquiry%20regarding%20vehicles%20on%20Simatei%20Motorworld."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
              >
                <MessageSquare className="size-3.5" aria-hidden="true" />
                <span>WhatsApp Admin</span>
              </a>
            </div>

            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-muted-foreground"
            >
              <Link to="/cars" className="hover:text-foreground">
                Inventory
              </Link>
              <Link to="/sell" className="hover:text-foreground">
                Sell a vehicle
              </Link>
              <button
                type="button"
                onClick={() => openLegalDialog("privacy")}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
              >
                <Scale className="size-3.5" aria-hidden="true" />
                <span>Privacy Policy</span>
              </button>
              <button
                type="button"
                onClick={() => openLegalDialog("terms")}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
              >
                <FileText className="size-3.5" aria-hidden="true" />
                <span>Terms</span>
              </button>
              <button
                type="button"
                onClick={openCookiePreferences}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
              >
                <Cookie className="size-3.5" aria-hidden="true" />
                <span>Cookies</span>
              </button>
            </nav>
          </div>

          <div className="mt-6 border-t border-border/60 pt-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-[11px] text-muted-foreground">
            <span>© {new Date().getFullYear()} Simatei Motorworld Kenya. All rights reserved.</span>
            <span>Compliant with Kenya&apos;s Data Protection Act, 2019 (Cap. 411C).</span>
          </div>
        </div>
      </footer>

      <LegalDialog />
      <CookieConsent />
      <Chatbot />
    </div>
  );
}
