import {
  Bird,
  Bug,
  Clover,
  Droplets,
  Fish,
  Flower2,
  Ghost,
  Microscope,
  PawPrint,
  Shell,
  Sparkles,
  Sprout,
  Trees,
  Turtle,
  Worm,
} from "lucide-react";
import type { ComponentType } from "react";

const ICONS: Record<string, ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  trees: Trees,
  flower: Flower2,
  bug: Bug,
  sparkles: Sparkles,
  paw: PawPrint,
  turtle: Turtle,
  droplets: Droplets,
  fish: Fish,
  bird: Bird,
  shell: Shell,
  worm: Worm,
  microscope: Microscope,
  clover: Clover,
  ghost: Ghost,
  sprout: Sprout,
};

function SpiderGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="13.5" r="3.6" />
      <circle cx="12" cy="8" r="2.1" />
      <path d="M9.6 5.4 5 2.5M8.6 11 3.5 9.4M9 15.6 4.4 17.4M10.3 18.2 7.6 22" />
      <path d="M14.4 5.4 19 2.5M15.4 11l5.1-1.6M15 15.6l4.6 1.8M13.7 18.2 16.4 22" />
    </svg>
  );
}

export default function CategoryIcon({
  name,
  size = 16,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  if (name === "spider") return <SpiderGlyph size={size} />;
  const Icon = ICONS[name] ?? Sprout;
  return <Icon size={size} strokeWidth={1.7} className={className} />;
}
