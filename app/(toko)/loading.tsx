import { Balok, Kerangka } from "@/components/Kerangka";

export default function Loading() {
  return (
    <Kerangka className="mx-auto min-h-[80vh] max-w-[1280px] px-5 pt-8 lg:px-10 lg:pt-12">
      <Balok className="h-4 w-24" />
      <Balok className="mt-4 h-12 w-3/4 max-w-[420px]" />
      <Balok className="mt-8 h-40 max-w-[880px]" />
      <Balok className="mt-4 h-40 max-w-[880px]" />
    </Kerangka>
  );
}
