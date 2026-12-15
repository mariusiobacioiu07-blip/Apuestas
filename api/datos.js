// Descarga los CSV de football-data.co.uk desde el servidor de Vercel
// (el navegador no puede pedirlos directamente a otra web).
module.exports = async (req, res) => {
  const f = String((req.query && req.query.f) || "");
  if (!/^(new\/[A-Z]{3}|mmz4281\/\d{4}\/(?:[A-Z]{1,2}\d|EC)|fixtures|new_league_fixtures)$/.test(f)) {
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
    res.setHeader("Cache-Control", "public, s-maxage=" + (f === "fixtures" || f === "new_league_fixtures" ? 3600 : 21600) + ", stale-while-revalidate=3600");
    res.status(200).send(buf);
  } catch (e) {
    res.status(502).send("");
  }
};
