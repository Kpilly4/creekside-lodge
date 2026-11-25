import Image from "next/image";

export function CreeksideWordmark() {
  return (
    <span className="inline-flex items-center gap-2 sm:gap-3">
      <Image
        src="/images/creekside-duck-pale-blue.png"
        alt=""
        width={1643}
        height={957}
        sizes="(min-width: 640px) 52px, 36px"
        loading="eager"
        className="no-outline h-auto w-13 max-sm:w-9"
      />
      <span className="-translate-x-[9px] -translate-y-[3.5px] text-left sm:-translate-x-[11px]">
        <span className="block pl-px text-[9px]/[9px] font-[400] tracking-[0.12em] uppercase">Canmore</span>
        <span className="display block text-[16px]/[12px] font-[425] sm:text-[17px]/[13px]">
          <span className="block">Creekside</span>
          <span className="block">Lodge</span>
        </span>
      </span>
    </span>
  );
}

export function ListingBrand() {
  return (
    <span className="inline-flex items-center gap-3 text-left">
      <Image
        src="/images/creekside-mark.png"
        alt=""
        width={1448}
        height={1086}
        sizes="(min-width: 768px) 112px, 64px"
        className="no-outline h-auto w-16 shrink-0 md:w-28"
      />
      <span>
        <span className="display block text-[clamp(1.375rem,6.4vw,1.75rem)] font-normal uppercase leading-none tracking-[0.08em] md:text-[2rem]">
          Creekside
        </span>
        <span className="mt-1.5 block whitespace-nowrap font-[family-name:var(--text-font)] text-[9px] font-normal uppercase leading-none tracking-[0.24em] md:text-[10px]">
          Canmore · Alberta
        </span>
      </span>
    </span>
  );
}
