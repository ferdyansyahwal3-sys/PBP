export default function Loading() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-12 lg:px-10 lg:pt-10" aria-busy="true" aria-label="Memuat katalog">
      <div className="skeleton h-[44px] w-40 lg:h-[64px]" />
      <div className="skeleton mt-6 h-[50px] w-full lg:w-[360px]" />
      <div className="mt-8 grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:gap-x-6 lg:gap-y-11">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="skeleton aspect-[4/5] !rounded-kartu-hp lg:!rounded-kartu" />
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-3.5 w-1/2" />
          </div>
        ))}
      </div>
    </section>
  );
}
