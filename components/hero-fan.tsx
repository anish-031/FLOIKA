import Image from "next/image";
import { CropMarks } from "@/components/marks";

const fan = [
  { rotate: -8, left: "2%", top: "12%", size: "46%", label: "02" },
  { rotate: 7, left: "48%", top: "6%", size: "44%", label: "03" },
  { rotate: -1, left: "22%", top: "18%", size: "54%", label: "01" },
];

export function HeroFan({ srcs }: { srcs: string[] }) {
  return (
    <div className="relative h-full w-full" aria-hidden>
      {fan.map((slot, index) => {
        const src = srcs[index];
        return (
          <div
            key={slot.label}
            className="absolute overflow-hidden border border-ink/15 bg-paper shadow-[0_22px_40px_rgba(22,20,15,0.16)]"
            style={{
              left: slot.left,
              top: slot.top,
              width: slot.size,
              aspectRatio: "1",
              transform: `rotate(${slot.rotate}deg)`,
              zIndex: index === 2 ? 2 : 1,
            }}
          >
            {src ? (
              <Image
                src={src}
                alt=""
                fill
                sizes="(max-width: 900px) 50vw, 28vw"
                className="object-cover"
                priority={index === 2}
              />
            ) : (
              <div className="flex h-full flex-col justify-between p-3">
                <span className="font-mono text-[0.65rem] tracking-[0.16em]">FLK / {slot.label}</span>
                <span className="font-display text-3xl font-bold">Proof</span>
              </div>
            )}
            <CropMarks />
          </div>
        );
      })}
    </div>
  );
}
