const CONFIG = {
  groomName: "ДАНИЛ",
  brideName: "АНЯ",
  weddingDateISO: "2027-07-27T15:30:00+05:00",
  friendsTelegramChatUrl: "https://t.me",
  telegramBotToken: "8196543695:AAEzheEh5uqN5sQa7n087xyHBU8U4NV_NdE",
  telegramChatId: "-5392671656" // Замени на -100xxxxxxxxxx после создания группы с Аней
};

document.getElementById("groom-name").textContent = CONFIG.groomName;
document.getElementById("bride-name").textContent = CONFIG.brideName;
document.getElementById("tg-chat-link").href = CONFIG.friendsTelegramChatUrl;

const params = new URLSearchParams(window.location.search);
const guest = params.get("guest");
if (guest) {
  document.getElementById("guest-greeting").textContent = `Дорогой(ая) ${guest}!`;
  document.getElementById("input-name").value = guest;
}
if (params.get("plusone") === "0") document.getElementById("plusone-block").style.display = "none";
if (params.get("role") === "friend") document.getElementById("memories-section").style.display = "block";

function togglePartner(show) {
  const input = document.getElementById("partner-name-input");
  input.style.display = show ? "block" : "none";
  input.required = show;
}
function toggleAllergy(show) {
  const input = document.getElementById("allergy-details-input");
  input.style.display = show ? "block" : "none";
  input.required = show;
}
function toggleWine(id, show) {
  document.getElementById(id).style.display = show ? "flex" : "none";
}

const musicBtn = document.getElementById("music-toggle");
const bgMusic = document.getElementById("bg-music");
let isPlaying = false;
musicBtn.addEventListener("click", () => {
  if (isPlaying) { bgMusic.pause(); musicBtn.textContent = "🎵 Музыка: Выкл"; }
  else { bgMusic.play().catch(() => {}); musicBtn.textContent = "🎶 Музыка: Вкл"; }
  isPlaying = !isPlaying;
});

function updateTimer() {
  const diff = new Date(CONFIG.weddingDateISO).getTime() - Date.now();
  if (diff <= 0) return;
  document.getElementById("days").textContent = String(Math.floor(diff / 86400000)).padStart(2, "0");
  document.getElementById("hours").textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
  document.getElementById("minutes").textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
  document.getElementById("seconds").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
}
setInterval(updateTimer, 1000);
updateTimer();

document.getElementById("rsvp-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("submit-btn");
  const status = document.getElementById("form-status");
  btn.disabled = true; btn.textContent = "Отправляем...";

  const fd = new FormData(e.target);
  let plusOneText = "Без вопроса +1";
  if (params.get("plusone") !== "0") {
    plusOneText = fd.get("plusone") === "Да" ? `Да (${fd.get("partner_name") || "не указано"})` : "Нет";
  }

  const drinks = fd.getAll("drinks").map(d => {
    if (d === "Белое вино") return `Белое вино (${fd.get("white_type")})`;
    if (d === "Красное вино") return `Красное вино (${fd.get("red_type")})`;
    return d;
  }).join(", ") || "Не выбрано";

  const text = [
    "💍 <b>Новая анкета гостя (27.07.2027)!</b>",
    `👤 <b>Гость:</b> ${fd.get("name")}`,
    `📞 <b>Телефон:</b> ${fd.get("phone")}`,
    `✅ <b>Присутствие:</b> ${fd.get("attendance")}`,
    `👫 <b>Пара (+1):</b> ${plusOneText}`,
    `🥂 <b>Напитки:</b> ${drinks}`,
    `🏨 <b>Размещение:</b> ${fd.get("stay") || "Не требуется"}`,
    `⚠️ <b>Аллергия:</b> ${fd.get("has_allergy") === "Да" ? `Да (${fd.get("allergy_details") || "не указано"})` : "Нет"}`
  ].join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${CONFIG.telegramBotToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CONFIG.telegramChatId, text, parse_mode: "HTML" })
    });
    if (!res.ok) throw new Error();
    status.style.color = "#6B7A43";
    status.textContent = "Спасибо! Ваш ответ отправлен молодожёнам.";
    e.target.reset();
  } catch {
    status.style.color = "#E06D6D";
    status.textContent = "Ошибка отправки. Убедитесь, что написали боту /start.";
  } finally {
    btn.disabled = false; btn.textContent = "Отправить ответ";
  }
});