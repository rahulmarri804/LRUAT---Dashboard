export function parseCsvToEvents(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const header = lines[0].split(",").map((h) => h.trim());
  const idxTs = header.indexOf("ts");
  const idxType = header.indexOf("resource_type");
  const idxId = header.indexOf("resource_id");
  const idxAmount = header.indexOf("amount");

  const events = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length !== header.length) continue;

    const ts = idxTs >= 0 ? cols[idxTs].trim() : "";
    const type = idxType >= 0 ? cols[idxType].trim() : "";
    const id = idxId >= 0 ? cols[idxId].trim() : "";
    const amt = idxAmount >= 0 ? Number(cols[idxAmount].trim()) : NaN;

    if (!type || !id || !ts || !Number.isFinite(amt)) continue;

    events.push({
      ts,
      resource_type: type,
      resource_id: id,
      amount: amt,
    });
  }

  return events;
}