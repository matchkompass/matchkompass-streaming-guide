/** Erklärt das Sternchen, steht auf jeder Seite mit Knöpfen zu den Anbietern */
const AdNote = ({ className = "" }: { className?: string }) => (
  <p className={`max-w-prose text-sm text-gray-600 ${className}`}>
    * Werbelink: Schließt du darüber ab, bekommen wir eine Provision. Dein Preis bleibt gleich, und auf die Reihenfolge hat das keinen Einfluss.
  </p>
);

export default AdNote;
