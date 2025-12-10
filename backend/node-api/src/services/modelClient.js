  import fetch from "node-fetch";

const FASTAPI_URL = process.env.FASTAPI_URL || "http://localhost:8000";

export async function modelScore(featureRows) {
  try {
    const res = await fetch(`${FASTAPI_URL}/score`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ X: featureRows }),
    });
    if (!res.ok) throw new Error(`model /score ${res.status}`);
    const data = await res.json();
    const scores = Array.isArray(data?.scores) ? data.scores : [];
    const explanations = Array.isArray(data?.explanations) ? data.explanations : [];
    const topFeatures = explanations.map((arr) => {
      const pairs = arr.map((d) => [d.feature, String(d.value)]);
      return pairs;
    });

    return {
      scores,
      top_features: topFeatures,
      explanations,
    };
  } catch (e) {
    const scores = featureRows.map((r) => {
      const z = Number(r.amount_z ?? 0);
      return 1.0 / (1.0 + Math.exp(-z));
    });
    const explanations = featureRows.map((r) => ([
      { feature: "amount_z", value: Number(r.amount_z ?? 0), contribution: Number(r.amount_z ?? 0) },
      { feature: "amount", value: Number(r.amount ?? 0), contribution: 0 },
      { feature: "hour", value: Number(r.hour ?? 0), contribution: 0 },
      { feature: "dow", value: Number(r.dow ?? 0), contribution: 0 },
    ]));
    const top_features = explanations.map((arr)=> arr.map(d => [d.feature, String(d.value)]));
    return { scores, top_features, explanations };
  }
}