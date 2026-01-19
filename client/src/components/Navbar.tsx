import { Link, useLocation } from "wouter";
import { useLogout } from "@/hooks/use-auth";
import { LogOut, FileText } from "lucide-react";

export function Navbar() {
  const [location] = useLocation();
  const { mutate: logout } = useLogout();
  
  // Don't show navbar on landing/auth page
  if (location === "/") return null;

  return (
    <nav className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/home" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-slate-900">
              Smart<span className="text-primary">ATS</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <button
              onClick={() => logout()}
              className="text-sm font-medium text-slate-600 hover:text-red-600 transition-colors flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
