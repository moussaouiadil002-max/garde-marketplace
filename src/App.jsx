import React, { useState, useEffect } from "react";
import {
  Stethoscope, Building2, ShieldCheck, Plus, TrendingUp, Users, Clock,
  BadgeCheck, CheckCircle2, XCircle, Star, Wallet, AlertCircle, FileCheck2, Loader2
} from "lucide-react";
import { supabase } from './supabase';

const INK = "#0F1B2A";
const INK_SOFT = "#16263B";
const PAPER = "#F2EFE6";
const VITAL = "#4FA98C";
const VITAL_DIM = "#33705C";
const BRASS = "#C08A45";
const TEXT_DIM = "#9FB0BE";
const LINE = "rgba(233,230,220,0.14)";

const SPECIALTIES = [
  "Anesthésie-Réanimation", "Radiologie", "Cardiologie", "Pédiatrie",
  "Gynécologie-Obstétrique", "Urgences", "Chirurgie Générale"
];

const COMMISSION_RATE = 0.15;

// ---------- storage helpers ----------
async function loadShared(key, fallback) {
  const { data } = await supabase.from('app_data').select('value').eq('key', key).maybeSingle();
  return data ? data.value : fallback;
}
async function saveShared(key, value) {
  await supabase.from('app_data').upsert({ key, value });
}
async function loadPersonal(key) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}
async function savePersonal(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <div style={{ width: 20, height: 20, borderRadius: 5, background: VITAL, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Stethoscope size={12} color={INK} strokeWidth={2.4} />
      </div>
      <span style={{ fontFamily: "Fraunces, serif", fontWeight: 500, fontSize: "1.05rem", color: PAPER }}>
        GARDE<span style={{ color: VITAL }}>.</span>
      </span>
    </div>
  );
}

function Pill({ children, tone = "vital" }) {
  const map = {
    vital: { color: VITAL, border: VITAL_DIM },
    brass: { color: BRASS, border: BRASS },
    dim: { color: TEXT_DIM, border: LINE },
  };
  const c = map[tone];
  return (
    <span style={{
      fontFamily: "IBM Plex Mono, monospace", fontSize: "0.7rem", padding: "4px 10px",
      borderRadius: 100, border: `1px solid ${c.border}`, color: c.color, textTransform: "uppercase",
      letterSpacing: "0.06em", whiteSpace: "nowrap"
    }}>{children}</span>
  );
}

function Nav({ view, setView }) {
  const links = [
    { id: "landing", label: "Accueil" },
    { id: "clinic", label: "Espace Clinique" },
    { id: "doctor", label: "Espace Médecin" },
    { id: "admin", label: "Back-office" },
  ];
  return (
    <div style={{ position: "sticky", top: 0, zIndex: 40, background: "rgba(15,27,42,0.9)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${LINE}` }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div onClick={() => setView("landing")} style={{ cursor: "pointer" }}><Logo /></div>
        <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
          {links.map(l => (
            <button key={l.id} onClick={() => setView(l.id)} style={{
              background: "none", border: "none", cursor: "pointer", fontSize: "0.85rem",
              fontFamily: "IBM Plex Sans, sans-serif", color: view === l.id ? PAPER : TEXT_DIM,
              borderBottom: view === l.id ? `1px solid ${VITAL}` : "1px solid transparent", paddingBottom: 4
            }}>{l.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Card({ children, style }) {
  return <div style={{ background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 6, padding: 24, ...style }}>{children}</div>;
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: "0.75rem", color: TEXT_DIM, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", background: INK, border: `1px solid ${LINE}`, borderRadius: 4,
  padding: "10px 12px", color: PAPER, fontSize: "0.9rem", fontFamily: "IBM Plex Sans, sans-serif", outline: "none"
};

function PageHeader({ icon, title, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 40, height: 40, borderRadius: 8, background: INK_SOFT, border: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div>
        <h2 style={{ fontFamily: "Fraunces, serif", fontSize: "1.5rem", color: PAPER }}>{title}</h2>
        <div style={{ color: TEXT_DIM, fontSize: "0.82rem" }}>{sub}</div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <Card style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: "1.4rem", color: PAPER }}>{value}</div>
        <div style={{ color: TEXT_DIM, fontSize: "0.78rem" }}>{label}</div>
      </div>
    </Card>
  );
}

function EmptyState({ text }) {
  return <div style={{ color: TEXT_DIM, fontSize: "0.85rem", padding: "18px 0" }}>{text}</div>;
}

function Loading({ text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, color: TEXT_DIM, fontSize: "0.9rem", padding: "80px 24px", justifyContent: "center" }}>
      <Loader2 size={16} className="spin" style={{ animation: "spin 1s linear infinite" }} /> {text}
    </div>
  );
}

// ---------------- LANDING ----------------
function Landing({ setView, stats }) {
  return (
    <div>
      <section style={{ padding: "100px 24px 80px", borderBottom: `1px solid ${LINE}` }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ width: 22, height: 1, background: VITAL }} />
            <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: "0.78rem", color: VITAL, textTransform: "uppercase", letterSpacing: "0.14em" }}>
              Remplacements médicaux au Maroc
            </span>
          </div>
          <h1 style={{ fontFamily: "Fraunces, serif", fontWeight: 500, color: PAPER, fontSize: "clamp(2.1rem, 5vw, 3.8rem)", lineHeight: 1.08, maxWidth: 780 }}>
            Une garde à pourvoir. Un médecin vérifié, prêt à intervenir.
          </h1>
          <p style={{ marginTop: 24, maxWidth: 540, color: TEXT_DIM, fontSize: "1.05rem" }}>
            GARDE. connecte cliniques et médecins freelances pour les gardes, remplacements et pics d'activité — vérification systématique des diplômes et de l'assurance RCP avant toute mise en relation.
          </p>
          <div style={{ marginTop: 36, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <button onClick={() => setView("clinic")} style={{ background: VITAL, color: INK, border: "none", padding: "13px 24px", fontWeight: 600, fontSize: "0.88rem", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <Building2 size={16} /> Je suis une clinique
            </button>
            <button onClick={() => setView("doctor")} style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "13px 24px", fontSize: "0.88rem", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <Stethoscope size={16} /> Je suis médecin
            </button>
          </div>
          <div style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: LINE, border: `1px solid ${LINE}`, maxWidth: 620 }}>
            {[
              [stats.doctorsCount, "Médecins inscrits"],
              [stats.missionsOpen, "Missions ouvertes"],
              [stats.missionsDone, "Missions réalisées"],
            ].map(([v, l], i) => (
              <div key={i} style={{ background: INK, padding: "18px 20px" }}>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: "1.7rem", color: VITAL }}>{v}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "80px 24px", borderBottom: `1px solid ${LINE}` }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: "0.78rem", color: VITAL, textTransform: "uppercase", letterSpacing: "0.14em" }}>Comment ça marche</span>
          <h2 style={{ fontFamily: "Fraunces, serif", fontSize: "1.9rem", color: PAPER, marginTop: 14, maxWidth: 560 }}>Trois étapes, des deux côtés de la plateforme.</h2>
          <div style={{ marginTop: 48, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
            <div>
              <Pill tone="vital">Côté clinique</Pill>
              <Steps items={[["Publier un besoin", "Spécialité, date, durée, rémunération proposée."], ["Recevoir des candidatures", "Médecins vérifiés, disponibles."], ["Sélectionner & clôturer", "La commission est calculée automatiquement."]]} />
            </div>
            <div>
              <Pill tone="brass">Côté médecin</Pill>
              <Steps items={[["Créer son profil", "Spécialité, ville, tarif — vérifié par l'équipe GARDE."], ["Parcourir les missions", "Filtrées par spécialité."], ["Candidater", "La clinique choisit et vous confirme la mission."]]} />
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: "0.78rem", color: VITAL, textTransform: "uppercase", letterSpacing: "0.14em" }}>Tarification</span>
          <h2 style={{ fontFamily: "Fraunces, serif", fontSize: "1.9rem", color: PAPER, marginTop: 14, maxWidth: 560 }}>Gratuit à l'inscription. Une commission, uniquement quand la mission a lieu.</h2>
          <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: LINE, border: `1px solid ${LINE}` }}>
            {[["15%", "Commission par mission", "Prélevée sur le montant facturé, uniquement si la mission est réalisée."], ["0 DH", "Inscription & vérification", "Aucun frais pour créer un compte clinique ou médecin."], ["Sur devis", "Abonnement établissement", "Pour les cliniques à fort volume de missions récurrentes."]].map(([big, label, desc], i) => (
              <div key={i} style={{ background: INK, padding: "32px 28px" }}>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: "2rem", color: VITAL }}>{big}</div>
                <div style={{ color: PAPER, fontSize: "0.95rem", marginTop: 10, fontWeight: 500 }}>{label}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.85rem", marginTop: 6 }}>{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Steps({ items }) {
  return (
    <div style={{ marginTop: 24 }}>
      {items.map(([title, desc], i) => (
        <div key={i} style={{ display: "flex", gap: 16, marginBottom: 22 }}>
          <div style={{ width: 26, height: 26, borderRadius: "50%", border: `1px solid ${VITAL_DIM}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontFamily: "IBM Plex Mono, monospace", fontSize: "0.75rem", color: VITAL }}>{i + 1}</div>
          <div>
            <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem" }}>{title}</div>
            <div style={{ color: TEXT_DIM, fontSize: "0.85rem", marginTop: 4 }}>{desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------- CLINIC ----------------
function ClinicSpace({ missions, updateMissions, doctors, verifications, updateVerifications, myClinic, setMyClinic }) {
  const [clinicName, setClinicName] = useState("");
  const [form, setForm] = useState({ specialty: SPECIALTIES[0], date: "", duration: "", rate: "" });
  const [filterSpec, setFilterSpec] = useState("Toutes");
  const [toast, setToast] = useState("");

  if (!myClinic) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Espace Clinique" sub="Identifiez votre établissement pour continuer" />
        <Card style={{ marginTop: 32 }}>
          <Field label="Nom de la clinique">
            <input value={clinicName} onChange={e => setClinicName(e.target.value)} placeholder="Ex. Clinique Ambassadeurs" style={inputStyle} />
          </Field>
          <button onClick={() => clinicName.trim() && setMyClinic(clinicName.trim())} style={{ background: VITAL, color: INK, border: "none", padding: "11px 20px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>
            Continuer
          </button>
          <p style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 14 }}>Cette identification est simplifiée pour la démo — un vrai lancement inclurait une vérification d'établissement (ICE, autorisation d'exercice).</p>
        </Card>
      </div>
    );
  }

  const verifiedDoctors = doctors.filter(d => d.verified);
  const visibleDoctors = filterSpec === "Toutes" ? verifiedDoctors : verifiedDoctors.filter(d => d.specialty === filterSpec);
  const myMissions = missions.filter(m => m.clinic === myClinic);

  const postMission = () => {
    if (!form.date || !form.duration || !form.rate) { setToast("Merci de remplir tous les champs."); return; }
    const m = { id: "m" + Date.now(), clinic: myClinic, specialty: form.specialty, date: form.date, duration: form.duration, rate: Number(form.rate), status: "ouverte", applicants: [] };
    updateMissions([m, ...missions]);
    setForm({ specialty: SPECIALTIES[0], date: "", duration: "", rate: "" });
    setToast("Mission publiée — visible par les médecins vérifiés de cette spécialité.");
    setTimeout(() => setToast(""), 3500);
  };

  const selectApplicant = (missionId, doctorId) => {
    updateMissions(missions.map(m => m.id === missionId ? { ...m, status: "pourvue", assignedTo: doctorId } : m));
  };

  const completeMission = (missionId) => {
    updateMissions(missions.map(m => m.id === missionId ? { ...m, status: "terminée" } : m));
  };
const deleteMission = (missionId) => {
  updateMissions(missions.filter(m => m.id !== missionId));
};
  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "56px 24px" }}>
      <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Espace Clinique" sub={myClinic} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 40 }}>
        <Card>
          <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginBottom: 18 }}>Publier un besoin</h3>
          <Field label="Spécialité">
            <select value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} style={inputStyle}>
              {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Date"><input value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} placeholder="Ex. 20 Juil. 2026" style={inputStyle} /></Field>
          <Field label="Durée / type de garde"><input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} placeholder="Ex. Garde de nuit (12h)" style={inputStyle} /></Field>
          <Field label="Rémunération proposée (DH)"><input value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} placeholder="Ex. 3500" style={inputStyle} type="number" /></Field>
          <button onClick={postMission} style={{ marginTop: 8, background: VITAL, color: INK, border: "none", padding: "12px 22px", fontWeight: 600, fontSize: "0.85rem", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
            <Plus size={16} /> Publier la mission
          </button>
          {toast && <div style={{ marginTop: 14, fontSize: "0.82rem", color: VITAL }}>{toast}</div>}
        </Card>

        <Card>
          <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginBottom: 18 }}>Médecins vérifiés disponibles</h3>
          <Field label="Filtrer par spécialité">
            <select value={filterSpec} onChange={e => setFilterSpec(e.target.value)} style={inputStyle}>
              <option>Toutes</option>
              {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {visibleDoctors.length === 0 && <EmptyState text="Aucun médecin vérifié sur cette spécialité pour l'instant." />}
            {visibleDoctors.map(d => (
              <div key={d.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", background: INK, border: `1px solid ${LINE}`, borderRadius: 4 }}>
                <div>
                  <div style={{ color: PAPER, fontSize: "0.9rem", fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>{d.name} <BadgeCheck size={14} color={VITAL} /></div>
                  <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 2 }}>{d.specialty} · {d.city}</div>
                </div>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", textAlign: "right" }}>
  <div>{d.rate} DH / mission</div>
  <div style={{ marginTop: 2 }}>{d.phone}</div>
</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Mes missions publiées</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {myMissions.length === 0 && <EmptyState text="Vous n'avez publié aucune mission pour l'instant." />}
        {myMissions.map(m => (
          <div key={m.id} style={{ padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem" }}>{m.specialty}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{m.date} · {m.duration}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: "IBM Plex Mono, monospace", color: PAPER, fontSize: "0.9rem" }}>{m.rate} DH</span>
                <Pill tone={m.status === "ouverte" ? "vital" : m.status === "pourvue" ? "brass" : "dim"}>{m.status}</Pill>
              </div>
            </div>
            {m.status === "ouverte" && m.applicants.length > 0 && (
              <div style={{ marginTop: 12, borderTop: `1px solid ${LINE}`, paddingTop: 12 }}>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginBottom: 8 }}>Candidatures reçues :</div>
                {m.applicants.map(aid => {
                  const doc = doctors.find(d => d.id === aid);
                  if (!doc) return null;
                  return (
                    <div key={aid} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0" }}>
                      <span style={{ color: PAPER, fontSize: "0.85rem" }}>{doc.name}</span>
                      <button onClick={() => selectApplicant(m.id, aid)} style={{ background: VITAL, color: INK, border: "none", padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>Sélectionner</button>
                    </div>
                  );
                })}
              </div>
            )}
            {m.status === "ouverte" && m.applicants.length === 0 && (
  <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <span style={{ color: TEXT_DIM, fontSize: "0.78rem" }}>En attente de candidatures.</span>
    <button onClick={() => deleteMission(m.id)} style={{ background: "transparent", color: "#E07856", border: "1px solid #E07856", padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Supprimer</button>
  </div>
)}
            {m.status === "pourvue" && (
              <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${LINE}`, paddingTop: 12 }}>
                <span style={{ color: VITAL, fontSize: "0.82rem" }}>Attribuée à {doctors.find(d => d.id === m.assignedTo)?.name || "—"}</span>
                <button onClick={() => completeMission(m.id)} style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Marquer terminée</button>
              <button onClick={() => deleteMission(m.id)} style={{ background: "transparent", color: "#E07856", border: "1px solid #E07856", padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer", marginLeft: 8 }}>Supprimer</button
              >
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- DOCTOR ----------------
function DoctorSpace({ missions, updateMissions, doctors, updateDoctors, verifications, updateVerifications, myDoctorId, setMyDoctorId }) {
  const [form, setForm] = useState({ name: "", specialty: SPECIALTIES[0], city: "", rate: "", phone: "" });
  const me = doctors.find(d => d.id === myDoctorId);

  if (!myDoctorId || !me) {
    const register = () => {
      if (!form.name || !form.city || !form.rate) return;
      const id = "d" + Date.now();
      const doc = { id, name: form.name, specialty: form.specialty, city: form.city, rate: Number(form.rate), phone: form.phone, verified: false, missionsDone: 0 };
      updateDoctors([doc, ...doctors]);
      updateVerifications([{ id: "v" + Date.now(), type: "Médecin", name: form.name, specialty: form.specialty, submitted: new Date().toLocaleDateString("fr-FR"), doctorId: id }, ...verifications]);
      setMyDoctorId(id);
    };
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub="Créez votre profil pour recevoir des missions" />
        <Card style={{ marginTop: 32 }}>
          <Field label="Nom complet"><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex. Dr. K. Benali" style={inputStyle} /></Field>
          <Field label="Spécialité">
            <select value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} style={inputStyle}>
              {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Ville"><input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Ex. Rabat" style={inputStyle} /></Field>
          <Field label="Tarif habituel par mission (DH)"><input value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} placeholder="Ex. 3000" style={inputStyle} type="number" /></Field>
          <Field label="Téléphone"><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Ex. 06 12 34 56 78" style={inputStyle} /></Field>
          <button onClick={register} style={{ background: VITAL, color: INK, border: "none", padding: "11px 20px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>Créer mon profil</button>
          <p style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 14 }}>Votre profil sera visible aux cliniques une fois vérifié par l'équipe GARDE. (diplôme, inscription à l'Ordre, assurance RCP)</p>
        </Card>
      </div>
    );
  }

  if (!me.verified) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub={me.name} />
        <Card style={{ marginTop: 32, textAlign: "center" }}>
          <FileCheck2 size={28} color={BRASS} style={{ margin: "0 auto 14px" }} />
          <div style={{ color: PAPER, fontWeight: 500, marginBottom: 8 }}>Profil en cours de vérification</div>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>Votre inscription a été transmise au back-office GARDE. Vous pourrez candidater aux missions dès validation.</p>
        </Card>
      </div>
    );
  }

  const relevant = filterSpec === "Toutes" ? missions.filter(m => m.status === "ouverte") : missions.filter(m => m.status === "ouverte" && m.specialty === filterSpec);

  const apply = (id) => {
    updateMissions(missions.map(m => m.id === id ? { ...m, applicants: m.applicants.includes(me.id) ? m.applicants : [...m.applicants, me.id] } : m));
  };

  const myCompleted = missions.filter(m => m.assignedTo === me.id && m.status === "terminée");
  const myOngoing = missions.filter(m => m.assignedTo === me.id && m.status === "pourvue");

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "56px 24px" }}>
      <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub={`${me.name} · ${me.specialty}`} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginTop: 36 }}>
        <StatCard icon={<Wallet size={16} color={VITAL} />} label="Missions réalisées" value={myCompleted.length} />
        <StatCard icon={<Clock size={16} color={BRASS} />} label="Missions en cours" value={myOngoing.length} />
        <StatCard icon={<TrendingUp size={16} color={TEXT_DIM} />} label="Tarif habituel" value={me.rate + " DH"} />
      </div>

      <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Missions disponibles</h3>
      <div style={{ marginBottom: 18, maxWidth: 280 }}>
        <select value={filterSpec} onChange={e => setFilterSpec(e.target.value)} style={inputStyle}>
          <option>Toutes</option>
          {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {relevant.length === 0 && <EmptyState text="Aucune mission ouverte sur ce filtre pour le moment." />}
        {relevant.map(m => (
          <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ color: TEXT_DIM, fontSize: "0.75rem", marginBottom: 4 }}>{m.clinic}</div>
              <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem" }}>{m.specialty}</div>
              <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{m.date} · {m.duration}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ color: PAPER, fontFamily: "IBM Plex Mono, monospace", fontSize: "0.9rem" }}>{m.rate} DH</span>
              {m.applicants.includes(me.id) ? (
                <span style={{ color: VITAL, fontSize: "0.8rem", display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={14} /> Candidature envoyée</span>
              ) : (
                <button onClick={() => apply(m.id)} style={{ background: VITAL, color: INK, border: "none", padding: "8px 16px", fontSize: "0.8rem", fontWeight: 600, borderRadius: 4, cursor: "pointer" }}>Candidater</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- ADMIN ----------------
function AdminSpace({ verifications, updateVerifications, doctors, updateDoctors, missions, transactions }) {
  const approve = (v) => {
    updateDoctors(doctors.map(d => d.id === v.doctorId ? { ...d, verified: true } : d));
    updateVerifications(verifications.filter(x => x.id !== v.id));
  };
  const reject = (v) => {
    updateDoctors(doctors.filter(d => d.id !== v.doctorId));
    updateVerifications(verifications.filter(x => x.id !== v.id));
  };

  const totalCommission = transactions.reduce((s, t) => s + t.commission, 0);
  const openMissions = missions.filter(m => m.status === "ouverte").length;

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "56px 24px" }}>
      <PageHeader icon={<ShieldCheck size={20} color={VITAL} />} title="Back-office Administrateur" sub="Vue d'ensemble de la plateforme" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginTop: 36 }}>
        <StatCard icon={<TrendingUp size={16} color={VITAL} />} label="Commissions perçues" value={totalCommission.toFixed(0) + " DH"} />
        <StatCard icon={<Users size={16} color={VITAL} />} label="Missions ouvertes" value={openMissions} />
        <StatCard icon={<FileCheck2 size={16} color={BRASS} />} label="Vérifications en attente" value={verifications.length} />
        <StatCard icon={<AlertCircle size={16} color={TEXT_DIM} />} label="Litiges actifs" value="0" />
      </div>

      <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Vérifications en attente</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {verifications.length === 0 && <EmptyState text="Tout est traité — aucune vérification en attente." />}
        {verifications.map(v => (
          <div key={v.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.92rem" }}>{v.name}</div>
              <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>{v.type} · {v.specialty} · soumis le {v.submitted}</div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => approve(v)} style={{ background: VITAL, color: INK, border: "none", padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><CheckCircle2 size={14} /> Valider</button>
              <button onClick={() => reject(v)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><XCircle size={14} /> Rejeter</button>
            </div>
          </div>
        ))}
      </div>

      <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Transactions</h3>
      <div style={{ border: `1px solid ${LINE}`, borderRadius: 6, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", padding: "12px 18px", background: INK_SOFT, color: TEXT_DIM, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          <span>Mission</span><span>Montant</span><span>Commission</span>
        </div>
        {transactions.length === 0 && <div style={{ padding: "16px 18px", color: TEXT_DIM, fontSize: "0.85rem" }}>Aucune transaction pour l'instant — apparaît quand une mission est marquée "terminée".</div>}
        {transactions.map(t => (
          <div key={t.id} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", padding: "14px 18px", borderTop: `1px solid ${LINE}`, fontSize: "0.85rem", color: PAPER }}>
            <span>{t.mission}</span>
            <span style={{ fontFamily: "IBM Plex Mono, monospace" }}>{t.amount} DH</span>
            <span style={{ fontFamily: "IBM Plex Mono, monospace", color: VITAL }}>{t.commission.toFixed(0)} DH</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- APP ----------------
export default function App() {
  const [view, setView] = useState("landing");
  const [adminCode, setAdminCode] = useState("");
const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [ready, setReady] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [missions, setMissions] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [myClinic, setMyClinicState] = useState(null);
  const [myDoctorId, setMyDoctorIdState] = useState(null);

  useEffect(() => {
    (async () => {
      const [d, m, v, mc, mdid] = await Promise.all([
        loadShared("doctors", []),
        loadShared("missions", []),
        loadShared("verifications", []),
        loadPersonal("my-clinic-name"),
        loadPersonal("my-doctor-id"),
      ]);
      setDoctors(d);
      setMissions(m);
      setVerifications(v);
      setMyClinicState(mc);
      setMyDoctorIdState(mdid);
      setReady(true);
    })();
  }, []);

  const updateDoctors = (next) => { setDoctors(next); saveShared("doctors", next); };
  const updateMissions = (next) => { setMissions(next); saveShared("missions", next); };
  const updateVerifications = (next) => { setVerifications(next); saveShared("verifications", next); };
  const setMyClinic = (name) => { setMyClinicState(name); savePersonal("my-clinic-name", name); };
  const setMyDoctorId = (id) => { setMyDoctorIdState(id); savePersonal("my-doctor-id", id); };

  // derive transactions from completed missions
  const transactions = missions.filter(m => m.status === "terminée").map(m => ({
    id: m.id, mission: `${m.specialty} — ${m.clinic}`, amount: m.rate, commission: m.rate * COMMISSION_RATE
  }));

  const stats = {
    doctorsCount: doctors.filter(d => d.verified).length,
    missionsOpen: missions.filter(m => m.status === "ouverte").length,
    missionsDone: missions.filter(m => m.status === "terminée").length,
  };

  return (
    <div style={{ background: INK, minHeight: "100vh", fontFamily: "IBM Plex Sans, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        select option { background: ${INK}; }
        ::placeholder { color: ${TEXT_DIM}; opacity: 0.6; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <Nav view={view} setView={setView} />
      {!ready ? <Loading text="Chargement des données..." /> : (
        <>
          {view === "landing" && <Landing setView={setView} stats={stats} />}
          {view === "clinic" && (
            <ClinicSpace
              missions={missions} updateMissions={updateMissions}
              doctors={doctors} verifications={verifications} updateVerifications={updateVerifications}
              myClinic={myClinic} setMyClinic={setMyClinic}
            />
          )}
          {view === "doctor" && (
            <DoctorSpace
              missions={missions} updateMissions={updateMissions}
              doctors={doctors} updateDoctors={updateDoctors}
              verifications={verifications} updateVerifications={updateVerifications}
              myDoctorId={myDoctorId} setMyDoctorId={setMyDoctorId}
            />
          )}
          {view === "admin" && (
  adminUnlocked ? (
    <AdminSpace
      verifications={verifications} updateVerifications={updateVerifications}
      doctors={doctors} updateDoctors={updateDoctors}
      missions={missions} transactions={transactions}
    />
  ) : (
    <div style={{ maxWidth: 400, margin: "0 auto", padding: "120px 24px", textAlign: "center" }}>
      <h2 style={{ fontFamily: "Fraunces, serif", color: "#F2EFE6", fontSize: "1.4rem", marginBottom: 20 }}>Accès restreint</h2>
      <input
        type="password"
        value={adminCode}
        onChange={e => setAdminCode(e.target.value)}
        placeholder="Code d'accès"
        style={{ width: "100%", background: "#0F1B2A", border: "1px solid rgba(233,230,220,0.14)", borderRadius: 4, padding: "10px 12px", color: "#F2EFE6", marginBottom: 14 }}
      />
      <button
        onClick={() => { if (adminCode === "Amrabat19521") setAdminUnlocked(true); }}
        style={{ background: "#4FA98C", color: "#0F1B2A", border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer" }}
      >
        Entrer
      </button>
    </div>
  )
)}
        </>
      )}
      <footer style={{ borderTop: `1px solid ${LINE}`, padding: "28px 24px", color: TEXT_DIM, fontSize: "0.8rem", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <span>© 2026 GARDE. — Marketplace de remplacements médicaux</span>
        <span>Rabat, Maroc</span>
      </footer>
    </div>
  );
}
