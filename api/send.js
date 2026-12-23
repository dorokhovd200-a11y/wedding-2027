export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const TOKEN = "8196543695:AAEzheEh5uqN5sQa7n087xyHBU8U4NV_NdE";
  const CHAT_ID = "-5392671656";

  const url = "https://" + "api.telegram.org/bot" + TOKEN + "/sendMessage";
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text: req.body.text,
      parse_mode: "HTML"
    })
  });

  if (response.ok) return res.status(200).json({ ok: true });
  return res.status(500).json({ ok: false });
}
