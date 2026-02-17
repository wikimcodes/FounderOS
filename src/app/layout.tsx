import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Solo Founder OS",
  description: "Solo Founder Operating System",
};

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/tasks", label: "Tasks" },
  { href: "/notes", label: "Notes" },
  { href: "/decisions", label: "Decision Room" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen flex">
          {/* Sidebar */}
          <aside className="w-56 shrink-0 border-r border-border bg-card flex flex-col">
            <div className="p-4 border-b border-border">
              <Link href="/" className="text-lg font-bold">
                Solo Founder OS
              </Link>
            </div>
            <nav className="flex-1 p-2 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block px-3 py-2 text-sm rounded-md hover:bg-background transition-colors text-muted hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1 p-6 overflow-auto">
            <div className="max-w-5xl">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
