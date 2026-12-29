import type { ReactNode } from "react";

export const Message = ({ icone, titre, aide, children }: { icone: ReactNode; titre: string; aide: string; children: ReactNode }) => (
  <main className="mx-auto grid max-w-sm justify-items-center gap-3 px-4 py-14 text-center">
    <span className="text-terre">{icone}</span><h1 className="text-2xl font-bold">{titre}</h1><p className="text-ombre">{aide}</p>
    <div className="mt-3 grid w-full gap-3">{children}</div>
  </main>
);
