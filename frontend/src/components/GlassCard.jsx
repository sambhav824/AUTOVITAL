export default function GlassCard({ title, subtitle, children, className = '' }) {
  return (
    <section className={`glass-panel rounded-3xl p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/20 ${className}`}>
      {(title || subtitle) && (
        <header className="mb-4 flex items-start justify-between gap-4">
          <div>
            {title ? <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-300/75">{title}</h3> : null}
            {subtitle ? <p className="mt-2 text-sm text-slate-400">{subtitle}</p> : null}
          </div>
        </header>
      )}
      {children}
    </section>
  );
}
