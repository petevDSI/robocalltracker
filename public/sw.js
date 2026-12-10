// Only job: catch files shared from another app (Android) and keep them on this device.
// It caches nothing and touches no other request.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === "POST" && url.pathname === "/share-target") event.respondWith(receive(event.request));
});

async function receive(request) {
  try {
    const files = (await request.formData()).getAll("files").filter((f) => f instanceof File && f.size);
    await keep(files);
  } catch (error) {
    console.error("share failed", error);
  }
  return Response.redirect("/add?pending=1", 303);
}

// Same database and "pending" record as lib/store.ts. Change both together.
function keep(files) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("robocalltracker", 1);
    open.onupgradeneeded = () => {
      for (const name of ["calls", "files", "filings"]) open.result.createObjectStore(name, { keyPath: "id" });
      open.result.createObjectStore("settings");
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("settings", "readwrite");
      const store = tx.objectStore("settings");
      const old = store.get("pending");
      // A voicemail shared, then a screenshot: both wait together until the call is saved.
      old.onsuccess = () => store.put({ files: [...(old.result?.files ?? []), ...files], keys: old.result?.keys ?? [] }, "pending");
      tx.oncomplete = () => { open.result.close(); resolve(); };
      tx.onerror = () => reject(tx.error);
    };
  });
}
