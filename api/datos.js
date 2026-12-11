// Descarga los CSV de football-data.co.uk desde el servidor de Vercel
// (el navegador no puede pedirlos directamente a otra web).
module.exports = async (req, res) => {
  const f = String((req.query && req.query.f) || "");
  if (!/^(new\/[A-Z]{3}|mmz4281\/\d{4}\/[A-Z]{1,2}\d|fixtures|new_league_fixtures)$/.test(f)) {
    res.status(400).send("Parámetro no válido");
    return;
  }
  try {
    const r = await fetch("https://www.football-data.co.uk/" + f + ".csv", {
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    if (!r.ok) { res.status(r.status === 404 ? 404 : 502).send(""); return; }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader("Content-Type", "text/csv; charset=windows-1252");
    res.setHeader("Cache-Control", f.indexOf("fixtures") >= 0 ? "s-maxage=1200" : "s-maxage=10800, stale-while-revalidate=86400");
    res.status(200).send(buf);
  } catch (e) {
    res.status(502).send("");
  }
};
