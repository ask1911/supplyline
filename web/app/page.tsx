import Image from "next/image";

export default function Home() {
  return (
    <>
      <header className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-3 bg-white px-[5%] py-4 shadow-[0_6px_24px_rgb(0_77_53/0.08)]">
        <Image src="/sp-mark.png" alt="Supplyline home" width={72} height={34} className="h-[34px] w-auto" priority />
        <span className="font-wordmark text-[28px] text-brand">Supplyline</span>
        <span />
      </header>

      <main className="flex flex-1 flex-col items-center gap-14 bg-ink px-[5%] pt-22 pb-20 text-white">
        <div className="flex max-w-[820px] flex-col items-center gap-5 text-center">
          <span className="glass-dark rounded-full px-3.5 py-1.5 text-[13px] font-semibold uppercase tracking-[0.08em]">
            Early warning for the medicine supply
          </span>
          <h1 className="text-[56px] font-bold leading-[1.08] tracking-[-0.02em]">
            See drug shortages coming before the shelf is empty.
          </h1>
          <p className="max-w-[640px] text-[19px] leading-[1.55]">
            AI that reads shortage reports, supply data and trade news to warn pharmacies weeks ahead, and finds safe
            replacements when a drug runs short.
          </p>
        </div>
        <a
          href="/pharmacist"
          className="glass-dark flex max-w-[520px] flex-col gap-1 px-7 py-5 text-left transition-transform hover:-translate-y-0.5"
        >
          <span className="text-[20px] font-bold">For pharmacists →</span>
          <span className="text-[15px]">See which drugs are likely to run short next, why, and what to switch to.</span>
        </a>
        <p className="text-[14px] text-white/90">Patient app coming soon · Built during ForgeHacks, Dec 20–27, 2026</p>
      </main>

      <footer className="flex flex-wrap justify-between gap-2 bg-white px-[5%] py-5 text-[13px] text-muted">
        <span>Data: Health Canada Drug Product Database · Health Product Shortages Canada · trade news</span>
        <span>Decision support, not medical advice. Emergency? Call 911.</span>
      </footer>
    </>
  );
}
