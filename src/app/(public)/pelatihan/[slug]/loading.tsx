export default function TrainingLoading() {
  const pulse = "animate-pulse rounded-full bg-border motion-reduce:animate-none";
  return (
    <div aria-busy="true" className="container-page grid items-center gap-10 pt-10 pb-12 lg:grid-cols-[minmax(0,1fr)_491px] lg:gap-12 lg:pt-16">
      <div className="flex flex-col gap-5">
        <div className={`h-10 w-11/12 rounded-xl ${pulse}`} />
        <div className={`h-10 w-2/3 rounded-xl ${pulse}`} />
        <div className={`h-12 w-full rounded-2xl ${pulse}`} />
        <div className={`h-12 w-64 ${pulse}`} />
      </div>
      <div className="aspect-4/3 w-full animate-pulse rounded-3xl bg-border motion-reduce:animate-none lg:aspect-auto lg:h-[360px]" />
    </div>
  );
}
