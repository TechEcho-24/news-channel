"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./HeaderLogo.module.css";

const newYear = Date.parse("2027-01-01T00:00:00+05:30");
const ribbonEnd = Date.parse("2027-01-08T00:00:00+05:30");

export default function HeaderLogo() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    let timer: number;
    function syncYear() {
      window.clearTimeout(timer);
      const now = Date.now();
      if (now >= ribbonEnd) {
        setYear(null);
        return;
      }
      const before = now < newYear;
      setYear(before ? 2026 : 2027);
      timer = window.setTimeout(syncYear, Math.min((before ? newYear : ribbonEnd) - now, 86400000));
    }

    syncYear();
    document.addEventListener("visibilitychange", syncYear);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", syncYear);
    };
  }, []);

  return (
    <span className={styles.logo}>
      <Image src="/bnblogo.webp" alt="Bharat News Bulletin" width={100} height={40}
        className="h-8 md:h-10 w-auto object-contain" loading="eager" />
      {year && (
        <span className={styles.ribbon} aria-hidden="true">
          202
          <span className={styles.window}>
            {year === 2026 ? (
              <span className={styles.digits}>
                <span>6</span>
                <span>7</span>
                <span>6</span>
              </span>
            ) : "7"}
          </span>
        </span>
      )}
    </span>
  );
}
