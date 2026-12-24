import type { ComponentType } from "react";

import { EchoToy } from "@/components/toys/EchoToy";
import { LaptopToy } from "@/components/toys/LaptopToy";
import { SidewalkToy } from "@/components/toys/SidewalkToy";
import { SkyToy } from "@/components/toys/SkyToy";
import { ToyGuard } from "@/components/toys/ToyGuard";
import { WalletToy } from "@/components/toys/WalletToy";
import type { ToyName } from "@/lib/schema";

const TOYS: Record<ToyName, ComponentType> = {
  echo: EchoToy,
  laptop: LaptopToy,
  sidewalk: SidewalkToy,
  sky: SkyToy,
  wallet: WalletToy,
};

/** The small playable version of a project, picked by `toy` in its content file. */
export function Toy({ name }: { name: ToyName }) {
  const Chosen = TOYS[name];
  return (
    <ToyGuard>
      <Chosen />
    </ToyGuard>
  );
}
