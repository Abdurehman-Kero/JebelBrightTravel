import { BedDouble, CarFront, Mountain, Plane, Stamp, Tent, type LucideIcon } from "lucide-react";
import type { ServiceId } from "@/data/types";
import { KaabaIcon } from "./icons";

/** One icon per service, the same ones the website uses. */
export const serviceIcon: Record<ServiceId, LucideIcon | typeof KaabaIcon> = {
  umrah: KaabaIcon,
  hajj: Tent,
  flights: Plane,
  visas: Stamp,
  tours: Mountain,
  hotels: BedDouble,
  transport: CarFront,
};
