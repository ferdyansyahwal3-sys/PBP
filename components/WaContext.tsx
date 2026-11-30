"use client";
import { createContext, useContext } from "react";

const Ctx = createContext<string>("6282241834495");
export const useWA = () => useContext(Ctx);
export function WaProvider({ wa, children }: { wa: string; children: React.ReactNode }) {
  return <Ctx.Provider value={wa}>{children}</Ctx.Provider>;
}
