import Image from "next/image";
import { useId } from "react";
import monogram from "@/assets/images/brand/nls-symbol.png";
import wordmark from "@/assets/images/brand/nls-lockup.png";
import styles from "./Signature.module.css";

export function Signature({
  name,
  wide = false,
}: {
  name: string;
  wide?: boolean;
}) {
  const id = useId();
  const source = wide ? wordmark : monogram;
  // The two supplied sheets have different margins and registration marks.
  const [x, y, width, height] = wide
    ? [142, 152, 1209, 337]
    : [98, 251, 798, 524];
  const mark = (
    <span
      className={styles.ink}
      style={{ aspectRatio: width + " / " + height }}
    >
      <svg aria-hidden="true" width="0" height="0">
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB">
            {/* Knock out the paper and lift dark ink for navy surfaces.
                The red strokes and turquoise dot retain their own colours. */}
            <feColorMatrix
              type="matrix"
              values="
               .7 -1.24  0   1.01 0
               -.97 .49  0   .98  0
               -.92 .51  0   1    0
                0 -5.8   0   5.2  0"
            />
          </filter>
        </defs>
      </svg>
      <Image
        src={source}
        alt={"NLS · " + name}
        sizes={
          wide
            ? "(max-width: 730px) 85vw, 42vw"
            : "(max-width: 850px) 95vw, 48vw"
        }
        style={{
          top: (-100 * y) / height + "%",
          left: (-100 * x) / width + "%",
          width: (100 * source.width) / width + "%",
          filter: "url(#" + id + ")",
        }}
      />
    </span>
  );
  return wide ? (
    <a
      className={styles.lockup}
      href={source.src}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className={styles.artwork}>{mark}</span>
      <span className={styles.caption} aria-hidden="true">
        {name}
      </span>
    </a>
  ) : (
    mark
  );
}
