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
  Plus,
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
  { to: "/sell", label: "Sell a Car", icon: Tag },
] as const;

function Brand() {
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label="Simatei Motorworld home">
      <img
        src={companyLogo}
        alt="Simatei Motorworld"
        className="h-9 sm:h-10 w-auto max-w-[132px] sm:max-w-[185px] object-contain"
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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 border-[#E5E7EB] bg-white px-2.5 sm:px-3 text-[#111111] hover:bg-[#F6F7F9]"
        >
          <User2 className="size-4 shrink-0" aria-hidden="true" />
          <span className="max-w-[78px] sm:max-w-28 truncate font-medium">{user.name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 border-[#E5E7EB] bg-white">
        <DropdownMenuLabel className="truncate text-xs text-muted-foreground">
          {user.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/sell/cars">
            <LayoutDashboard className="size-4" aria-hidden="true" /> Seller Dashboard
          </Link>
        </DropdownMenuItem>
        {isAdmin ? (
          <DropdownMenuItem asChild>
            <Link to="/admin">
              <ShieldCheck className="size-4" aria-hidden="true" /> Admin Dashboard
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/account">
            <User2 className="size-4" aria-hidden="true" /> My Account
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
            <CalendarClock className="size-4" aria-hidden="true" /> Test Drives
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void handleSignOut()} className="text-[#DC2626]">
          <LogOut className="size-4" aria-hidden="true" /> Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
    <div className="flex min-h-screen flex-col bg-[#F6F7F9] text-[#111111]">
      <header className="sticky top-0 z-40 h-16 border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-2 px-4">
          <Brand />

          {/* Center Matte-Black Nav Links */}
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: link.to === "/" }}
                activeProps={{ className: "text-[#DC2626] font-semibold" }}
                className="text-sm font-medium text-[#111111] transition-colors hover:text-[#DC2626]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions: + List Vehicle (Red) + Account/Login */}
          <div className="flex items-center gap-2">
            <Button
              asChild
              size="sm"
              className="h-9 gap-1 rounded-lg bg-[#DC2626] px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#B91C1C]"
            >
              <Link to="/sell/cars/new">
                <Plus className="size-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">List Vehicle</span>
                <span className="sm:hidden">Sell</span>
              </Link>
            </Button>

            {isReady && isAuthenticated ? (
              <AccountMenu />
            ) : isReady ? (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 rounded-lg border-[#E5E7EB] bg-white px-2.5 sm:px-3.5 text-xs sm:text-sm font-semibold text-[#111111] hover:bg-[#F6F7F9]"
              >
                <Link to="/login">
                  <LogIn className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Login</span>
                </Link>
              </Button>
            ) : null}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-9 rounded-lg border-[#E5E7EB] bg-white text-[#111111] md:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-[min(86vw,19rem)] flex-col bg-white p-6">
                <SheetTitle className="mb-4 text-[#111111]">Menu</SheetTitle>
                <div className="flex flex-1 flex-col gap-1 overflow-y-auto">
                  {navLinks.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={() => setMobileOpen(false)}
                      activeOptions={{ exact: link.to === "/" }}
                      activeProps={{ className: "bg-[#F6F7F9] text-[#DC2626] font-semibold" }}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F6F7F9]"
                    >
                      <link.icon className="size-4 shrink-0" aria-hidden="true" />
                      <span>{link.label}</span>
                    </Link>
                  ))}

                  <div className="my-2 border-t border-[#E5E7EB]" />

                  {isAuthenticated ? (
                    <>
                      <Link
                        to="/sell/cars"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#111111] hover:bg-[#F6F7F9]"
                      >
                        <LayoutDashboard className="size-4 text-[#DC2626]" aria-hidden="true" />
                        Seller Dashboard
                      </Link>
                      {isAdmin ? (
                        <Link
                          to="/admin"
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#111111] hover:bg-[#F6F7F9]"
                        >
                          <ShieldCheck className="size-4 text-[#DC2626]" aria-hidden="true" />
                          Admin Dashboard
                        </Link>
                      ) : null}
                      <Link
                        to="/account"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#111111] hover:bg-[#F6F7F9]"
                      >
                        <User2 className="size-4" aria-hidden="true" />
                        My Account
                      </Link>
                      <Link
                        to="/account/favourites"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#111111] hover:bg-[#F6F7F9]"
                      >
                        <Heart className="size-4" aria-hidden="true" />
                        Favourites
                      </Link>
                      <Link
                        to="/account/enquiries"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#111111] hover:bg-[#F6F7F9]"
                      >
                        <MessageSquare className="size-4" aria-hidden="true" />
                        Enquiries
                      </Link>
                      <Link
                        to="/account/test-drives"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#111111] hover:bg-[#F6F7F9]"
                      >
                        <CalendarClock className="size-4" aria-hidden="true" />
                        Test Drives
                      </Link>

                      <div className="my-2 border-t border-[#E5E7EB]" />
                      <button
                        type="button"
                        onClick={() => void handleMobileSignOut()}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#DC2626] hover:bg-red-50"
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#111111] hover:bg-[#F6F7F9]"
                      >
                        <LogIn className="size-4" aria-hidden="true" />
                        Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-lg bg-[#111111] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#262626]"
                      >
                        <UserPlus className="size-4" aria-hidden="true" />
                        Create Account
                      </Link>
                    </>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-3 border-t border-[#E5E7EB] pt-4 text-xs text-muted-foreground">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openLegalDialog("privacy");
                    }}
                    className="cursor-pointer hover:text-[#111111]"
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
                    className="cursor-pointer hover:text-[#111111]"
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

      <footer className="border-t border-[#E5E7EB] bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-1.5">
              <Brand />
              <p className="text-xs text-muted-foreground">
                Verified Kenyan vehicle marketplace. Transparent KES pricing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#111111]">Admin Hotline:</span>
                <a
                  href="tel:+254740892332"
                  className="font-mono font-bold text-[#111111] transition-colors hover:text-[#DC2626]"
                >
                  +254 740 892 332
                </a>
              </div>
              <span aria-hidden="true">•</span>
              <a
                href="https://wa.me/254740892332?text=Hi%20Simatei%20Admin%2C%20I%20have%20an%20enquiry%20regarding%20vehicles%20on%20Simatei%20Motorworld."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
              >
                <MessageSquare className="size-3.5" aria-hidden="true" />
                <span>WhatsApp Admin</span>
              </a>
            </div>

            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-muted-foreground"
            >
              <Link to="/cars" className="hover:text-[#111111]">
                Inventory
              </Link>
              <Link to="/sell" className="hover:text-[#111111]">
                Sell a Car
              </Link>
              <button
                type="button"
                onClick={() => openLegalDialog("privacy")}
                className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-[#111111]"
              >
                <Scale className="size-3.5" aria-hidden="true" />
                <span>Privacy Policy</span>
              </button>
              <button
                type="button"
                onClick={() => openLegalDialog("terms")}
                className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-[#111111]"
              >
                <FileText className="size-3.5" aria-hidden="true" />
                <span>Terms</span>
              </button>
              <button
                type="button"
                onClick={openCookiePreferences}
                className="inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-[#111111]"
              >
                <Cookie className="size-3.5" aria-hidden="true" />
                <span>Cookies</span>
              </button>
            </nav>
          </div>

          <div className="mt-6 flex flex-col gap-1 border-t border-[#E5E7EB] pt-4 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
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
