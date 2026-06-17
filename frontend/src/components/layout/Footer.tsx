export function Footer() {
  return (
    <footer className="mt-auto w-full fixed bottom-0 z-50 border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-12 max-w-screen-2xl items-center justify-between px-4 text-xs text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} SCADA Plant Operations. All rights reserved.
        </p>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            System Online
          </div>
          <span className="mx-2 text-border">|</span>
          <span>Version 2.0.0</span>
        </div>
      </div>
    </footer>
  );
}
