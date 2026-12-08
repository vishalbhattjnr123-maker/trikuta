import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "dark" | "light";
  showTagline?: boolean;
  compact?: boolean;
}

export function BrandLogo({
  variant = "dark",
  showTagline = false,
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === "light";
  const primaryColor = isLight ? "#FAF7F2" : "#152B1F";
  const mutedColor = isLight ? "#D7CFC2" : "#566159";

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 select-none min-w-0">
      <div
        className={`relative rounded-full overflow-hidden shrink-0 border ${
          isLight
            ? "border-[#C9A679]/60 bg-[#FAF7F2]"
            : "border-[#152B1F]/20 bg-[#FAF7F2]"
        } shadow-xs ${
          compact
            ? "w-9 h-9 sm:w-11 sm:h-11"
            : "w-11 h-11 sm:w-12 sm:h-12"
        }`}
      >
        <Image
          src="/images/tn-logo.webp"
          alt="Trikuta Naturals Emblem"
          fill
          sizes="48px"
          className="object-cover scale-105"
        />
      </div>

      <div className="flex flex-col leading-none min-w-0">
        {compact ? (
          <>
            {/* Mobile compact 2-line lockup prevents overlap with action icons */}
            <span
              className="sm:hidden font-serif-editorial font-semibold text-base tracking-[0.04em]"
              style={{ color: primaryColor }}
            >
              Trikuta
            </span>
            <span
              className="sm:hidden text-[9px] font-semibold tracking-[0.22em] uppercase mt-0.5"
              style={{ color: mutedColor }}
            >
              Naturals
            </span>

            {/* Tablet & Desktop single-line wordmark */}
            <span
              className="hidden sm:inline font-serif-editorial font-semibold tracking-[0.14em] uppercase text-lg lg:text-xl whitespace-nowrap"
              style={{ color: primaryColor }}
            >
              Trikuta Naturals
            </span>
          </>
        ) : (
          <span
            className="font-serif-editorial font-semibold tracking-[0.14em] uppercase text-lg sm:text-xl whitespace-nowrap"
            style={{ color: primaryColor }}
          >
            Trikuta Naturals
          </span>
        )}

        {showTagline && (
          <span
            className="mt-1 text-[10px] sm:text-[11px] tracking-[0.12em] uppercase"
            style={{ color: mutedColor }}
          >
            Nature&apos;s Goodness in Every Grain
          </span>
        )}
      </div>
    </div>
  );
}
