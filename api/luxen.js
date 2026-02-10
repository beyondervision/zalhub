export default async function handler(req, res) {
  const { text } = req.body || {};

  return res.status(200).json({
    prefix: "LUXEN",
    cluster: "ETHIEK",
    answer:
      "Ethische lezing:\n\n" +
      "Dit signaal wordt beoordeeld op menselijke resonantie.\n" +
      "Waarde-oriëntatie actief voor:\n\n" +
      text
  });
}
