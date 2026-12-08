import { clock, fccLink } from "@/lib/fcc";
import { dateOnly } from "@/lib/format";
import type { Call } from "@/lib/types";

export default function FccReport({ call, ownNumber }: { call: Call; ownNumber: string }) {
  return (
    <div className="card">
      <p><b>Date to enter on the FCC form: {dateOnly(call.when.slice(0, 10))}</b> {clock(call.when) && <span className="mute">({clock(call.when)})</span>}</p>
      {!call.timeConfirmed && <p className="mute">You have not confirmed this date and time. Check your call log first.</p>}
      <p><a className="btn" href={fccLink(call, ownNumber)} target="_blank" rel="noopener noreferrer">Open FCC form, filled in</a></p>
      <p className="mute">The call details are filled in for you. Add the date, your name, address, email and phone number, read it over, then submit it yourself. The FCC form says your information will most likely be shared with the provider you select.</p>
    </div>
  );
}
