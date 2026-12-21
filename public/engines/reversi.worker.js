// Runs the C++ Reversi engine (reversi.wasm) off the main thread so the page never freezes while it thinks.
let f = null;
const ready = fetch("/engines/reversi.wasm")
  .then((r) => { if (!r.ok) throw new Error("wasm " + r.status); return r.arrayBuffer(); })
  .then((b) => WebAssembly.instantiate(b, {}))
  .then((m) => { f = m.instance.exports; postMessage({ type: "ready" }); })
  .catch((e) => postMessage({ type: "failed", error: String(e) }));
onmessage = async (e) => {
  const m = e.data;
  await ready;
  if (!f) return postMessage({ id: m.id, type: "failed" });
  const sq = f.best_move(m.plo, m.phi, m.olo, m.ohi, m.depth, m.exact, m.limit);
  postMessage({ id: m.id, type: "move", sq, nodes: f.nodes_searched() });
};
