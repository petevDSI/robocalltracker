// "Caught Call" mark and wordmark from the RoboCall Tracker design brief.
export default function Logo({ onDark = false, stacked = false }: { onDark?: boolean; stacked?: boolean }) {
  return (
    <span className={`logo${onDark ? " on-dark" : ""}${stacked ? " stacked" : ""}`}>
      <svg viewBox="0 0 660 660" aria-hidden="true">
        <rect width="660" height="660" rx="135" fill={onDark ? "#0A2F7A" : "#001949"} />
        <path d="M80 205V138A60 60 0 0 1 140 78h65M455 78h65a60 60 0 0 1 60 60v67M580 455v65a60 60 0 0 1-60 60h-65M205 580h-65a60 60 0 0 1-60-60v-65" fill="none" stroke="#0ABFDC" strokeWidth="46" strokeLinecap="round"/>
        <g fill="none" stroke="#fff" strokeLinecap="round"><path d="M221 212l7 52M398 429l50 7" strokeWidth="124"/><path d="M228 262Q272 382 400 430" strokeWidth="80"/></g><circle cx="422" cy="237" r="63" fill="#FF5C02"/>
      </svg>
      <span className="word">RoboCall <em>Tracker</em></span>
    </span>
  );
}
