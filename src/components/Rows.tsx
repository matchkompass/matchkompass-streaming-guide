/** Karte mit Begriff links und Erklärung rechts */
const Rows = ({ rows }: { rows: [string, string][] }) => (
  <dl className="card divide-y divide-gray-100">
    {rows.map(([term, text]) => (
      <div key={term + text} className="px-5 py-4 sm:grid sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4 sm:px-6">
        <dt className="font-medium text-gray-900">{term}</dt>
        <dd className="mt-1 whitespace-pre-line tabular-nums text-gray-700 sm:mt-0">{text}</dd>
      </div>
    ))}
  </dl>
);

export default Rows;
