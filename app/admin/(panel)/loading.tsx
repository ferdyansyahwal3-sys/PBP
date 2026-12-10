import { Balok, Kerangka } from "@/components/Kerangka";

export default function Loading() {
  return (
    <Kerangka className="mx-auto max-w-[1180px]">
      <Balok className="h-10 w-56" />
      <div className="mt-6 grid grid-cols-3 gap-3 lg:gap-5">
        {[0, 1, 2].map((i) => <Balok key={i} className="h-24" />)}
      </div>
      <Balok className="mt-4 h-64 lg:mt-5" />
      <Balok className="mt-4 h-64 lg:mt-5" />
    </Kerangka>
  );
}
