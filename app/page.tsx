import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

export default function Home() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden">

      <div
        className="absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, var(--primary) 0%, var(--background) 70%), linear-gradient(to bottom, rgba(255,255,255,0) 50%, var(--background) 100%)",
          opacity: 0.8,
        }}
      />


      <div
        className="absolute left-1/2 top-0 z-0 h-[70%] w-full pointer-events-none"
        style={{
          WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 75%)",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0) 75%)",
          backgroundImage: "repeating-linear-gradient(90deg, var(--primary) 0px, var(--primary) 1px, transparent 1px, transparent 24px)",
          transform: "translateX(-50%)",
        }}
      />


      <div className="relative z-30 w-full pt-20 sm:pt-24 md:pt-28 lg:pt-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">

            <div className="flex justify-center">
              <Link
                href="#link"
                className="bg-muted hover:bg-background dark:hover:border-t-border group mx-auto flex w-fit items-center gap-2 sm:gap-3 md:gap-4 rounded-full border p-1 pl-3 sm:pl-4 shadow-md shadow-zinc-950/5 transition-all duration-300 dark:border-t-white/5 dark:shadow-zinc-950 hover:scale-105"
              >
                <span className="text-foreground text-xs sm:text-sm whitespace-nowrap">
                  Introducing Gradient Tool
                </span>
                <span className="dark:border-background block h-3 w-0.5 sm:h-4 border-l bg-white dark:bg-zinc-700"></span>
                <div className="bg-background group-hover:bg-muted size-5 sm:size-6 overflow-hidden rounded-full transition-all duration-500">
                  <div className="flex w-10 sm:w-12 -translate-x-1/2 transition-transform duration-500 ease-in-out group-hover:translate-x-0">
                    <span className="flex size-5 sm:size-6">
                      <ArrowRight className="m-auto size-2.5 sm:size-3" />
                    </span>
                    <span className="flex size-5 sm:size-6">
                      <ArrowRight className="m-auto size-2.5 sm:size-3" />
                    </span>
                  </div>
                </div>
              </Link>
            </div>


            <h1 className="mx-auto mt-6 sm:mt-8 md:mt-10 lg:mt-16 max-w-4xl text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[5.25rem] font-bold tracking-tighter text-white uppercase px-2">
              Design Tools for User Experience
            </h1>


            <p className="mx-auto mt-4 sm:mt-6 md:mt-8 max-w-2xl text-sm sm:text-base md:text-lg text-white/80 px-4">
              Explore the modern toolkit behind intuitive, accessible, and
              engaging digital products.
            </p>


            <div className="mt-8 sm:mt-10 md:mt-12 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4">
              <Button asChild size="lg" className="px-4 sm:px-5 md:px-6 text-sm sm:text-base w-full sm:w-auto">
                <Link href="/sign-in" prefetch={false}>
                  <span className="whitespace-nowrap font-(--font-inter)">Start Designing</span>
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="px-4 sm:px-5 md:px-6 text-sm sm:text-base w-full sm:w-auto"
              >
                <Link href="dashboard" prefetch={false}>
                  <span className="whitespace-nowrap">Request a demo</span>
                </Link>
              </Button>
            </div>
          </div>


          <div className="relative mt-12 sm:mt-16 md:mt-20 lg:mt-24 overflow-visible px-2 sm:px-4">

            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 z-10 h-24 sm:h-32 md:h-40 bg-linear-to-t from-background to-transparent pointer-events-none"
            />


            <div className="relative md:pb-8 mx-auto w-full max-w-5xl overflow-hidden rounded-2xl sm:rounded-3xl border bg-background shadow-2xl shadow-zinc-950/15 dark:shadow-zinc-950/30">

              <div className="relative p-2 sm:p-3 md:p-8">
                <img
                  className="relative hidden w-full rounded-lg sm:rounded-xl dark:block"
                  src="https://aliimam.in/r/bento-grid-02-light.png"
                  alt="Gradient tool interface showcase"
                  width="2700"
                  height="1440"
                  loading="lazy"
                />

                <img
                  className="relative block w-full rounded-lg sm:rounded-xl dark:hidden"
                  src="https://aliimam.in/r/bento-grid-02-dark.png"
                  alt="Gradient tool interface showcase"
                  width="2700"
                  height="1440"
                  loading="lazy"
                />
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}