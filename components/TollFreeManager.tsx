"use client";
import { useState } from "react";
import { saveManager } from "@/lib/store";
import { describeManager, parseSomos, SOMOS_SEARCH, type Manager } from "@/lib/tollfree";
import { digits } from "@/lib/rules";

/** The user searches Somos themselves, pastes the answer, and checks what will be saved. */
export default function TollFreeManager({ number, saved, onSaved }: { number: string; saved?: Manager; onSaved: () => unknown }) {
  const [editing, setEditing] = useState(false);
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const id = `tf-${digits(number)}`;

  function read(text: string) {
    const found = parseSomos(text, number);
    setCompany(found.company);
    setPhone(found.phone);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim()) return setError("Enter the company name.");
    try {
      await saveManager(digits(number), { company: company.trim(), phone: phone.trim(), at: new Date().toISOString() });
      setEditing(false);
      setError("");
      await onSaved();
    } catch {
      setError("Could not save. Try again.");
    }
  }

  if (saved && !editing)
    return (
      <>
        <p>{describeManager(saved)}</p>
        <button type="button" className="link" onClick={() => { setCompany(saved.company); setPhone(saved.phone); setEditing(true); }}>Check again or fix</button>
      </>
    );

  return (
    <form onSubmit={save}>
      <p>1. On the Somos page, pick area code <b>{digits(number).slice(0, 3)}</b>, type <b className="num">{digits(number).slice(3)}</b> and tap Submit.</p>
      <p><a href={SOMOS_SEARCH} target="_blank" rel="noopener noreferrer">Find who manages this number</a></p>
      <div className="field"><label htmlFor={`${id}-paste`}>2. Paste what Somos shows</label><textarea id={`${id}-paste`} rows={3} maxLength={2000} onChange={(e) => read(e.target.value)} /></div>
      <div className="field"><label htmlFor={`${id}-co`}>3. Check the company name</label><input id={`${id}-co`} maxLength={80} value={company} onChange={(e) => setCompany(e.target.value)} /></div>
      <div className="field"><label htmlFor={`${id}-ph`}>Referral phone, if shown</label><input id={`${id}-ph`} maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
      <button className="btn">Save</button>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
