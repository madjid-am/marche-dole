import "server-only";
import { cookies } from "next/headers";
import { textes } from "./textes";
import type { Langue } from "./types";

export async function langue() {
  const l: Langue = (await cookies()).get("langue")?.value === "ha" ? "ha" : "fr";
  return { l, t: textes[l] };
}
