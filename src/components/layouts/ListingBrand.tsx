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
