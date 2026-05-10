import { useState, useRef, useCallback } from "react";

const STEPS = [
  { id: "cliente", label: "Cliente", icon: "👤" },
  { id: "marca", label: "Marca", icon: "🎨" },
  { id: "estrategia", label: "Estratégia", icon: "🎯" },
  { id: "conteudo", label: "Conteúdo", icon: "✍️" },
  { id: "referencias", label: "Referências", icon: "📎" },
];

const FIELDS = {
  cliente: [
    { id: "nome", label: "Nome completo / Razão social", type: "text" },
    { id: "especialidade", label: "Especialidade ou segmento", type: "text" },
    { id: "cidade", label: "Cidade e estado", type: "text" },
    { id: "email", label: "E-mail de contato", type: "text" },
    { id: "whatsapp", label: "WhatsApp", type: "text" },
    { id: "sobre", label: "Fale sobre você e sua trajetória", type: "textarea" },
    { id: "diferenciais", label: "Quais são seus principais diferenciais?", type: "textarea" },
    { id: "publico", label: "Descreva seu público-alvo ideal", type: "textarea" },
  ],
  marca: [
    { id: "cores", label: "Cores da marca (se tiver)", type: "text" },
    { id: "fonte", label: "Fontes ou estilo visual preferido", type: "text" },
    { id: "tom", label: "Tom de voz da marca", type: "select", options: ["Formal e técnico", "Acessível e próximo", "Inspiracional", "Educativo", "Descontraído"] },
    { id: "personalidade", label: "Como você quer ser percebido pelo público?", type: "textarea" },
    { id: "nao_gosta", label: "O que você NÃO quer na sua comunicação?", type: "textarea" },
    { id: "referencias_marca", label: "Cite marcas ou profissionais que admira visualmente", type: "textarea" },
  ],
  estrategia: [
    { id: "objetivo", label: "Qual é o principal objetivo do marketing agora?", type: "select", options: ["Atrair novos pacientes/clientes", "Posicionamento e autoridade", "Vender um produto/serviço específico", "Crescer seguidores", "Lançar no digital"] },
    { id: "meta_90", label: "Qual é sua meta para os próximos 90 dias?", type: "textarea" },
    { id: "canais", label: "Quais canais usa hoje? (Instagram, WhatsApp, Google...)", type: "text" },
    { id: "frequencia", label: "Com que frequência quer postar?", type: "select", options: ["Diariamente", "3-5x por semana", "2-3x por semana", "1x por semana", "A definir"] },
    { id: "dores_marketing", label: "Qual é sua maior dificuldade com marketing hoje?", type: "textarea" },
    { id: "concorrentes", label: "Quem são seus principais concorrentes?", type: "textarea" },
    { id: "orcamento", label: "Você tem orçamento para tráfego pago?", type: "select", options: ["Sim, já invisto", "Sim, quero começar", "Não por enquanto", "Prefiro não informar"] },
  ],
  conteudo: [
    { id: "temas", label: "Quais temas você domina e quer abordar?", type: "textarea" },
    { id: "formato_preferido", label: "Formatos de conteúdo preferidos", type: "select", options: ["Carrosséis educativos", "Reels / vídeos curtos", "Stories", "Posts estáticos", "Todos os formatos"] },
    { id: "participacao", label: "Você quer aparecer nos conteúdos?", type: "select", options: ["Sim, bastante", "Às vezes", "Prefiro não aparecer", "A definir"] },
    { id: "restricoes", label: "Alguma restrição ética ou profissional que devemos respeitar?", type: "textarea" },
    { id: "historias", label: "Compartilhe casos de sucesso ou histórias marcantes (sem dados sigilosos)", type: "textarea" },
    { id: "perguntas_frequentes", label: "Quais perguntas seu público faz com frequência?", type: "textarea" },
  ],
  referencias: [
    { id: "instagram", label: "Perfil do Instagram", type: "text" },
    { id: "site", label: "Site ou link de agendamento", type: "text" },
    { id: "logo", label: "Link da logo ou pasta de arquivos", type: "text" },
    { id: "links_extras", label: "Outros links importantes", type: "textarea" },
    { id: "playlist", label: "Link de playlist (Spotify ou YouTube)", type: "text" },
    { id: "observacoes", label: "Observações finais ou pedidos especiais", type: "textarea" },
  ],
};

const CHECKLIST = [
  { id: "c1", text: "Reunião de boas-vindas realizada" },
  { id: "c2", text: "Contrato assinado" },
  { id: "c3", text: "Briefing completo preenchido" },
  { id: "c4", text: "Acesso às redes sociais concedido" },
  { id: "c5", text: "Logo e materiais recebidos" },
  { id: "c6", text: "Reunião de estratégia agendada" },
  { id: "c7", text: "Calendário editorial aprovado" },
  { id: "c8", text: "Primeiro conteúdo enviado" },
];

const CATEGORY_LABELS = {
  cliente: "Informações do Cliente",
  marca: "Identidade de Marca",
  estrategia: "Estratégia",
  conteudo: "Conteúdo",
  referencias: "Referências & Links",
};

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; } catch { return initial; }
  });
  const set = useCallback(v => {
    setVal(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
  }, [key]);
  return [val, set];
}

function AudioRecorder({ onSave }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const mr = useRef(null);
  const chunks = useRef([]);
  const timer = useRef(null);

  async function start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mr.current = new MediaRecorder(stream);
    chunks.current = [];
    mr.current.ondataavailable = e => chunks.current.push(e.data);
    mr.current.onstop = () => {
      const blob = new Blob(chunks.current, { type: "audio/webm" });
      onSave(blob);
      stream.getTracks().forEach(t => t.stop());
    };
    mr.current.start();
    setRecording(true);
    setSeconds(0);
    timer.current = setInterval(() => setSeconds(s => s + 1), 1000);
  }

  function stop() {
    mr.current?.stop();
    setRecording(false);
    clearInterval(timer.current);
  }

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <button onClick={recording ? stop : start} style={{
        background: recording ? "var(--color-background-danger)" : "var(--color-background-primary)",
        color: recording ? "var(--color-text-danger)" : "var(--color-text-primary)",
        borderColor: recording ? "var(--color-border-danger)" : "var(--color-border-secondary)"
      }}>
        {recording ? "⏹ Parar" : "🎙 Gravar áudio"}
      </button>
      {recording && <span style={{ fontSize: 13, color: "var(--color-text-danger)", fontVariantNumeric: "tabular-nums" }}>{fmt(seconds)}</span>}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useLocalStorage("ag_tab", "briefing");
  const [step, setStep] = useLocalStorage("ag_step", 0);
  const [answers, setAnswers] = useLocalStorage("ag_answers", {});
  const [checklist, setChecklist] = useLocalStorage("ag_checklist", {});
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useLocalStorage("ag_files", []);
  const fileInputRef = useRef();

  const currentStep = STEPS[step];
  const fields = FIELDS[currentStep.id];

  const totalFields = Object.values(FIELDS).flat().length;
  const filledFields = Object.keys(answers).filter(k => answers[k] && answers[k].trim()).length;
  const progress = Math.round((filledFields / totalFields) * 100);
  const checklistDone = Object.values(checklist).filter(Boolean).length;

  function updateAnswer(id, val) {
    setAnswers({ ...answers, [id]: val });
    setSaved(false);
    setTimeout(() => setSaved(true), 600);
  }

  function toggleChecklist(id) {
    setChecklist({ ...checklist, [id]: !checklist[id] });
  }

  function buildSummary() {
    let text = "📋 RESUMO DO BRIEFING\n═══════════════════════════════\n\n";
    for (const [cat, label] of Object.entries(CATEGORY_LABELS)) {
      const filled = FIELDS[cat].filter(f => answers[f.id]?.trim());
      if (!filled.length) continue;
      text += `▸ ${label.toUpperCase()}\n`;
      for (const f of filled) text += `• ${f.label}\n  ${answers[f.id]}\n\n`;
    }
    return text;
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(buildSummary()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function sendWhatsApp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(buildSummary().substring(0, 1500))}`, "_blank");
  }

  function handleFileUpload(e) {
    const newFiles = Array.from(e.target.files).map(f => ({
      name: f.name, size: (f.size / 1024).toFixed(1) + " KB", type: f.type
    }));
    setUploadedFiles([...uploadedFiles, ...newFiles]);
  }

  const playlistUrl = answers["playlist"] || "";
  const isSpotify = playlistUrl.includes("spotify");
  const isYoutube = playlistUrl.includes("youtube") || playlistUrl.includes("youtu.be");

  const tabs = [
    { id: "briefing", label: "Briefing", icon: "📝" },
    { id: "checklist", label: "Onboarding", icon: "✅" },
    { id: "resumo", label: "Resumo", icon: "📄" },
  ];

  const s = {
    card: { background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: "var(--border-radius-lg)", padding: "1.5rem" },
    label: { display: "block", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 6 },
    input: { width: "100%", boxSizing: "border-box" },
    textarea: { width: "100%", boxSizing: "border-box", resize: "vertical", padding: "10px 12px", fontSize: 14, borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", color: "var(--color-text-primary)", fontFamily: "inherit" },
  };

  return (
    <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 16px 3rem", fontFamily: "var(--font-sans)" }}>

      {/* Header */}
      <div style={{ padding: "2rem 0 1rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--color-background-info)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🚀</div>
          <div>
            <p style={{ margin: 0, fontSize: 18, fontWeight: 500 }}>Bem-vindo ao sistema de onboarding</p>
            <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>Preencha o briefing abaixo para começarmos juntos</p>
          </div>
          {saved && <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--color-text-success)", background: "var(--color-background-success)", padding: "3px 10px", borderRadius: "var(--border-radius-md)" }}>Salvo ✓</span>}
        </div>
        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>Progresso do briefing</span>
            <span style={{ fontSize: 12, fontWeight: 500 }}>{progress}%</span>
          </div>
          <div style={{ height: 6, background: "var(--color-background-tertiary)", borderRadius: 99 }}>
            <div style={{ height: 6, width: `${progress}%`, background: "var(--color-text-info)", borderRadius: 99, transition: "width 0.4s ease" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
            <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{filledFields} de {totalFields} campos preenchidos</span>
            <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>Checklist: {checklistDone}/{CHECKLIST.length}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, padding: "1rem 0 0", borderBottom: "0.5px solid var(--color-border-tertiary)", marginBottom: "1.5rem" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: "8px 16px", fontSize: 13, fontWeight: tab === t.id ? 500 : 400,
            background: "transparent", border: "none", cursor: "pointer",
            color: tab === t.id ? "var(--color-text-primary)" : "var(--color-text-secondary)",
            borderBottom: tab === t.id ? "2px solid var(--color-text-primary)" : "2px solid transparent",
            marginBottom: -1, borderRadius: 0
          }}>{t.icon} {t.label}</button>
        ))}
      </div>

      {/* BRIEFING */}
      {tab === "briefing" && (
        <>
          <div style={{ display: "flex", gap: 6, marginBottom: 24, flexWrap: "wrap" }}>
            {STEPS.map((st, i) => {
              const filled = FIELDS[st.id].filter(f => answers[f.id]?.trim()).length;
              const done = filled === FIELDS[st.id].length;
              const active = i === step;
              return (
                <button key={st.id} onClick={() => setStep(i)} style={{
                  padding: "6px 14px", fontSize: 12, borderRadius: "var(--border-radius-md)",
                  border: active ? "2px solid var(--color-border-info)" : "0.5px solid var(--color-border-tertiary)",
                  background: active ? "var(--color-background-info)" : "var(--color-background-primary)",
                  color: active ? "var(--color-text-info)" : done ? "var(--color-text-success)" : "var(--color-text-secondary)",
                  cursor: "pointer", fontWeight: active ? 500 : 400
                }}>
                  {st.icon} {st.label} {done ? "✓" : `${filled}/${FIELDS[st.id].length}`}
                </button>
              );
            })}
          </div>

          <div style={s.card}>
            <p style={{ margin: "0 0 1.25rem", fontSize: 15, fontWeight: 500 }}>
              {currentStep.icon} {CATEGORY_LABELS[currentStep.id]}
            </p>
            {fields.map(f => (
              <div key={f.id} style={{ marginBottom: 20 }}>
                <label style={s.label}>{f.label}</label>
                {f.type === "textarea" ? (
                  <textarea rows={4} value={answers[f.id] || ""} onChange={e => updateAnswer(f.id, e.target.value)} placeholder="Digite sua resposta..." style={s.textarea} />
                ) : f.type === "select" ? (
                  <select value={answers[f.id] || ""} onChange={e => updateAnswer(f.id, e.target.value)} style={s.input}>
                    <option value="">Selecione...</option>
                    {f.options.map(o => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type="text" value={answers[f.id] || ""} onChange={e => updateAnswer(f.id, e.target.value)} placeholder="Digite aqui..." style={s.input} />
                )}
              </div>
            ))}

            {currentStep.id === "referencias" && (
              <>
                <div style={{ marginTop: 8, padding: "14px 16px", background: "var(--color-background-tertiary)", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)" }}>
                  <p style={{ margin: "0 0 8px", fontSize: 13, color: "var(--color-text-secondary)" }}>🎙 Gravar áudio</p>
                  <AudioRecorder onSave={blob => {
                    const url = URL.createObjectURL(blob);
                    setUploadedFiles(prev => [...prev, { name: "audio-" + Date.now() + ".webm", size: (blob.size / 1024).toFixed(1) + " KB", type: "audio/webm", url }]);
                  }} />
                </div>

                <div style={{ marginTop: 16 }}>
                  <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 8px" }}>📁 Upload de arquivos e referências</p>
                  <input ref={fileInputRef} type="file" multiple accept="image/*,.pdf,.ai,.png,.jpg,.jpeg,.svg" onChange={handleFileUpload} style={{ display: "none" }} />
                  <button onClick={() => fileInputRef.current.click()} style={{ marginBottom: 12 }}>+ Selecionar arquivos</button>
                  {uploadedFiles.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {uploadedFiles.map((f, i) => (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", fontSize: 13 }}>
                          <span>{f.type?.includes("audio") ? "🎙" : f.type?.includes("image") ? "🖼" : "📄"}</span>
                          <span style={{ flex: 1 }}>{f.name}</span>
                          <span style={{ color: "var(--color-text-tertiary)" }}>{f.size}</span>
                          {f.url && <audio controls src={f.url} style={{ height: 28 }} />}
                          <button onClick={() => setUploadedFiles(uploadedFiles.filter((_, j) => j !== i))} style={{ fontSize: 12, padding: "2px 8px", color: "var(--color-text-danger)", borderColor: "var(--color-border-danger)" }}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {playlistUrl && (
                  <div style={{ marginTop: 20 }}>
                    <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: "0 0 8px" }}>🎵 Playlist vinculada</p>
                    {isSpotify && (
                      <iframe src={playlistUrl.replace("open.spotify.com", "open.spotify.com/embed").replace("/playlist/", "/embed/playlist/")}
                        width="100%" height="80" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        style={{ borderRadius: "var(--border-radius-md)" }} />
                    )}
                    {isYoutube && (
                      <iframe src={playlistUrl.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
                        width="100%" height="200" frameBorder="0" allowFullScreen style={{ borderRadius: "var(--border-radius-md)" }} />
                    )}
                    {!isSpotify && !isYoutube && (
                      <a href={playlistUrl} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>🔗 {playlistUrl}</a>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
            <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} style={{ opacity: step === 0 ? 0.4 : 1 }}>← Anterior</button>
            {step < STEPS.length - 1
              ? <button onClick={() => setStep(step + 1)}>Próxima etapa →</button>
              : <button onClick={() => setTab("resumo")} style={{ background: "var(--color-background-success)", color: "var(--color-text-success)", borderColor: "var(--color-border-success)" }}>Ver resumo ✓</button>
            }
          </div>
        </>
      )}

      {/* CHECKLIST */}
      {tab === "checklist" && (
        <>
          <div style={s.card}>
            <p style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 500 }}>✅ Checklist de onboarding</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {CHECKLIST.map(item => (
                <label key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer", padding: "10px 12px", borderRadius: "var(--border-radius-md)", background: checklist[item.id] ? "var(--color-background-success)" : "var(--color-background-secondary)", border: "0.5px solid " + (checklist[item.id] ? "var(--color-border-success)" : "var(--color-border-tertiary)") }}>
                  <input type="checkbox" checked={!!checklist[item.id]} onChange={() => toggleChecklist(item.id)} style={{ width: 16, height: 16, accentColor: "var(--color-text-success)" }} />
                  <span style={{ fontSize: 14, color: checklist[item.id] ? "var(--color-text-success)" : "var(--color-text-primary)", textDecoration: checklist[item.id] ? "line-through" : "none" }}>{item.text}</span>
                </label>
              ))}
            </div>
            <div style={{ marginTop: 20, padding: "12px 16px", background: "var(--color-background-tertiary)", borderRadius: "var(--border-radius-md)" }}>
              <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>
                {checklistDone === CHECKLIST.length ? "🎉 Onboarding completo!" : `${CHECKLIST.length - checklistDone} item(s) pendente(s).`}
              </p>
            </div>
          </div>

          <div style={{ ...s.card, marginTop: 16 }}>
            <p style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 500 }}>🔗 Links importantes do cliente</p>
            {["instagram", "site", "logo", "links_extras"].map(id => {
              const labels = { instagram: "Instagram", site: "Site / Agendamento", logo: "Pasta de arquivos", links_extras: "Links extras" };
              return answers[id] ? (
                <div key={id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: "var(--color-text-secondary)", minWidth: 120 }}>{labels[id]}</span>
                  <a href={answers[id].startsWith("http") ? answers[id] : "#"} target="_blank" rel="noreferrer" style={{ wordBreak: "break-all" }}>{answers[id]}</a>
                </div>
              ) : null;
            })}
            {!["instagram", "site", "logo", "links_extras"].some(id => answers[id]) && (
              <p style={{ fontSize: 13, color: "var(--color-text-tertiary)", margin: 0 }}>Preencha a etapa "Referências" no briefing para ver os links aqui.</p>
            )}
          </div>
        </>
      )}

      {/* RESUMO */}
      {tab === "resumo" && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 20 }}>
            {[
              { label: "Campos preenchidos", value: `${filledFields}/${totalFields}`, icon: "📝" },
              { label: "Progresso geral", value: `${progress}%`, icon: "📊" },
              { label: "Onboarding", value: `${checklistDone}/${CHECKLIST.length}`, icon: "✅" },
              { label: "Arquivos enviados", value: uploadedFiles.length, icon: "📎" },
            ].map(m => (
              <div key={m.label} style={{ background: "var(--color-background-secondary)", borderRadius: "var(--border-radius-md)", padding: "14px 16px" }}>
                <p style={{ margin: "0 0 4px", fontSize: 12, color: "var(--color-text-secondary)" }}>{m.icon} {m.label}</p>
                <p style={{ margin: 0, fontSize: 22, fontWeight: 500 }}>{m.value}</p>
              </div>
            ))}
          </div>

          <div style={{ ...s.card, marginBottom: 16 }}>
            <p style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 500 }}>📋 Resumo estruturado</p>
            {Object.entries(CATEGORY_LABELS).map(([cat, label]) => {
              const filled = FIELDS[cat].filter(f => answers[f.id]?.trim());
              if (!filled.length) return null;
              return (
                <div key={cat} style={{ marginBottom: 20 }}>
                  <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 500, color: "var(--color-text-info)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</p>
                  {filled.map(f => (
                    <div key={f.id} style={{ marginBottom: 10, paddingLeft: 12, borderLeft: "2px solid var(--color-border-tertiary)" }}>
                      <p style={{ margin: "0 0 2px", fontSize: 12, color: "var(--color-text-secondary)" }}>{f.label}</p>
                      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>{answers[f.id]}</p>
                    </div>
                  ))}
                </div>
              );
            })}
            {filledFields === 0 && <p style={{ fontSize: 14, color: "var(--color-text-tertiary)", margin: 0 }}>Preencha o briefing para ver o resumo aqui.</p>}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={copyToClipboard} style={{ flex: 1, minWidth: 140 }}>{copied ? "✓ Copiado!" : "📋 Copiar resumo"}</button>
            <button onClick={sendWhatsApp} style={{ flex: 1, minWidth: 140, background: "var(--color-background-success)", color: "var(--color-text-success)", borderColor: "var(--color-border-success)" }}>💬 Enviar no WhatsApp</button>
            <button onClick={() => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(new Blob([buildSummary()], { type: "text/plain" }));
              a.download = "briefing-cliente.txt"; a.click();
            }} style={{ flex: 1, minWidth: 140 }}>⬇ Exportar .txt</button>
          </div>
        </>
      )}
    </div>
  );
}