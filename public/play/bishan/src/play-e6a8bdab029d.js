
const ordinary = new URL("./runtime-J5BDOJY7.js", import.meta.url);
const packed = new URL("./runtime-e6a8bdab029d.bin", import.meta.url);
const shared = new URL("./runtime-YEMXPQD7.js", import.meta.url).href;

async function unpack() {
  if (typeof DecompressionStream !== 'function') return null;
  try {
    const response = await fetch(packed);
    if (!response.ok || !response.body) return null;
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    const code = await new Response(stream).text();
    const source = 'const __bishanEngineUrl=' + JSON.stringify(ordinary.href) + ';\n' +
      code.replace('"__BISHAN_SHARED_MODULE__"', JSON.stringify(shared));
    return URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
  } catch {
    return null;
  }
}

const source = await unpack();
if (!source) {
  await import(ordinary.href);
} else {
  try {
    await import(source);
  } catch (error) {
    if (!/Failed to fetch dynamically imported module|Importing a module script failed|Content Security Policy/i.test(error.message)) throw error;
    await import(ordinary.href);
  } finally {
    URL.revokeObjectURL(source);
  }
}
