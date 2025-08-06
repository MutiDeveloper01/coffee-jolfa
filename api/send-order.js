export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Only POST requests allowed" });
  }

  try {
    const { cart } = req.body;

    const total = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const orderSummary = cart
      .map((item) => `${item.emoji || ""} ${item.name} x${item.quantity}`)
      .join("\n");

    const message = `
📥 سفارش جدید از منو:

${orderSummary}

💰 مجموع: ${total.toLocaleString()} تومان
🕒 زمان ثبت: ${new Date().toLocaleString("fa-IR")}
`;

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    const telegramRes = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: message }),
      }
    );

    if (!telegramRes.ok) {
      return res.status(500).json({ message: "Telegram error" });
    }

    return res.status(200).json({ message: "Order sent!" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Internal server error", error: err.message });
  }
}
