import { Balok, Kerangka } from "@/components/Kerangka";

export default function Loading() {
  return (
    <Kerangka className="mx-auto min-h-screen max-w-[1280px] px-5 pt-5 lg:px-10 lg:pt-8">
      <Balok className="mb-5 h-11 w-28 rounded-full" />
      <div className="lg:grid lg:grid-cols-[7fr_5fr] lg:gap-x-14">
        <Balok className="aspect-[4/5]" />
        <div className="mt-6 lg:mt-0">
          <Balok className="h-10 w-2/3" />
          <Balok className="mt-4 h-8 w-1/3" />
          <Balok className="mt-6 h-24" />
          <Balok className="mt-4 h-32" />
        </div>
      </div>
    </Kerangka>
  );
}
