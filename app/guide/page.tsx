import { Flame, ShieldCheck, Sun, Baby, CircleStop, Minus, Plus } from "lucide-react";

const steps = [
  { number: "01", title: "Trim the wick", text: "Trim to 5mm before every burn. A short, straight wick means a clean flame and less soot." },
  { number: "02", title: "First burn matters", text: "Let the wax pool reach the edges on the first light — usually 1.5–2 hours. This prevents tunnelling later." },
  { number: "03", title: "Burn in stages", text: "Keep sessions to 3–4 hours at a time, letting the candle cool fully before relighting." },
  { number: "04", title: "Store away from light", text: "Soy wax is soft — keep bouquets out of direct sun and away from heat to hold their shape." },
];

const safety = [
  { icon: ShieldCheck, title: "Never leave a burning candle unattended", text: "Keep it within sight and away from draughts, curtains, and anything flammable." },
  { icon: Baby, title: "Keep out of reach of children and pets", text: "Place on a stable, heat-resistant surface, well away from the edge of tables or shelves." },
  { icon: CircleStop, title: "Stop burning with 1cm of wax left", text: "This protects the container and the surface beneath it from overheating." },
];

const faqs = [
  { question: "How long does a bouquet burn for?", answer: "Most bouquets give 25–35 hours of burn time in total across the individual candles, depending on size." },
  { question: "Can I customise the colours and scent?", answer: "Yes — every bouquet can be made to your palette and fragrance preference. Message us before ordering." },
  { question: "How do I clean the jar after use?", answer: "Let any remaining wax fully cool, then lift it out and wipe the jar with warm soapy water." },
  { question: "Do you ship outside the UK?", answer: "Currently we ship within the UK only, with local pickup available in East Kilbride." },
];

export default function GuidePage() {
  return (
    <main>
      <div className="max-w-[1180px] mx-auto px-5 sm:px-8 lg:px-10 py-12 md:py-16 lg:py-20">

        <section className="text-center max-w-[620px] mx-auto">
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-strange-pink">Candle Care</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] leading-[1] mt-5!">Getting the most from your MaRyDi bouquet</h1>
          <p className="text-sm text-black/50 leading-6 max-w-[420px] mx-auto mt-5!">A little care goes a long way — here&apos;s how to burn, store, and enjoy your candle bouquet safely from first light to last.</p>
        </section>

        <section className="bg-[#683c51] text-white rounded-[22px] mt-12! md:mt-16! px-6! sm:px-8! lg:px-10! py-8! md:py-10!">
          <h2 className="font-serif text-2xl sm:text-3xl">Four steps to a better burn</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mt-8">
            {steps.map((step, index) => (
              <div key={step.number} className={`py-5 sm:px-5 lg:px-6 ${index !== 0 ? "border-t sm:border-t-0 sm:border-l border-white/10" : ""} ${index === 2 ? "sm:border-l-0 lg:border-l" : ""}`}>
                <p className="text-xs italic text-[#d5aa75]">{step.number}</p>
                <h3 className="font-serif text-base mt-4">{step.title}</h3>
                <p className="text-xs leading-5 text-white/65 mt-3">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-center mt-14! md:mt-20!">
          <div className="w-full max-w-[360px] sm:max-w-[430px] lg:max-w-none mx-auto">
            <img src="/guide.png" alt="Candle care" className="w-full aspect-[0.92] object-cover rounded-[34%_34%_50%_50%]"></img>
          </div>

          <div>
            <h2 className="font-serif text-3xl sm:text-4xl">A few safety notes</h2>

            <div className="mt-6!">
              {safety.map(({ icon: Icon, title, text }, index) => (
                <div key={title} className={`grid grid-cols-[28px_1fr] gap-4 py-5! ${index !== 0 ? "border-t border-black/10" : ""}`}>
                  <Icon size={17} className="text-[#7b425d] mt-1" />
                  <div className="m-0!">
                    <h3 className="text-sm font-medium">{title}</h3>
                    <p className="text-xs sm:text-sm text-black/45 leading-5 mt-1!">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-[650px] mx-auto mt-20! md:mt-28!">
          <div className="text-center">
            <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#7b425d]">— &nbsp; Questions</p>
            <h2 className="font-serif text-3xl sm:text-4xl mt-4!">Frequently asked</h2>
          </div>

          <div className="mt-8! border-t border-black/10">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-black/10">
                <summary className="list-none cursor-pointer flex items-center justify-between gap-6 py-5!">
                  <span className=" m-0! font-serif text-base sm:text-lg">{faq.question}</span>
                  <span className="shrink-0 text-[#7b425d] p-0!">
                    <Plus size={16} className="group-open:hidden" />
                    <Minus size={16} className="hidden group-open:block" />
                  </span>
                </summary>
                <p className="text-sm text-black/50 leading-6 pb-5! max-w-[560px] m-0! ">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-16! md:mt-24! bg-[#f1e8db] border border-black/5 rounded-[22px] px-6! sm:px-8! lg:px-10! py-8! md:py-10!">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl">Still have a question?</h2>
              <p className="text-sm text-black/50 leading-5 mt-3! max-w-[340px]">Send us a message and we&apos;ll get back to you within a day, usually sooner.</p>
            </div>

            <a href="/contact" className="self-start md:self-auto inline-flex items-center justify-center h-[44px] px-7! rounded-full bg-[#683c51] text-white text-[11px] font-semibold tracking-[0.08em] uppercase hover:opacity-90 transition">Contact us</a>
          </div>
        </section>

      </div>
    </main>
  );
}