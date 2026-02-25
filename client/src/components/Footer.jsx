export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-3 text-[11px] text-gray-500 md:flex-row">
        <div className="flex items-center gap-1 text-xs">
          <span className="font-semibold text-gray-700">Pipe Auditor</span>
          <span className="hidden md:inline">·</span>
          <span className="hidden md:inline">
            GitHub Actions CI/CD pipeline security insights for product security teams.
          </span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/Rutujadb"
            target="_blank"
            rel="noreferrer"
            className="hover:text-sf-blue transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/rutujadeepakbhalerao/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-sf-blue transition-colors"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}

