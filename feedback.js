// Opiniões públicas (secção #opinioes): lê e escreve na tabela `feedback`
// do Supabase pela API REST, sem bibliotecas. Ver website/supabase/feedback.sql.
//
// Preencher com Project Settings → API do Supabase. A chave "anon"/"publishable"
// é pública de propósito (as regras da tabela é que protegem os dados).
// Enquanto estiverem vazias, a secção fica escondida.
const SUPABASE_URL = "https://coofkavdfnigihgfeomy.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_vytyjMqGsPfsteUYgYns9A_Ayss0vHE";

const section = document.getElementById("opinioes");
if (section && SUPABASE_URL && SUPABASE_ANON_KEY) start(section);

function start(section) {
  section.hidden = false;
  for (const el of document.querySelectorAll("[data-opinioes]")) el.hidden = false;
  const api = `${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/feedback`;
  const headers = { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` };
  const form = section.querySelector("form");
  const list = section.querySelector(".opinioes__lista");
  const status = section.querySelector(".opinioes__estado");
  const button = form.querySelector("button");
  const date = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", year: "numeric" });

  async function load() {
    try {
      const res = await fetch(`${api}?select=name,message,created_at&order=created_at.desc&limit=30`, { headers });
      if (!res.ok) throw new Error(res.status);
      render(await res.json());
    } catch {
      list.replaceChildren(item(null, "Não foi possível carregar as opiniões agora."));
    }
  }

  function item(entry, fallback) {
    const li = document.createElement("li");
    li.className = "opinioes__item";
    if (!entry) { li.textContent = fallback; return li; }
    const meta = document.createElement("p");
    meta.className = "opinioes__meta";
    meta.textContent = `${entry.name || "Anónimo"} · ${date.format(new Date(entry.created_at))}`;
    const text = document.createElement("p");
    text.className = "opinioes__texto";
    text.textContent = entry.message;
    li.append(meta, text);
    return li;
  }

  function render(entries) {
    list.replaceChildren(...(entries.length ? entries.map((e) => item(e)) : [item(null, "Ainda não há opiniões. Sê o primeiro.")]));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (data.get("site")) return; // campo-armadilha: só robôs o preenchem
    const name = String(data.get("nome") || "").trim().slice(0, 40) || null;
    const message = String(data.get("mensagem") || "").trim();
    if (message.length < 3) { status.textContent = "Escreve pelo menos umas palavras."; return; }
    button.disabled = true;
    status.textContent = "A enviar…";
    try {
      const res = await fetch(api, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ name, message: message.slice(0, 1000) }),
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = "Obrigado! A tua opinião já está publicada.";
      await load();
    } catch {
      status.textContent = "Não foi possível enviar. Tenta outra vez daqui a pouco.";
    } finally {
      button.disabled = false;
    }
  });

  load();
}
