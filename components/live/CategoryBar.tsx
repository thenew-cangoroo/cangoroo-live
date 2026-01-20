// components/live/CategoryBar.tsx
import Link from "next/link";

const items = [
  { key: "musical", label: "뮤지컬" },
  { key: "inbound", label: "내한" },
  { key: "concert", label: "콘서트" },
  { key: "etc", label: "기타(클래식/연극)" },
] as const;

export default function CategoryBar() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-3 md:py-4">
        <div className="flex gap-2 overflow-x-auto">
          {items.map((item) => (
            <Link
              key={item.key}
              href={`/live/${item.key}`}
              className="
                whitespace-nowrap
                rounded-full
                border border-neutral-300
                px-4 py-2
                text-sm text-neutral-800
                hover:bg-neutral-100
              "
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
