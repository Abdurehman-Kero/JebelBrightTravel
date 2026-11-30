import { BedDouble, CarFront, Mountain, Plane, Stamp, Tent, type LucideIcon } from "lucide-react";
import type { DbService } from "@/components/office/types";
import { KaabaIcon } from "./icons";

/** One icon per service (the API's service keys), the same ones the website uses. */
export const serviceIcon: Record<DbService, LucideIcon | typeof KaabaIcon> = {
  umrah: KaabaIcon,
  hajj: Tent,
  flight: Plane,
  visa: Stamp,
  tour: Mountain,
  hotel: BedDouble,
  transport: CarFront,
};
