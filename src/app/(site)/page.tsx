import Link from "next/link";
import { HeroPlate } from "@/components/hero-plate";
import { HomeBench } from "@/components/home-bench";
import { Poster } from "@/components/item-card";
import { SiteFooter } from "@/components/site-footer";
import { TemperChart } from "@/components/temper-chart";
import { collections, getItem, items } from "@/lib/registry";

const heading = "display text-[clamp(2.4rem,5.2vw,5.4rem)]";

export default function HomePage() {
  return (
    <>
      <section className="relative grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.35fr)]">
        <div className="order-2 flex flex-col justify-between gap-8 px-4 py-8 md:px-8 lg:order-1 lg:pr-10">
          <h1 className="display text-[clamp(2.5rem,4.1vw,4.6rem)] [--w:80%] text-balance">Interface parts with some heat in them</h1>
          <div>
            <p className="max-w-[36ch] text-lg leading-relaxed">
              {items.length} experimental components, backgrounds, effects and pages. Bend them in the browser, then take the source. No account, no package to depend on.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/library" className="bg-ink px-5 py-3 font-semibold text-bg hover:bg-accent hover:text-on-accent">Browse the library</Link>
              <Link href="/studio/heat-plate" className="px-5 py-3 font-semibold underline decoration-2 underline-offset-4 hover:text-accent">Open the Studio</Link>
            </div>
          </div>
        </div>
        <div className="order-1 h-[46svh] bg-[#a9b3b8] lg:order-2 lg:h-[calc(82svh-59px)] lg:min-h-[30rem]">
          <HeroPlate />
        </div>
        <p className="order-3 hidden px-8 py-3 text-right text-[15px] text-muted lg:col-span-2 lg:block">
          Heat the plate with your pointer. It is <Link href="/library/heat-plate" className="underline underline-offset-4 hover:text-ink">an item in the library</Link>, too.
        </p>
      </section>

      <section className="pt-16 md:pt-24">
        <div className="mb-8 grid items-end gap-x-16 gap-y-4 px-4 md:px-8 lg:grid-cols-[auto_1fr]">
          <h2 className={heading}>Seven ways in</h2>
          <p className="max-w-[54ch] text-lg leading-relaxed text-muted">Steel shows how hot it has been. Between 205 and 340 °C it turns from straw to purple to blue, and every category here wears one of those colours.</p>
        </div>
        <TemperChart />
      </section>

      <section className="px-4 pt-20 md:px-8 md:pt-32">
        <div className="mb-8 max-w-4xl">
          <h2 className={heading}>Change it here. The code follows.</h2>
          <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-muted">This is a live item, not a video. Move a control and watch the props below it change.</p>
        </div>
        <HomeBench />
      </section>

      <section className="grid gap-20 px-4 pt-24 md:px-8 md:pt-36">
        <h2 className="sr-only">Collections</h2>
        {collections.map((c, i) => {
          const [lead, ...rest] = c.slugs.map((slug) => getItem(slug)!);
          const flip = i % 2 === 1;
          return (
            <article key={c.id} className="grid items-end gap-x-8 gap-y-6 lg:grid-cols-12">
              <Link href={`/library/${lead.slug}`} aria-label={lead.name} className={`group block lg:row-span-2 ${flip ? "lg:order-2 lg:col-span-7 lg:-mr-8" : "lg:col-span-7 lg:-ml-8"}`}>
                <Poster item={lead} live={false} />
              </Link>
              <div className={`self-start ${flip ? "lg:col-span-5" : "lg:col-span-5"}`}>
                <h3 className="display text-[clamp(2rem,3.6vw,3.8rem)]">{c.title}</h3>
                <p className="mt-3 max-w-[40ch] text-lg leading-relaxed text-muted">{c.body}</p>
              </div>
              <ul className={`grid grid-cols-3 gap-4 lg:col-span-5 ${flip ? "lg:order-3" : ""}`}>
                {rest.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/library/${item.slug}`} className="block font-medium underline-offset-4 hover:underline">
                      <Poster item={item} live={false} />
                      <span className="mt-2 block text-[15px] leading-tight">{item.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </section>
      <SiteFooter />
    </>
  );
}
