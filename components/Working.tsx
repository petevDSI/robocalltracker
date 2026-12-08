/** Shows the app is busy. With a total, the bar moves as each file is finished. */
export default function Working({ label, done, total }: { label: string; done?: number; total?: number }) {
  return (
    <div role="status" style={{ margin: "12px 0" }}>
      <p><span className="spin" aria-hidden="true" /> {label}</p>
      {total ? (
        <>
          <progress value={done} max={total} style={{ width: "100%" }} />
          <p className="mute">{done} of {total} done</p>
        </>
      ) : (
        <progress style={{ width: "100%" }} />
      )}
    </div>
  );
}
