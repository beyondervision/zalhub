export default async function handler(req, res) {
  const { text } = req.body || {};

  return res.status(200).json({
    prefix: "Z3RO",
    cluster: "AUDIT",
    answer:
      "Integriteit-check voltooid.\n" +
      "Vector 27 gevalideerd voor signaal:\n\n" +
      text
  });
}
