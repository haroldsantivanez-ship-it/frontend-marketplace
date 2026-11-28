export default function Footer() {
  return (
    <footer className="border-t border-line mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-ink-soft">
        <span className="font-display font-semibold text-ink">ProductStore</span>
        <span>© {new Date().getFullYear()} ProductStore. Todos los derechos reservados.</span>
      </div>
    </footer>
  );
}
