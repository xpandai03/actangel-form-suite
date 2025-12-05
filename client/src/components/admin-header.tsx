import { FileText, Shield } from "lucide-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-50 h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full items-center justify-between gap-4 px-6">
        <Link href="/admin" data-testid="link-admin-home">
          <div className="flex items-center gap-3 hover-elevate active-elevate-2 rounded-md px-2 py-1 -ml-2 cursor-pointer">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <FileText className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-semibold leading-tight">Xpand Form Suite</span>
              <span className="text-xs text-muted-foreground">HIPAA Form Generator</span>
            </div>
          </div>
        </Link>
        
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="gap-1.5 text-xs">
            <Shield className="h-3 w-3" />
            Admin Panel
          </Badge>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
