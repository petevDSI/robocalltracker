import type { Metadata } from "next";
import "../unwanted.css";
import Upload from "./Upload";

export const metadata: Metadata = { title: "Upload the book file", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <div className="bk">
      <main id="content" tabIndex={-1}>
        <section><div className="bk-narrow">
          <h2>Upload the book file</h2>
          <p>Choose Unwanted-by-Pete-Volk.pdf. Only that exact file is accepted. Once it is saved, the PDF is on sale.</p>
          <Upload />
        </div></section>
      </main>
    </div>
  );
}
