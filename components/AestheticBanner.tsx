export default function AestheticBanner() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* Top atmospheric vignette framing hero focal point */}
      <div className="absolute top-0 left-0 right-0 h-[420px] sm:h-[580px] bg-gradient-to-b from-emerald-500/[0.06] via-slate-200/30 to-transparent dark:from-emerald-950/30 dark:via-slate-900/35 dark:to-transparent" />

      {/* Qualcomm SM8150 (Snapdragon 860) Silicon Die Architecture Schematic */}
      <div className="absolute top-12 sm:top-16 -right-24 sm:-right-8 md:right-6 lg:right-14 w-[320px] sm:w-[460px] md:w-[580px] aspect-square opacity-[0.06] dark:opacity-[0.075] text-emerald-700 dark:text-emerald-400">
        <svg viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Outer Substrate Package */}
          <rect x="25" y="25" width="450" height="450" rx="28" stroke="currentColor" strokeWidth="2" strokeDasharray="8 6" />
          <rect x="60" y="60" width="380" height="380" rx="18" stroke="currentColor" strokeWidth="2.5" />

          {/* Kryo 485 CPU Cluster */}
          <rect x="85" y="85" width="150" height="150" rx="10" stroke="currentColor" strokeWidth="1.5" />
          <text x="95" y="110" fill="currentColor" fontSize="12" fontFamily="monospace" letterSpacing="2">KRYO-485</text>
          <rect x="95" y="125" width="60" height="45" rx="4" stroke="currentColor" strokeWidth="1" />
          <rect x="165" y="125" width="60" height="45" rx="4" stroke="currentColor" strokeWidth="1" />
          <rect x="95" y="178" width="60" height="45" rx="4" stroke="currentColor" strokeWidth="1" />
          <rect x="165" y="178" width="60" height="45" rx="4" stroke="currentColor" strokeWidth="1" />

          {/* Adreno 640 GPU Block */}
          <rect x="255" y="85" width="160" height="150" rx="10" stroke="currentColor" strokeWidth="1.5" />
          <text x="265" y="110" fill="currentColor" fontSize="12" fontFamily="monospace" letterSpacing="2">ADRENO-640</text>
          <path d="M265 130H400M265 155H400M265 180H400M265 205H400" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />

          {/* System Cache & Interconnect */}
          <rect x="85" y="255" width="330" height="60" rx="8" stroke="currentColor" strokeWidth="1.5" />
          <text x="95" y="290" fill="currentColor" fontSize="12" fontFamily="monospace" letterSpacing="3">SYSTEM CACHE // NOC BUS</text>

          {/* Memory Controller / UFS PHY */}
          <rect x="85" y="335" width="160" height="90" rx="10" stroke="currentColor" strokeWidth="1.5" />
          <text x="95" y="360" fill="currentColor" fontSize="11" fontFamily="monospace">LPDDR4X // 2133MHz</text>
          <rect x="265" y="335" width="150" height="90" rx="10" stroke="currentColor" strokeWidth="1.5" />
          <text x="275" y="360" fill="currentColor" fontSize="11" fontFamily="monospace">UFS 3.1 PHY</text>

          {/* Package Pinout Traces */}
          <line x1="10" y1="120" x2="60" y2="120" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="160" x2="60" y2="160" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="200" x2="60" y2="200" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="280" x2="60" y2="280" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="360" x2="60" y2="360" stroke="currentColor" strokeWidth="2" />

          <line x1="440" y1="120" x2="490" y2="120" stroke="currentColor" strokeWidth="2" />
          <line x1="440" y1="160" x2="490" y2="160" stroke="currentColor" strokeWidth="2" />
          <line x1="440" y1="200" x2="490" y2="200" stroke="currentColor" strokeWidth="2" />
          <line x1="440" y1="280" x2="490" y2="280" stroke="currentColor" strokeWidth="2" />
          <line x1="440" y1="360" x2="490" y2="360" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>

      {/* Hardware Telemetry Edge Marks (Ultrawide only) */}
      <div className="hidden 2xl:flex flex-col gap-3 absolute left-6 top-36 font-mono text-[10px] text-slate-500/40 dark:text-slate-600/60 tracking-widest uppercase">
        <span className="[writing-mode:vertical-lr] rotate-180">DEVICE // POCO X3 PRO</span>
        <span className="w-px h-10 bg-slate-300 dark:bg-slate-800 mx-auto" />
        <span className="[writing-mode:vertical-lr] rotate-180">SOC // SM8150 (VAYU / BHIMA)</span>
      </div>

      <div className="hidden 2xl:flex flex-col gap-3 absolute right-6 top-52 font-mono text-[10px] text-slate-500/40 dark:text-slate-600/60 tracking-widest uppercase">
        <span className="[writing-mode:vertical-lr]">KERNEL // LINUX 4.14-LTS</span>
        <span className="w-px h-10 bg-slate-300 dark:bg-slate-800 mx-auto" />
        <span className="[writing-mode:vertical-lr]">TOOLCHAIN // CLANG + THINLTO</span>
      </div>
    </div>
  );
}
