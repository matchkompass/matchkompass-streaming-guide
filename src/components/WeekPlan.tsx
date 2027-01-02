import { providerColor, providerLabel } from "@/lib/providerColor";

export interface PlanDay {
  day: string;
  note?: string;
  /** Letzter Tag, an dem der Eintrag noch gilt, JJJJ-MM-TT */
  until?: string;
  slots: { time?: string; what: string; on: string[] }[];
}

/** Sendeplan: Tag, Anstoß, was läuft, bei welchem Sender */
const WeekPlan = ({ days }: { days: PlanDay[] }) => {
  // Alles, was läuft, beginnt auf einer Linie. Zwei Anstoßzeiten brauchen mehr Platz.
  const width = days.some(day => day.slots.some(({ time }) => time && time.length > 5)) ? "sm:w-32" : "sm:w-11";

  return (
  <div className="card divide-y divide-gray-100">
    {days.map(({ day, note, slots }) => (
      <section key={day + (note ?? "")} className="px-5 py-5 sm:grid sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4 sm:px-6">
        <h3 className="font-medium text-gray-900">
          {day}{" "}
          {note && <span className="block text-sm font-normal text-gray-600">{note}</span>}
        </h3>
        <ul className="mt-3 space-y-4 sm:mt-0 sm:space-y-3">
          {slots.map(({ time, what, on }) => (
            <li key={`${time}-${what}`} className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="min-w-0 flex-1 basis-56 text-gray-700">
                {time && <span className={`mr-3 font-medium tabular-nums text-gray-900 sm:inline-block ${width}`}>{time}</span>}
                {what}
              </p>
              <ul aria-label="Sender" className="flex flex-wrap gap-1.5">
                {on.map(name => (
                  <li key={name} className="chip">
                    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: providerColor({ provider_name: name }) }} />
                    {providerLabel({ provider_name: name })}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
  );
};

export default WeekPlan;
