// node test.js: runs the page script against a minimal DOM stub.
const fs = require("fs"), assert = require("assert");
const src = fs.readFileSync(__dirname + "/index.html", "utf8").match(/<script>([\s\S]*)<\/script>/)[1];
const els = {};
const document = { getElementById: id => els[id] ??= { value: "", replaceChildren() {}, append() {} } };
const api = new Function("document", "location", "window", src + "; return { draw, encode, decode };")(
  document, { hash: "", href: "x" }, {});
document.getElementById("names").value = "Ana\nBruno\nCarla\nJoão\nEva";
document.getElementById("excluded").value = "ana, Bruno";
for (let i = 0; i < 2000; i++) {
  const p = api.draw();
  assert.strictEqual(new Set(p.map(x => x.r)).size, 5);
  for (const { g, r } of p) {
    assert.notStrictEqual(g, r);
    assert(!(["Ana", "Bruno"].includes(g) && ["Ana", "Bruno"].includes(r)));
  }
  assert.deepStrictEqual(api.decode(api.encode(p[3])), p[3]);
}
els.excluded.value = "Ana, Bruno\nAna, Carla\nAna, João\nAna, Eva";
assert.throws(api.draw, /No valid draw/);
console.log("ok");
