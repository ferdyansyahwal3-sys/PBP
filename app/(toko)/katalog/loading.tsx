import { Balok, Kerangka } from "@/components/Kerangka";

export default function Loading() {
  return (
    <Kerangka className="mx-auto min-h-[80vh] max-w-[1280px] px-5 pt-8 lg:px-10 lg:pt-12">
      <Balok className="h-12 w-full rounded-pil" />
      <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
        {[0, 1, 2, 3].map((i) => <Balok key={i} className="aspect-[4/5]" />)}
      </div>
    </Kerangka>
  );
}
