/** "?" help under an upload box. The pictures are drawn examples with made-up 555 numbers. */
function Phone({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="eg">
      <div className="eg-phone" aria-hidden="true">{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function UploadHelp({ kind }: { kind: "voicemail" | "screenshot" }) {
  return (
    <details className="help">
      <summary><span className="q" aria-hidden="true">?</span> {kind === "voicemail" ? "How do I get the voicemail file?" : "Which screenshot should I take?"}</summary>
      {kind === "voicemail" ? (
        <>
          <p><b>On an iPhone</b></p>
          <ol>
            <li>Open the Phone app.</li>
            <li>Tap <b>Voicemail</b>. No Voicemail button? Tap <b>Calls</b>, then the filter button, then <b>Voicemails</b>.</li>
            <li>Tap the message.</li>
            <li>Tap the Share button (a box with an arrow), then <b>Save to Files</b>.</li>
            <li>Come back here, tap the upload box and pick that file.</li>
          </ol>
          <Phone caption="Example: the Share button on an open voicemail">
            <b>(844) 555-0142</b>
            <span>December 3 at 7:02 PM</span>
            <span className="eg-bar">▶ 0:00 ─────── 0:38</span>
            <span className="eg-mark">⇧ Share</span>
          </Phone>
          <p className="mute"><b>Android</b> differs by phone. Open the voicemail and look for Share or Save. Don&apos;t re-record it off a speaker, and don&apos;t delete the original.</p>
        </>
      ) : (
        <>
          <p><b>Best:</b> the screen for one call, showing the number, date, time and length.</p>
          <Phone caption="Best: everything about one call">
            <b>(844) 555-0142</b>
            <span className="eg-mark">December 3, 2026 at 7:02 PM</span>
            <span>Voicemail, 38 seconds</span>
            <span>&quot;Hi, I&apos;m calling about your loan…&quot;</span>
          </Phone>
          <p><b>Also useful:</b> your call list, to show repeat calls. It may show only a weekday, so check the date.</p>
          <Phone caption="Also useful: the call list">
            <span><b>(844) 555-0142</b> Thursday</span>
            <span><b>(308) 555-0177</b> Wednesday</span>
            <span><b>(844) 555-0142</b> Monday</span>
          </Phone>
          <p className="mute">On an iPhone with no home button, press the side button and volume up together. Cover or leave out anything private.</p>
        </>
      )}
    </details>
  );
}
