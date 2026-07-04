import React, { useState, useEffect } from "react";
import {
  Stethoscope, Building2, ShieldCheck, Plus, TrendingUp, Users, Clock,
  BadgeCheck, CheckCircle2, XCircle, Star, Wallet, AlertCircle, FileCheck2, Loader2,
  MessageCircle, LogOut, Send, Bell, Flag, Inbox, ImagePlus, Package, X
} from "lucide-react";
import { supabase } from './supabase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const INK = "#0F1B2A";
const INK_SOFT = "#16263B";
const PAPER = "#F2EFE6";
const VITAL = "#4FA98C";
const VITAL_DIM = "#33705C";
const BRASS = "#C08A45";
const TEXT_DIM = "#9FB0BE";
const LINE = "rgba(233,230,220,0.14)";
const DANGER = "#E07856";

const SPECIALTIES = [
  "Médecine Générale", "Anesthésie-Réanimation", "Radiologie", "Cardiologie", "Pédiatrie",
  "Gynécologie-Obstétrique", "Urgences", "Chirurgie Générale", "Dermatologie",
  "Ophtalmologie", "ORL", "Psychiatrie", "Médecine Interne"
];

const ETABLISSEMENT_TYPES = ["Cabinet médical", "Clinique"];

const MOTIFS = ["Congé annuel", "Congé maladie", "Congé maternité / paternité", "Formation / congrès", "Autre"];

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_FILE_TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
const ALLOWED_PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_PHOTOS = 5;

const LISTING_TYPES = ["Remplacement", "Recrutement"];
const CONTRACT_TYPES = ["CDI", "CDD", "Collaboration libérale", "Assistanat"];
const SALE_REASONS = ["Départ à la retraite", "Réorientation professionnelle", "Déménagement", "Association / changement de structure", "Autre"];
const EQUIPMENT_CATEGORIES = ["Échographe", "Table d'examen", "Fauteuil dentaire", "Autoclave / stérilisateur", "Moniteur multiparamétrique", "Défibrillateur", "Mobilier médical", "Consommables", "Autre"];
const EQUIPMENT_CONDITIONS = ["Neuf", "Très bon état", "Bon état", "À rénover"];

// Sources : ministère de la Santé (Carte sanitaire, données 2020 pour les cabinets),
// AlloDocteurs/presse santé (base 1990), publications récentes (2026) pour les cliniques.
// Pas de chiffre officiel trouvé pile à 26 ans (2000) : la comparaison ci-dessous
// part de 1990, la base la plus ancienne disponible avec une source fiable.
const MOROCCO_HEALTH_STATS = [
  ["453", "Cliniques privées au Maroc"],
  ["10 125", "Cabinets médicaux privés"],
  ["+350%", "Croissance du nombre de cliniques privées depuis 1990"],
];

// Remplace ces deux valeurs par tes vraies coordonnées si elles changent.
const CONTACT_EMAIL = "trouvetareleveproject@gmail.com";
const CONTACT_PHONE = "+212 5XX-XXXXXX";

const MENTIONS_SECTIONS = [
  ["Éditeur", "TROUVE TA RELÈVE — projet en cours de formalisation. [Raison sociale, forme juridique, ICE et RC à compléter une fois la société immatriculée.]"],
  ["Hébergement", "Site hébergé par Vercel Inc. Base de données et stockage de fichiers hébergés par Supabase."],
  ["Contact", `Email : ${CONTACT_EMAIL} · Téléphone : ${CONTACT_PHONE}`],
];

const PRIVACY_SECTIONS = [
  ["Données collectées", "Nom, coordonnées, spécialité, ville, tarif et CV pour les médecins ; nom, coordonnées, type d'établissement et document justificatif pour les établissements ; photos pour les annonces de cession et de matériel."],
  ["Finalité", "Ces données servent à la vérification des profils, à la modération des annonces, et à la mise en relation entre établissements et médecins."],
  ["Conservation", "Les données sont conservées tant que le compte reste actif."],
  ["Vos droits", `Conformément à la loi 09-08, vous disposez d'un droit d'accès, de rectification et d'opposition sur vos données, à exercer auprès de ${CONTACT_EMAIL}.`],
  ["Hébergement des données", "Si les serveurs de la base de données sont situés hors du Maroc, une déclaration de transfert à l'étranger doit être déposée auprès de la CNDP en plus de la déclaration de traitement."],
];

const ABOUT_SECTIONS = [
  ["Notre mission", "TROUVE TA RELÈVE connecte les cabinets médicaux et cliniques du Maroc avec des médecins remplaçants et candidats à un recrutement, pour assurer la continuité des soins pendant congés et absences, ou pour pourvoir durablement un poste."],
  ["Qui nous sommes", "[Présentation de l'équipe ou de la société à compléter.]"],
];

const VERIFICATION_SECTIONS = [
  ["CV et diplôme", "Chaque médecin transmet son CV lors de l'inscription. L'équipe vérifie la cohérence du parcours et la présence des diplômes mentionnés avant de valider le profil."],
  ["Inscription à l'Ordre des Médecins", "L'équipe vérifie que le médecin est bien inscrit au tableau de l'Ordre des Médecins, dans la spécialité déclarée."],
  ["Assurance RCP", "Une date de validité de l'assurance responsabilité civile professionnelle est demandée à l'inscription et suivie dans le temps ; une alerte apparaît côté médecin et côté administrateur à l'approche de l'expiration."],
  ["Établissements", "Les cabinets et cliniques sont vérifiés sur la base d'un document justificatif (registre de commerce ou autorisation d'exploitation) avant de pouvoir publier une annonce."],
  ["Annonces", "Chaque annonce de remplacement ou de recrutement publiée par un établissement est également relue par l'équipe avant de devenir visible aux médecins."],
  ["Limites de la vérification", "Cette vérification repose sur les documents transmis par les utilisateurs. Elle réduit le risque mais ne constitue pas une garantie absolue de compétence ou de conformité réglementaire."],
];

// Structure inspirée des CGU de plateformes de petites annonces généralistes
// (type Avito), rédigée intégralement pour ce site, avec les clauses propres
// au secteur médical. Reste un document de travail — à faire relire par un
// juriste avant tout lancement public (voir la conversation sur le cadre légal).
const CGU_SECTIONS = [
  ["1. Objet et acceptation", "Les présentes conditions régissent l'utilisation de TROUVE TA RELÈVE, plateforme de mise en relation entre établissements de santé (cabinets médicaux et cliniques) et médecins, pour des remplacements, des recrutements durables, des cessions de cabinet/clinique et des annonces de matériel médical. L'utilisation du site vaut acceptation pleine et entière des présentes conditions."],
  ["2. Définitions", "« Établissement » désigne tout cabinet médical ou clinique inscrit sur la plateforme. « Médecin » désigne tout professionnel de santé inscrit. « Annonce » désigne tout contenu publié : remplacement, recrutement, cession de cabinet/clinique, ou vente de matériel."],
  ["3. Inscription et vérification des comptes", "La création d'un compte médecin nécessite l'envoi d'un CV et fait l'objet d'une vérification par l'équipe avant que le profil ne devienne visible aux établissements. La création d'un compte établissement fait l'objet d'une vérification similaire. Ces vérifications ne constituent pas une garantie de compétence ou de conformité et n'engagent pas la responsabilité de la plateforme."],
  ["4. Contenu des annonces et modération", "Toute annonce doit être exacte, licite, et rédigée par une personne habilitée à le faire. La plateforme se réserve le droit de refuser, suspendre ou retirer toute annonce non conforme, trompeuse, ou signalée par un utilisateur, sans préavis. Les annonces de remplacement et de recrutement publiées par les établissements sont revues par l'équipe avant publication."],
  ["5. Obligations générales de l'utilisateur", "L'utilisateur s'engage à fournir des informations exactes, à ne pas usurper l'identité d'un tiers, à ne pas publier de contenu illicite ou trompeur, et à ne pas tenter de contourner les fonctionnalités de sécurité du site."],
  ["6. Propriété intellectuelle", "Le contenu du site (marque, mise en page, code) appartient à TROUVE TA RELÈVE. Le contenu publié par un utilisateur (texte, photos d'annonce) reste sa propriété ; il concède à la plateforme le droit de l'afficher dans le cadre du service."],
  ["7. Modèle économique", "L'inscription et la mise en relation sont gratuites pour les établissements et les médecins. La plateforme se finance par la vente d'espaces publicitaires à des partenaires tiers ; tout contenu publicitaire est identifié comme tel."],
  ["8. Obligations du médecin", "Chaque médecin certifie être régulièrement inscrit au tableau de l'Ordre des Médecins et couvert par une assurance de responsabilité civile professionnelle valide pendant toute la durée de chaque remplacement ou poste."],
  ["9. Avis et notations", "Seul un établissement ayant réellement conclu un remplacement ou un recrutement avec un médecin peut le noter et laisser un avis sur son profil. Les avis doivent refléter une expérience réelle et ne peuvent contenir de propos diffamatoires, injurieux ou étrangers à l'expérience professionnelle. La plateforme peut retirer un avis manifestement abusif ; l'auteur reste seul responsable de son contenu."],
  ["10. Responsabilité et limitation", "La plateforme agit en tant qu'intermédiaire technique. Elle n'est partie à aucun contrat de remplacement, de recrutement, de cession ou de vente de matériel conclu entre utilisateurs, et n'est pas responsable de leur bonne exécution, de la qualité des soins, ni de l'état ou de la conformité du matériel vendu entre particuliers. Sa responsabilité ne saurait être engagée en cas de force majeure ou de dysfonctionnement technique indépendant de sa volonté."],
  ["11. Données personnelles", "Les données collectées (identité, coordonnées, CV, photos d'annonces) sont utilisées uniquement dans le cadre de la vérification des profils et de la mise en relation, conformément à la loi 09-08."],
  ["12. Litiges entre utilisateurs", "En cas de désaccord sur l'exécution d'un remplacement, d'un recrutement ou d'une transaction, chaque partie peut signaler un litige depuis la plateforme. L'équipe peut examiner le signalement mais n'est pas garante de sa résolution."],
  ["13. Résiliation", "Un compte peut être suspendu ou révoqué en cas de non-respect des présentes conditions, sans préavis en cas de manquement grave."],
  ["14. Droit applicable", "Les présentes conditions sont soumises au droit marocain. Tout litige relatif à leur interprétation ou leur exécution relève des tribunaux compétents du Royaume du Maroc."],
  ["15. Modification des conditions", "La plateforme peut modifier les présentes conditions à tout moment ; la version en vigueur est celle publiée sur le site au moment de l'utilisation."],
];

const CONTRACT_SECTIONS = [
  ["Article 1 — Objet", "Le Médecin assure le remplacement de l'Établissement pour la période, la spécialité et les modalités indiquées sur l'annonce du remplacement."],
  ["Article 2 — Rémunération (exemple indicatif)", "À titre d'exemple, pour un remplacement de 14 jours, une rémunération globale de 12 000 DH est un ordre de grandeur raisonnable pour une spécialité courante (environ 850 DH/jour) ; ce montant varie selon la spécialité, la ville et la charge réelle. Le montant définitif est celui affiché sur l'annonce et accepté par les deux parties avant le début du remplacement."],
  ["Article 3 — Obligations du Médecin", "Le Médecin certifie être inscrit au tableau de l'Ordre des Médecins et disposer d'une assurance de responsabilité civile professionnelle en cours de validité pendant toute la durée du remplacement."],
  ["Article 4 — Résiliation", "Toute annulation par l'une des parties doit être notifiée à l'autre partie dans les meilleurs délais."],
  ["Article 5 — Litiges", "En cas de désaccord, les parties s'efforcent de trouver une solution amiable avant tout recours."],
  ["⚠️ Précision", "Ce document est un modèle de travail, pas un contrat validé juridiquement. Avant toute signature, faites-le relire par un professionnel du droit."],
];

const COOKIES_SECTIONS = [
  ["Cookies essentiels", "Votre session de connexion (gérée par Supabase Auth) et votre choix d'acceptation de la politique d'utilisation. Ces cookies/stockages sont nécessaires au fonctionnement du site et ne peuvent pas être désactivés."],
  ["Cookies de mesure d'audience", "Le site n'utilise actuellement aucun cookie de mesure d'audience ou publicitaire tiers. Si cela change, cette page sera mise à jour et un consentement séparé sera demandé."],
  ["Votre choix", "Vous pouvez accepter, refuser ou personnaliser les cookies non essentiels via le bandeau affiché lors de votre première visite, ou en le rouvrant depuis le pied de page."],
];

const REPORT_REASONS = ["Faux profil", "Comportement inapproprié", "Fraude", "Informations incorrectes", "Autre"];

const NOTIFICATION_TYPES_DOCTOR = [
  ["nouvelle_annonce", "Nouvelle annonce dans ma spécialité/ville"],
  ["reponse_etablissement", "Réponse d'un établissement"],
  ["nouveau_message", "Nouveau message"],
  ["statut_candidature", "Changement de statut d'une candidature"],
  ["rappel_mission", "Rappel avant une mission"],
  ["annulation_mission", "Annulation ou modification d'une mission"],
  ["validation_profil", "Validation du profil"],
  ["document_supplementaire", "Demande de document supplémentaire"],
];
const NOTIFICATION_TYPES_ETAB = [
  ["nouveau_medecin", "Nouveau médecin intéressé par une annonce"],
  ["nouveau_message", "Nouveau message"],
  ["reponse_annonce", "Réponse à une annonce"],
  ["medecin_disponible", "Profil médecin vérifié disponible"],
  ["rappel_mission", "Rappel avant une mission"],
  ["annulation_mission", "Annulation ou modification d'une mission"],
  ["validation_compte", "Validation du compte"],
  ["document_supplementaire", "Demande d'information supplémentaire"],
];
const NOTIFICATION_CHANNELS = [["email", "Email"], ["sms", "SMS"], ["both", "Les deux"], ["none", "Aucune"]];

// ---------- storage helpers ----------
async function loadShared(key, fallback) {
  const { data, error } = await supabase.from('app_data').select('value').eq('key', key).maybeSingle();
  if (error) throw error;
  return data ? data.value : fallback;
}
async function saveShared(key, value) {
  const { error } = await supabase.from('app_data').upsert({ key, value });
  return error;
}

function avgRating(doctorId, missions) {
  const rated = missions.filter(m => m.assignedTo === doctorId && m.rating);
  if (rated.length === 0) return null;
  return rated.reduce((s, m) => s + m.rating, 0) / rated.length;
}

function doctorReviews(doctorId, missions, etablissements) {
  return missions
    .filter(m => m.assignedTo === doctorId && m.rating)
    .map(m => ({
      id: m.id,
      rating: m.rating,
      comment: m.reviewComment || "",
      specialty: m.specialty,
      etablissementName: etablissements.find(e => e.id === m.etablissementId)?.name || "Établissement",
    }));
}

function formatDH(n) {
  return Number(n).toLocaleString('fr-FR') + " DH";
}

function formatPeriod(m) {
  if (!m.dateFin) return `Poste permanent · à partir du ${m.dateDebut}`;
  return `${m.dateDebut} → ${m.dateFin}`;
}

function durationDays(dateDebut, dateFin) {
  if (!dateDebut || !dateFin) return null;
  const d = (new Date(dateFin) - new Date(dateDebut)) / 86400000 + 1;
  return d > 0 ? Math.round(d) : null;
}

function datesOverlap(startA, endA, startB, endB) {
  return startA <= endB && startB <= endA;
}

function hasScheduleConflict(doctorId, dateDebut, dateFin, missions) {
  return missions.some(m => {
    if (m.assignedTo !== doctorId || m.status !== "pourvue") return false;
    const existingEnd = m.dateFin || null;
    const newEnd = dateFin || null;
    if (existingEnd && newEnd) return datesOverlap(dateDebut, newEnd, m.dateDebut, existingEnd);
    if (!existingEnd && newEnd) return m.dateDebut <= newEnd;
    if (existingEnd && !newEnd) return dateDebut <= existingEnd;
    return true;
  });
}

function growthSeries(items, dateField = "createdAt") {
  const dated = items.filter(i => i[dateField]).map(i => new Date(i[dateField]).toISOString().slice(0, 10));
  if (dated.length === 0) return [];
  const counts = {};
  dated.forEach(d => { counts[d] = (counts[d] || 0) + 1; });
  const days = Object.keys(counts).sort();
  let cumulative = 0;
  return days.map(day => { cumulative += counts[day]; return { day: day.slice(5), total: cumulative }; });
}

function validateFile(file, allowed = ALLOWED_FILE_TYPES) {
  if (!file) return null;
  if (file.size > MAX_FILE_SIZE) return "Le fichier dépasse 5 Mo.";
  if (!allowed.includes(file.type)) return "Format non supporté.";
  return null;
}

function pushNotification(list, userId, text) {
  return [...list, { id: "n" + Date.now() + Math.random().toString(36).slice(2, 6), userId, text, ts: Date.now(), read: false }];
}

function isRcpExpiringSoon(rcpExpiry) {
  if (!rcpExpiry) return null;
  const days = (new Date(rcpExpiry) - new Date()) / 86400000;
  if (days < 0) return "expired";
  if (days < 30) return "soon";
  return null;
}

const ICE_REGEX = /^\d{15}$/;

function computeEstablishmentScore(e) {
  const checks = [
    ["Email vérifié", !!e.emailVerified, 10],
    ["Téléphone vérifié (SMS)", !!e.phoneVerified, 20],
    ["Format ICE correct (15 chiffres)", ICE_REGEX.test(e.ice || ""), 15],
    ["Adresse cohérente avec Google Maps", !!e.placesMatch?.addressMatch, 25],
    ["Nom/téléphone cohérents avec Google Maps", !!e.placesMatch?.nameOrPhoneMatch, 20],
    ["Site web ou email professionnel", !!(e.website && e.website.trim()), 10],
  ];
  const score = checks.reduce((s, [, ok, pts]) => s + (ok ? pts : 0), 0);
  let status = "Informations insuffisantes";
  if (score >= 80) status = "Établissement vérifié";
  else if (score >= 50) status = "Vérification manuelle";
  return { score, status, checks };
}

function computeDoctorScore(d) {
  const checks = [
    ["Email vérifié", !!d.emailVerified, 10],
    ["Téléphone vérifié (SMS)", !!d.phoneVerified, 10],
    ["Document reçu", !!d.docPath, 20],
    ["Nom cohérent avec le document", !!d.ocrResult?.nameMatch, 25],
    ["Numéro d'Ordre cohérent", !!d.ocrResult?.orderNumberMatch, 25],
    ["Spécialité cohérente", !!d.ocrResult?.specialtyMatch, 10],
  ];
  const score = checks.reduce((s, [, ok, pts]) => s + (ok ? pts : 0), 0);
  let status = "Nouveau document requis";
  if (score >= 80) status = "Médecin pré-validé";
  else if (score >= 50) status = "Vérification manuelle";
  if (!d.docPath) status = "Nouveau document requis"; // jamais de statut positif sans document
  return { score, status, checks };
}

async function logAudit(adminId, targetType, targetId, action, reason) {
  try {
    await fetch('/api/audit-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ adminId, targetType, targetId, action, reason, userAgent: navigator.userAgent }) });
  } catch (e) { /* le log est un bonus, ne bloque jamais l'action admin si le réseau échoue */ }
}

function passwordStrength(pw) {
  if (!pw || pw.length < 8) return { ok: false, message: "8 caractères minimum." };
  if (!/[A-Z]/.test(pw) || !/[0-9]/.test(pw)) return { ok: false, message: "Ajoute au moins une majuscule et un chiffre." };
  return { ok: true, message: "" };
}

async function notifyUser({ userId, email, phone, type, subject, body, channelPref, mandatory }) {
  try {
    await fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, email, phone, type, subject, body, channelPref, mandatory }) });
  } catch (e) { /* une notification ratée ne doit jamais bloquer l'action principale */ }
}

async function notifyAdmins(subject, body, type) {
  try {
    await fetch('/api/notify-admins', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject, body, type }) });
  } catch (e) { /* une alerte admin ratée ne doit jamais bloquer l'action de l'utilisateur */ }
}

function splitByMatch(items, matchFn) {
  const matched = items.filter(matchFn);
  const others = items.filter(i => !matchFn(i));
  return { matched, others };
}

async function uploadPhotos(files, prefix) {
  const paths = [];
  for (const file of files) {
    const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${file.name}`;
    const { error } = await supabase.storage.from('listing-photos').upload(fileName, file);
    if (!error) {
      const { data } = supabase.storage.from('listing-photos').getPublicUrl(fileName);
      paths.push(data.publicUrl);
    }
  }
  return paths;
}

// ---------------- Error Boundary ----------------
class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error("Erreur applicative :", error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ background: INK, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "IBM Plex Sans, sans-serif" }}>
          <div style={{ textAlign: "center", maxWidth: 420 }}>
            <AlertCircle size={32} color={DANGER} style={{ marginBottom: 16 }} />
            <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginBottom: 10 }}>Une erreur est survenue</h2>
            <p style={{ color: TEXT_DIM, fontSize: "0.9rem", marginBottom: 20 }}>L'application a rencontré un problème inattendu. Recharge la page pour continuer.</p>
            <button onClick={() => window.location.reload()} style={{ background: VITAL, color: INK, border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer" }}>Recharger la page</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function SkipLink() {
  return (
    <a href="#main-content" style={{
      position: "absolute", left: 8, top: -60, background: VITAL, color: INK, padding: "10px 16px",
      borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", zIndex: 200, transition: "top 0.15s"
    }} onFocus={e => { e.target.style.top = "8px"; }} onBlur={e => { e.target.style.top = "-60px"; }}>
      Aller au contenu principal
    </a>
  );
}

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
      <div style={{ width: 20, height: 20, borderRadius: 5, background: VITAL, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Stethoscope size={12} color={INK} strokeWidth={2.4} />
      </div>
      <span style={{ fontFamily: "Fraunces, serif", fontWeight: 500, fontSize: "1.05rem", color: PAPER }}>
        TROUVE TA RELÈVE<span style={{ color: VITAL }}>.</span>
      </span>
    </div>
  );
}

function Pill({ children, tone = "vital" }) {
  const map = {
    vital: { color: VITAL, border: VITAL_DIM },
    brass: { color: BRASS, border: BRASS },
    dim: { color: TEXT_DIM, border: LINE },
    danger: { color: DANGER, border: DANGER },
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
    { id: "etablissement", label: "Espace Établissement" },
    { id: "doctor", label: "Espace Médecin" },
    { id: "cession", label: "Céder un cabinet" },
    { id: "materiel", label: "Matériel médical" },
    { id: "confiance", label: "Confiance & Sécurité" },
    { id: "publicite", label: "Publicité" },
  ];
  return (
    <nav aria-label="Navigation principale" style={{ position: "sticky", top: 0, zIndex: 40, background: "rgba(15,27,42,0.9)", backdropFilter: "blur(10px)", borderBottom: `1px solid ${LINE}` }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div onClick={() => setView("landing")} style={{ cursor: "pointer" }}><Logo /></div>
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
          {links.map(l => (
            <button key={l.id} className="link-btn" onClick={() => setView(l.id)} aria-current={view === l.id ? "page" : undefined} style={{
              background: "none", border: "none", cursor: "pointer", fontSize: "0.83rem",
              fontFamily: "IBM Plex Sans, sans-serif", color: view === l.id ? PAPER : TEXT_DIM,
              borderBottom: view === l.id ? `1px solid ${VITAL}` : "1px solid transparent", paddingBottom: 4
            }}>{l.label}</button>
          ))}
        </div>
      </div>
    </nav>
  );
}

function Card({ children, style }) {
  return <div style={{ background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 6, padding: 24, ...style }}>{children}</div>;
}

let fieldIdCounter = 0;
function Field({ label, children, id }) {
  const [autoId] = useState(() => id || `field-${label ? label.toLowerCase().replace(/[^a-z0-9]+/g, "-") : ""}-${fieldIdCounter++}`);
  const child = React.isValidElement(children) ? React.cloneElement(children, { id: children.props.id || autoId }) : children;
  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={autoId} style={{ display: "block", fontSize: "0.75rem", color: TEXT_DIM, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</label>
      {child}
    </div>
  );
}

const inputStyle = {
  width: "100%", background: INK, border: `1px solid ${LINE}`, borderRadius: 4,
  padding: "10px 12px", color: PAPER, fontSize: "0.9rem", fontFamily: "IBM Plex Sans, sans-serif", outline: "none"
};

function FileField({ label, file, onChange, error, accept }) {
  const [inputId] = useState(() => `file-${Math.random().toString(36).slice(2, 8)}`);
  return (
    <Field label={label}>
      <div>
        <input id={inputId} type="file" accept={accept || ".pdf,image/png,image/jpeg,image/webp"} onChange={onChange} style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
        <label htmlFor={inputId} className="file-label" style={{ ...inputStyle, display: "flex", alignItems: "center", cursor: "pointer", color: file ? PAPER : TEXT_DIM }}>
          {file ? file.name : "Choisir un fichier (5 Mo max)"}
        </label>
        {error && <div style={{ color: DANGER, fontSize: "0.75rem", marginTop: 6 }}>{error}</div>}
      </div>
    </Field>
  );
}

function PhotoUploadField({ label, photos, onChange, max = MAX_PHOTOS }) {
  const [inputId] = useState(() => `photos-${Math.random().toString(36).slice(2, 8)}`);
  const [error, setError] = useState("");

  const onFiles = (e) => {
    const files = Array.from(e.target.files).slice(0, max - photos.length);
    for (const f of files) {
      const err = validateFile(f, ALLOWED_PHOTO_TYPES);
      if (err) { setError(err); return; }
    }
    setError("");
    onChange([...photos, ...files]);
  };
  const remove = (i) => onChange(photos.filter((_, idx) => idx !== i));

  return (
    <Field label={`${label} (${photos.length}/${max})`}>
      <div>
        {photos.length < max && (
          <>
            <input id={inputId} type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={onFiles} style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none" }} />
            <label htmlFor={inputId} className="file-label" style={{ ...inputStyle, display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: TEXT_DIM, marginBottom: 10 }}>
              <ImagePlus size={15} /> Ajouter des photos
            </label>
          </>
        )}
        {error && <div style={{ color: DANGER, fontSize: "0.75rem", marginBottom: 8 }}>{error}</div>}
        {photos.length > 0 && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {photos.map((f, i) => (
              <div key={i} style={{ position: "relative", width: 64, height: 64, borderRadius: 4, overflow: "hidden", border: `1px solid ${LINE}` }}>
                <img src={typeof f === "string" ? f : URL.createObjectURL(f)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <button onClick={() => remove(i)} aria-label="Retirer la photo" style={{ position: "absolute", top: 2, right: 2, background: "rgba(15,27,42,0.85)", border: "none", borderRadius: "50%", width: 18, height: 18, color: PAPER, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}><X size={11} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Field>
  );
}

function PhotoGallery({ photos }) {
  if (!photos || photos.length === 0) return null;
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
      {photos.map((url, i) => (
        <img key={i} src={url} alt="" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 4, border: `1px solid ${LINE}` }} />
      ))}
    </div>
  );
}

function PageHeader({ icon, title, sub }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 40, height: 40, borderRadius: 8, background: INK_SOFT, border: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div>
        <h1 style={{ fontFamily: "Fraunces, serif", fontSize: "1.5rem", color: PAPER }}>{title}</h1>
        <div style={{ color: TEXT_DIM, fontSize: "0.82rem" }}>{sub}</div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <Card style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, background: INK, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</div>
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
    <div role="status" style={{ display: "flex", alignItems: "center", gap: 10, color: TEXT_DIM, fontSize: "0.9rem", padding: "80px 24px", justifyContent: "center" }}>
      <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> {text}
    </div>
  );
}

function ErrorBanner({ text, onRetry }) {
  if (!text) return null;
  return (
    <div role="alert" style={{ background: "rgba(224,120,86,0.12)", border: `1px solid ${DANGER}`, color: DANGER, padding: "10px 16px", fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <span>{text}</span>
      {onRetry && <button onClick={onRetry} style={{ background: "transparent", border: `1px solid ${DANGER}`, color: DANGER, borderRadius: 4, padding: "4px 10px", fontSize: "0.78rem", cursor: "pointer" }}>Réessayer</button>}
    </div>
  );
}

function Modal({ title, onClose, children, wide }) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} style={{ position: "fixed", inset: 0, background: "rgba(6,11,17,0.7)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 8, padding: 28, maxWidth: wide ? 720 : 480, width: "100%", maxHeight: "85vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem" }}>{title}</h2>
          <button onClick={onClose} aria-label="Fermer" style={{ background: "none", border: "none", color: TEXT_DIM, cursor: "pointer", fontSize: "1.4rem", lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function LegalSections({ sections }) {
  return sections.map(([h, b]) => (
    <div key={h} style={{ marginBottom: 16 }}>
      <div style={{ color: PAPER, fontWeight: 600, fontSize: "0.9rem", marginBottom: 4 }}>{h}</div>
      <div style={{ color: TEXT_DIM, fontSize: "0.85rem", lineHeight: 1.5 }}>{b}</div>
    </div>
  ));
}

function AboutContent() {
  return (
    <>
      <LegalSections sections={ABOUT_SECTIONS} />
      <div style={{ marginBottom: 16 }}>
        <div style={{ color: PAPER, fontWeight: 600, fontSize: "0.9rem", marginBottom: 6 }}>Nous contacter</div>
        <div style={{ color: TEXT_DIM, fontSize: "0.85rem", lineHeight: 1.8 }}>
          Email : <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: VITAL }}>{CONTACT_EMAIL}</a><br />
          Téléphone : <a href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`} style={{ color: VITAL }}>{CONTACT_PHONE}</a>
        </div>
      </div>
    </>
  );
}

function OtpVerification({ phone, verified, onVerified }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  if (verified) {
    return <div style={{ color: VITAL, fontSize: "0.78rem", display: "flex", alignItems: "center", gap: 5, marginBottom: 16 }}><CheckCircle2 size={13} /> Téléphone vérifié</div>;
  }

  const send = async () => {
    if (!phone || phone.trim().length < 6) { setError("Renseigne d'abord un numéro de téléphone valide ci-dessus."); return; }
    setSending(true); setError("");
    try {
      const res = await fetch('/api/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: phone.trim() }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Échec de l'envoi.");
      setSent(true);
      setDemoCode(data.mocked ? data.demoCode : "");
    } catch (e) {
      setError(e.message || "Erreur réseau — le backend de vérification (/api) est-il déployé ?");
    }
    setSending(false);
  };

  const verify = async () => {
    setChecking(true); setError("");
    try {
      const res = await fetch('/api/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: phone.trim(), code }) });
      const data = await res.json();
      if (data.verified) onVerified();
      else setError(data.reason || "Code incorrect.");
    } catch (e) {
      setError("Erreur réseau.");
    }
    setChecking(false);
  };

  return (
    <div style={{ marginTop: -8, marginBottom: 16 }}>
      {!sent ? (
        <button type="button" onClick={send} disabled={sending} style={{ background: "transparent", color: VITAL, border: `1px solid ${VITAL_DIM}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>{sending ? "Envoi..." : "Vérifier ce numéro par SMS"}</button>
      ) : (
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="Code reçu" style={{ ...inputStyle, maxWidth: 140 }} aria-label="Code OTP" />
          <button type="button" onClick={verify} disabled={checking} style={{ background: VITAL, color: INK, border: "none", padding: "8px 14px", borderRadius: 4, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>{checking ? "..." : "Confirmer"}</button>
        </div>
      )}
      {demoCode && <div style={{ color: BRASS, fontSize: "0.75rem", marginTop: 6 }}>Mode démo (aucun service SMS configuré) — code : {demoCode}</div>}
      {error && <div style={{ color: DANGER, fontSize: "0.75rem", marginTop: 6 }}>{error}</div>}
    </div>
  );
}

function ScoreBreakdown({ result }) {
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: "1.3rem", color: result.score >= 80 ? VITAL : result.score >= 50 ? BRASS : DANGER }}>{result.score}/100</div>
        <Pill tone={result.score >= 80 ? "vital" : result.score >= 50 ? "brass" : "danger"}>{result.status}</Pill>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {result.checks.map(([label, ok, pts]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: ok ? TEXT_DIM : DANGER }}>
            <span>{ok ? "✓" : "✗"} {label}</span>
            <span>{ok ? `+${pts}` : "0"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StarRating({ value, onChange, size = 16 }) {
  const [hover, setHover] = useState(0);
  const display = hover || value;
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[1, 2, 3, 4, 5].map(n => (
        <Star
          key={n}
          size={size}
          color={BRASS}
          fill={display >= n ? BRASS : "none"}
          style={{ cursor: onChange ? "pointer" : "default" }}
          onClick={() => onChange && onChange(n)}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
        />
      ))}
    </div>
  );
}

function NotificationBell({ userId, notifications, updateNotifications }) {
  const [open, setOpen] = useState(false);
  const mine = notifications.filter(n => n.userId === userId).sort((a, b) => b.ts - a.ts);
  const unread = mine.filter(n => !n.read).length;
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) updateNotifications(notifications.map(n => n.userId === userId ? { ...n, read: true } : n));
  };
  return (
    <div style={{ position: "relative" }}>
      <button onClick={toggle} aria-label="Notifications" className="icon-btn" style={{ background: "transparent", border: `1px solid ${LINE}`, borderRadius: 4, padding: "8px 12px", cursor: "pointer", color: PAPER, position: "relative" }}>
        <Bell size={15} />
        {unread > 0 && <span style={{ position: "absolute", top: -5, right: -5, background: BRASS, color: INK, borderRadius: "50%", width: 16, height: 16, fontSize: "0.62rem", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{unread}</span>}
      </button>
      {open && (
        <div style={{ position: "absolute", right: 0, top: "115%", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 6, width: 300, maxHeight: 320, overflowY: "auto", zIndex: 60, padding: 8 }}>
          {mine.length === 0 && <div style={{ color: TEXT_DIM, fontSize: "0.8rem", padding: 10 }}>Aucune notification.</div>}
          {mine.map(n => (
            <div key={n.id} style={{ padding: "9px 8px", borderBottom: `1px solid ${LINE}`, fontSize: "0.8rem", color: PAPER }}>{n.text}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function MessagesInbox({ userId, role, missions, doctors, etablissements, messages, updateMessages, onClose }) {
  const [activeThread, setActiveThread] = useState(null);

  const conversations = React.useMemo(() => {
    const relevantMsgs = role === "doctor"
      ? messages.filter(m => m.doctorId === userId)
      : messages.filter(m => missions.find(mi => mi.id === m.missionId)?.etablissementId === userId);

    const byKey = {};
    relevantMsgs.forEach(m => {
      const key = `${m.missionId}-${m.doctorId}`;
      if (!byKey[key] || byKey[key].ts < m.ts) byKey[key] = m;
    });
    return Object.entries(byKey).map(([key, lastMsg]) => {
      const mission = missions.find(mi => mi.id === lastMsg.missionId);
      const doctor = doctors.find(d => d.id === lastMsg.doctorId);
      const etab = mission ? etablissements.find(e => e.id === mission.etablissementId) : null;
      const unread = messages.some(m => m.missionId === lastMsg.missionId && m.doctorId === lastMsg.doctorId && m.sender !== role);
      return { key, mission, doctor, etab, lastMsg, unread, valid: !!(mission && doctor) };
    }).sort((a, b) => b.lastMsg.ts - a.lastMsg.ts);
  }, [messages, missions, doctors, etablissements, userId, role]);

  if (activeThread && activeThread.valid) {
    return (
      <ChatModal
        mission={activeThread.mission}
        doctorId={activeThread.doctor.id}
        myRole={role}
        title={role === "doctor" ? `Discussion — ${activeThread.mission?.specialty || ""}` : `Discussion avec ${activeThread.doctor.name}`}
        messages={messages}
        updateMessages={updateMessages}
        onClose={() => setActiveThread(null)}
      />
    );
  }

  return (
    <Modal title="Messagerie" onClose={onClose} wide>
      {conversations.length === 0 && <EmptyState text="Aucune conversation pour l'instant." />}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {conversations.map(c => (
          <button key={c.key} onClick={() => c.valid && setActiveThread(c)} disabled={!c.valid} style={{ textAlign: "left", background: INK, border: `1px solid ${LINE}`, borderRadius: 6, padding: "12px 14px", cursor: c.valid ? "pointer" : "default", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, opacity: c.valid ? 1 : 0.6 }}>
            <div>
              <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.88rem", display: "flex", alignItems: "center", gap: 8 }}>
                {role === "doctor" ? (c.etab?.name || "Établissement") : (c.doctor?.name || "Médecin")}
                {c.unread && c.valid && <span style={{ width: 7, height: 7, borderRadius: "50%", background: VITAL, display: "inline-block" }} />}
              </div>
              {!c.valid && <div style={{ color: TEXT_DIM, fontSize: "0.72rem", marginTop: 2 }}>Annonce supprimée — conversation archivée</div>}
              <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 2 }}>{c.mission?.specialty || ""}</div>
              <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 4, maxWidth: 420, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.lastMsg.text}</div>
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
}

function AuthGate() {
  const [mode, setMode] = useState("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(""); setInfo(""); setLoading(true);
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      setLoading(false);
      if (error) { setError(error.message); return; }
      if (!data.session) setInfo("Compte créé. Vérifie ta boîte mail pour confirmer ton compte, puis reconnecte-toi ici.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) {
        setError(error.message);
        fetch('/api/log-failed-login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) }).catch(() => {});
      }
    }
  };

  return (
    <Card style={{ marginTop: 32 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button onClick={() => setMode("signup")} style={{ flex: 1, padding: "8px", borderRadius: 4, border: `1px solid ${LINE}`, background: mode === "signup" ? VITAL : "transparent", color: mode === "signup" ? INK : TEXT_DIM, cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" }}>Créer un compte</button>
        <button onClick={() => setMode("signin")} style={{ flex: 1, padding: "8px", borderRadius: 4, border: `1px solid ${LINE}`, background: mode === "signin" ? VITAL : "transparent", color: mode === "signin" ? INK : TEXT_DIM, cursor: "pointer", fontWeight: 600, fontSize: "0.85rem" }}>Se connecter</button>
      </div>
      <Field label="Email"><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.com" style={inputStyle} /></Field>
      <Field label="Mot de passe"><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="6 caractères minimum" style={inputStyle} /></Field>
      {error && <div style={{ color: DANGER, fontSize: "0.8rem", marginBottom: 12 }}>{error}</div>}
      {info && <div style={{ color: VITAL, fontSize: "0.8rem", marginBottom: 12 }}>{info}</div>}
      <button onClick={submit} disabled={loading || !email || !password} style={{ background: VITAL, color: INK, border: "none", padding: "11px 20px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (loading || !email || !password) ? 0.6 : 1 }}>
        {loading ? "..." : mode === "signup" ? "Créer mon compte" : "Se connecter"}
      </button>
    </Card>
  );
}

function ChatModal({ mission, doctorId, myRole, title, messages, updateMessages, onClose, reports, updateReports, reporterId }) {
  const [text, setText] = useState("");
  const thread = messages.filter(msg => msg.missionId === mission.id && msg.doctorId === doctorId);
  const send = () => {
    if (!text.trim()) return;
    const msg = { id: "msg" + Date.now(), missionId: mission.id, doctorId, sender: myRole, text: text.trim(), ts: Date.now() };
    updateMessages([...messages, msg]);
    setText("");
  };
  return (
    <Modal title={title || "Discussion"} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflowY: "auto", marginBottom: 14 }}>
        {thread.length === 0 && <EmptyState text="Aucun message pour l'instant. Dites bonjour !" />}
        {thread.map(msg => (
          <div key={msg.id} style={{
            alignSelf: msg.sender === myRole ? "flex-end" : "flex-start",
            background: msg.sender === myRole ? VITAL : INK,
            color: msg.sender === myRole ? INK : PAPER,
            padding: "8px 12px", borderRadius: 10, maxWidth: "75%", fontSize: "0.85rem"
          }}>{msg.text}</div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Écrire un message..." style={{ ...inputStyle, flex: 1 }} aria-label="Message" />
        <button onClick={send} aria-label="Envoyer" style={{ background: VITAL, color: INK, border: "none", padding: "10px 16px", borderRadius: 4, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center" }}><Send size={15} /></button>
      </div>
      {reports && updateReports && (
        <div style={{ marginTop: 12, textAlign: "right" }}>
          <ReportButton targetType="Conversation" targetId={`${mission.id}-${doctorId}`} targetLabel={title || "Conversation"} reporterId={reporterId} reports={reports} updateReports={updateReports} />
        </div>
      )}
    </Modal>
  );
}

function DisputeModal({ onSubmit, onClose }) {
  const [reason, setReason] = useState("");
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const submit = async () => {
    if (!reason.trim() || submitting) return;
    setSubmitting(true);
    const urls = await uploadPhotos(photos, "litige");
    onSubmit(reason.trim(), urls);
  };
  return (
    <Modal title="Signaler un litige" onClose={onClose}>
      <Field label="Décris le problème">
        <textarea value={reason} onChange={e => setReason(e.target.value)} rows={4} style={{ ...inputStyle, resize: "vertical" }} placeholder="Ex. Le médecin ne s'est pas présenté le premier jour." />
      </Field>
      <PhotoUploadField label="Pièces jointes (optionnel)" photos={photos} onChange={setPhotos} max={3} />
      <button onClick={submit} disabled={!reason.trim() || submitting} style={{ background: DANGER, color: INK, border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer", opacity: (!reason.trim() || submitting) ? 0.6 : 1 }}>
        {submitting ? "Envoi..." : "Envoyer le signalement"}
      </button>
    </Modal>
  );
}

function ReportButton({ targetType, targetId, targetLabel, reporterId, reports, updateReports }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [sent, setSent] = useState(false);

  const submit = () => {
    updateReports([...reports, { id: "rep" + Date.now(), targetType, targetId, targetLabel, reporterId, reason, details: details.trim(), status: "nouveau", submitted: new Date().toLocaleDateString("fr-FR") }]);
    notifyAdmins("Nouveau signalement", `${targetType} — ${targetLabel} : ${reason}`, "new_report");
    setSent(true);
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "6px 10px", borderRadius: 4, fontSize: "0.72rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}><Flag size={11} /> Signaler</button>
      {open && (
        <Modal title="Signaler un problème" onClose={() => { setOpen(false); setSent(false); }}>
          {sent ? (
            <div style={{ color: VITAL, fontSize: "0.85rem" }}>Signalement envoyé, merci. L'équipe va l'examiner.</div>
          ) : (
            <>
              <Field label="Motif">
                <select value={reason} onChange={e => setReason(e.target.value)} style={inputStyle}>
                  {REPORT_REASONS.map(r => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Détails (optionnel)"><textarea value={details} onChange={e => setDetails(e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} /></Field>
              <button onClick={submit} style={{ background: DANGER, color: INK, border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer" }}>Envoyer</button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}

function PasswordSettings({ userEmail }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const change = async () => {
    setError(""); setSuccess("");
    const strength = passwordStrength(next);
    if (!strength.ok) { setError(strength.message); return; }
    if (next !== confirm) { setError("Les deux mots de passe ne correspondent pas."); return; }
    if (next === current) { setError("Le nouveau mot de passe doit être différent de l'ancien."); return; }
    setBusy(true);
    const { error: authErr } = await supabase.auth.signInWithPassword({ email: userEmail, password: current });
    if (authErr) { setBusy(false); setError("Mot de passe actuel incorrect."); return; }
    const { error: updateErr } = await supabase.auth.updateUser({ password: next });
    setBusy(false);
    if (updateErr) { setError(updateErr.message); return; }
    setSuccess("Mot de passe modifié.");
    setCurrent(""); setNext(""); setConfirm("");
  };

  const forgot = async () => {
    await supabase.auth.resetPasswordForEmail(userEmail);
    setForgotSent(true);
  };

  return (
    <Card style={{ marginTop: 20 }}>
      <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.05rem", marginBottom: 16 }}>Modifier mon mot de passe</h3>
      <Field label="Mot de passe actuel"><input type="password" value={current} onChange={e => setCurrent(e.target.value)} style={inputStyle} /></Field>
      <Field label="Nouveau mot de passe"><input type="password" value={next} onChange={e => setNext(e.target.value)} style={inputStyle} placeholder="8 caractères, une majuscule, un chiffre" /></Field>
      <Field label="Confirmer le nouveau mot de passe"><input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} style={inputStyle} /></Field>
      {error && <div style={{ color: DANGER, fontSize: "0.8rem", marginBottom: 10 }}>{error}</div>}
      {success && <div style={{ color: VITAL, fontSize: "0.8rem", marginBottom: 10 }}>{success}</div>}
      <button onClick={change} disabled={busy || !current || !next || !confirm} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "9px 16px", borderRadius: 4, fontWeight: 600, fontSize: "0.82rem", cursor: "pointer", opacity: (busy || !current || !next || !confirm) ? 0.6 : 1 }}>{busy ? "..." : "Modifier"}</button>
      <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${LINE}` }}>
        {forgotSent ? (
          <div style={{ color: VITAL, fontSize: "0.8rem" }}>Email envoyé à {userEmail} si ce compte existe.</div>
        ) : (
          <button onClick={forgot} style={{ background: "none", border: "none", color: TEXT_DIM, textDecoration: "underline", cursor: "pointer", fontSize: "0.8rem", padding: 0 }}>Mot de passe oublié ?</button>
        )}
      </div>
    </Card>
  );
}

function NotificationPreferences({ userId, types, prefs, updatePrefs, notificationLog }) {
  const current = prefs[userId] || {};
  const setChannel = (type, channel) => {
    updatePrefs({ ...prefs, [userId]: { ...current, [type]: channel } });
  };
  const myLog = (notificationLog || []).filter(n => n.user_id === userId).slice(0, 15);
  return (
    <Card style={{ marginTop: 20 }}>
      <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.05rem", marginBottom: 16 }}>Préférences de notification</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
        {types.map(([key, label]) => (
          <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span style={{ color: TEXT_DIM, fontSize: "0.82rem" }}>{label}</span>
            <select value={current[key] || "email"} onChange={e => setChannel(key, e.target.value)} style={{ ...inputStyle, width: "auto", padding: "6px 10px", fontSize: "0.78rem" }}>
              {NOTIFICATION_CHANNELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        ))}
      </div>
      <h4 style={{ color: PAPER, fontSize: "0.9rem", marginBottom: 10, borderTop: `1px solid ${LINE}`, paddingTop: 16 }}>Historique récent</h4>
      {myLog.length === 0 && <EmptyState text="Aucune notification pour l'instant." />}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {myLog.map(n => (
          <div key={n.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: TEXT_DIM }}>
            <span>{n.subject} · {n.channel}</span>
            <span>{n.status}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function CookieBanner() {
  const [checked, setChecked] = useState(false);
  const [choice, setChoice] = useState(null);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    setChoice(localStorage.getItem("cookie-choice"));
    setChecked(true);
  }, []);

  const save = (value) => {
    try { localStorage.setItem("cookie-choice", value); } catch (e) {}
    setChoice(value);
  };

  if (!checked || choice) return null;

  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 91, maxWidth: 360, background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 8, padding: 18, boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      {!customizing ? (
        <>
          <div style={{ color: PAPER, fontSize: "0.85rem", marginBottom: 14, lineHeight: 1.5 }}>Ce site utilise des cookies essentiels (connexion) et, à terme, pourrait utiliser des cookies de mesure d'audience.</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => save("accepted")} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "8px 14px", borderRadius: 4, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer" }}>Accepter</button>
            <button onClick={() => save("refused")} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 14px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Refuser</button>
            <button onClick={() => setCustomizing(true)} style={{ background: "none", border: "none", color: VITAL, textDecoration: "underline", cursor: "pointer", fontSize: "0.78rem" }}>Personnaliser</button>
          </div>
        </>
      ) : (
        <>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, fontSize: "0.82rem", color: PAPER, cursor: "pointer" }}>
            <input type="checkbox" checked={analytics} onChange={e => setAnalytics(e.target.checked)} /> Mesure d'audience (aucune actuellement active)
          </label>
          <button onClick={() => save(analytics ? "custom-analytics" : "custom-essential")} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "8px 14px", borderRadius: 4, fontWeight: 600, fontSize: "0.78rem", cursor: "pointer" }}>Enregistrer mon choix</button>
        </>
      )}
    </div>
  );
}

// ---------------- LANDING ----------------
function Landing({ setView, activeAds }) {
  const [showContract, setShowContract] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const bannerAd = (activeAds || []).find(a => a.placement === "Bannière page d'accueil" && a.expiry >= today);
  return (
    <div>
      {bannerAd && <AdBanner ad={bannerAd} />}
      <section style={{ padding: "100px 24px 80px", borderBottom: `1px solid ${LINE}` }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ width: 22, height: 1, background: VITAL }} />
            <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: "0.78rem", color: VITAL, textTransform: "uppercase", letterSpacing: "0.14em" }}>
              Remplacements médicaux au Maroc
            </span>
          </div>
          <h1 style={{ fontFamily: "Fraunces, serif", fontWeight: 500, color: PAPER, fontSize: "clamp(2.1rem, 5vw, 3.8rem)", lineHeight: 1.08, maxWidth: 780 }}>
            Un remplacement à assurer, un poste à pourvoir. Un médecin vérifié, prêt à répondre.
          </h1>
          <p style={{ marginTop: 24, maxWidth: 540, color: TEXT_DIM, fontSize: "1.05rem" }}>
            TROUVE TA RELÈVE. connecte cabinets médicaux, cliniques et médecins pour les remplacements ponctuels comme pour des recrutements durables (CDI, CDD, collaboration libérale) — vérification systématique des CV et de l'assurance RCP avant toute mise en relation.
          </p>
          <div style={{ marginTop: 36, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <button onClick={() => setView("etablissement")} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "13px 24px", fontWeight: 600, fontSize: "0.88rem", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <Building2 size={16} /> Je suis un cabinet ou une clinique
            </button>
            <button onClick={() => setView("doctor")} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "13px 24px", fontSize: "0.88rem", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <Stethoscope size={16} /> Je suis médecin
            </button>
          </div>
          <div className="grid-3" style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: LINE, border: `1px solid ${LINE}`, maxWidth: 660 }}>
            {MOROCCO_HEALTH_STATS.map(([v, l], i) => (
              <div key={i} style={{ background: INK, padding: "18px 20px" }}>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: "1.7rem", color: VITAL }}>{v}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ color: TEXT_DIM, fontSize: "0.7rem", marginTop: 10, maxWidth: 660 }}>Source : ministère de la Santé (carte sanitaire), presse spécialisée santé.</div>
        </div>
      </section>

      <section style={{ padding: "80px 24px", borderBottom: `1px solid ${LINE}` }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: "0.78rem", color: VITAL, textTransform: "uppercase", letterSpacing: "0.14em" }}>Comment ça marche</span>
          <h2 style={{ fontFamily: "Fraunces, serif", fontSize: "1.9rem", color: PAPER, marginTop: 14, maxWidth: 560 }}>Trois étapes, des deux côtés de la plateforme.</h2>
          <div className="grid-2" style={{ marginTop: 48, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
            <div>
              <Pill tone="vital">Côté cabinet / clinique</Pill>
              <Steps items={[["Publier une annonce", "Remplacement ou recrutement, spécialité, dates, rémunération."], ["Recevoir des candidatures", "Médecins vérifiés, disponibles."], ["Sélectionner & clôturer", "L'annonce est confirmée, sans aucun frais pour l'établissement."]]} />
            </div>
            <div>
              <Pill tone="brass">Côté médecin</Pill>
              <Steps items={[["Créer son profil", "Spécialité, ville, tarif — vérifié par l'équipe TROUVE TA RELÈVE."], ["Parcourir les annonces", "Remplacements et recrutements, filtrés par spécialité."], ["Candidater", "L'établissement choisit et vous confirme l'annonce."]]} />
            </div>
          </div>
        </div>
      </section>

      <section style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <span style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: "0.78rem", color: VITAL, textTransform: "uppercase", letterSpacing: "0.14em" }}>Tarification</span>
          <h2 style={{ fontFamily: "Fraunces, serif", fontSize: "1.9rem", color: PAPER, marginTop: 14, maxWidth: 560 }}>100 % gratuit pour les établissements et les médecins.</h2>
          <div className="grid-2" style={{ marginTop: 40, display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 1, background: LINE, border: `1px solid ${LINE}` }}>
            {[["0 DH", "Inscription & vérification", "Aucun frais pour créer un compte établissement ou médecin."], ["0 DH", "Mise en relation", "Publier, candidater et confirmer une annonce ne coûte jamais rien."]].map(([big, label, desc], i) => (
              <div key={i} style={{ background: INK, padding: "32px 28px" }}>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: "2rem", color: VITAL }}>{big}</div>
                <div style={{ color: PAPER, fontSize: "0.95rem", marginTop: 10, fontWeight: 500 }}>{label}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.85rem", marginTop: 6 }}>{desc}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 24, display: "flex", gap: 20, flexWrap: "wrap" }}>
            <button onClick={() => setShowContract(true)} style={{ background: "transparent", border: "none", color: VITAL, textDecoration: "underline", cursor: "pointer", fontSize: "0.85rem", padding: 0 }}>
              Voir un exemple de contrat de remplacement →
            </button>
            <button onClick={() => setView("publicite")} style={{ background: "transparent", border: "none", color: TEXT_DIM, textDecoration: "underline", cursor: "pointer", fontSize: "0.85rem", padding: 0 }}>
              Vous êtes une entreprise ? Découvrez l'espace publicité →
            </button>
          </div>
        </div>
      </section>
      {showContract && <Modal title="Exemple de convention de remplacement" onClose={() => setShowContract(false)} wide><LegalSections sections={CONTRACT_SECTIONS} /></Modal>}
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

function AdBanner({ ad }) {
  const content = (
    <div style={{ background: `linear-gradient(90deg, ${INK_SOFT}, ${INK})`, border: `1px solid ${BRASS}`, borderRadius: 6, padding: "14px 20px", display: "flex", alignItems: "center", gap: 14, margin: "0 24px" }}>
      <Pill tone="brass">Publicité</Pill>
      <div style={{ flex: 1 }}>
        <span style={{ color: PAPER, fontWeight: 500, fontSize: "0.88rem" }}>{ad.title}</span>
        {ad.text && <span style={{ color: TEXT_DIM, fontSize: "0.85rem" }}> — {ad.text}</span>}
      </div>
    </div>
  );
  return (
    <div style={{ padding: "16px 0 0" }}>
      {ad.linkUrl ? <a href={ad.linkUrl} target="_blank" rel="noopener noreferrer sponsored" style={{ textDecoration: "none" }}>{content}</a> : content}
    </div>
  );
}

// ---------------- PUBLICITÉ ----------------
function AdSpace({ adRequests, updateAdRequests }) {
  const [form, setForm] = useState({ companyName: "", contactEmail: "", contactPhone: "", placement: ["Bannière page d'accueil", "Encart espace établissement", "Encart espace médecin"][0], duration: "1 semaine", message: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const placements = ["Bannière page d'accueil", "Encart espace établissement", "Encart espace médecin"];
  const durations = ["1 semaine", "1 mois", "3 mois", "Autre (préciser)"];

  const submit = () => {
    if (!form.companyName.trim() || !form.contactEmail.trim() || submitting) return;
    setSubmitting(true);
    updateAdRequests([...adRequests, { id: "adreq" + Date.now(), ...form, companyName: form.companyName.trim(), status: "nouveau", submitted: new Date().toLocaleDateString("fr-FR") }]);
    setSubmitting(false);
    setSent(true);
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "72px 24px" }}>
      <PageHeader icon={<TrendingUp size={20} color={BRASS} />} title="Espace Publicité" sub="Touchez des médecins et des établissements de santé vérifiés" />
      <p style={{ color: TEXT_DIM, fontSize: "0.92rem", marginTop: 20, maxWidth: 560 }}>
        TROUVE TA RELÈVE est gratuite pour les établissements et les médecins ; la plateforme se finance par la vente d'espaces publicitaires clairement identifiés. Remplissez le formulaire ci-dessous, l'équipe vous recontacte pour finaliser les modalités et le règlement.
      </p>
      {sent ? (
        <Card style={{ marginTop: 32 }}>
          <div style={{ color: VITAL, fontWeight: 500, marginBottom: 6 }}>Demande envoyée</div>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>L'équipe vous recontactera à l'adresse indiquée.</p>
        </Card>
      ) : (
        <Card style={{ marginTop: 32 }}>
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Nom de l'entreprise"><input value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} placeholder="Ex. Laboratoires XYZ" style={inputStyle} /></Field>
            <Field label="Email de contact"><input type="email" value={form.contactEmail} onChange={e => setForm({ ...form, contactEmail: e.target.value })} placeholder="contact@entreprise.com" style={inputStyle} /></Field>
          </div>
          <Field label="Téléphone"><input value={form.contactPhone} onChange={e => setForm({ ...form, contactPhone: e.target.value })} placeholder="Ex. 05 22 XX XX XX" style={inputStyle} /></Field>
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Emplacement souhaité">
              <select value={form.placement} onChange={e => setForm({ ...form, placement: e.target.value })} style={inputStyle}>
                {placements.map(p => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Durée souhaitée">
              <select value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} style={inputStyle}>
                {durations.map(d => <option key={d}>{d}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Message (optionnel)"><textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Précisez votre besoin, votre budget approximatif..." /></Field>
          <button onClick={submit} disabled={!form.companyName.trim() || !form.contactEmail.trim() || submitting} className="btn-hover" style={{ background: BRASS, color: INK, border: "none", padding: "11px 22px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (!form.companyName.trim() || !form.contactEmail.trim() || submitting) ? 0.6 : 1 }}>
            Envoyer la demande
          </button>
        </Card>
      )}
    </div>
  );
}

// ---------------- CONTACT ----------------
function ContactSpace({ session, supportMessages, updateSupportMessages }) {
  const categories = ["Problème technique", "Vérification de compte", "Signalement d'un utilisateur", "Question sur la publicité", "Autre"];
  const [form, setForm] = useState({ name: "", email: session?.user?.email || "", category: categories[0], message: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = () => {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim() || submitting) return;
    setSubmitting(true);
    updateSupportMessages([...supportMessages, { id: "sup" + Date.now(), ...form, name: form.name.trim(), status: "nouveau", submitted: new Date().toLocaleDateString("fr-FR") }]);
    setSubmitting(false);
    setSent(true);
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "72px 24px" }}>
      <PageHeader icon={<MessageCircle size={20} color={VITAL} />} title="Contact / Assistance" sub={`Un problème, une question ? Écrivez-nous, ou à ${CONTACT_EMAIL}.`} />
      {sent ? (
        <Card style={{ marginTop: 32 }}>
          <div style={{ color: VITAL, fontWeight: 500, marginBottom: 6 }}>Message envoyé</div>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>L'équipe reviendra vers vous dès que possible.</p>
        </Card>
      ) : (
        <Card style={{ marginTop: 32 }}>
          <Field label="Nom"><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} style={inputStyle} /></Field>
          <Field label="Email"><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} /></Field>
          <Field label="Catégorie">
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={inputStyle}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Message"><textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={4} style={{ ...inputStyle, resize: "vertical" }} /></Field>
          <button onClick={submit} disabled={!form.name.trim() || !form.email.trim() || !form.message.trim() || submitting} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "11px 22px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (!form.name.trim() || !form.email.trim() || !form.message.trim() || submitting) ? 0.6 : 1 }}>
            Envoyer
          </button>
        </Card>
      )}
    </div>
  );
}

// ---------------- CONFIANCE ET SÉCURITÉ ----------------
const TRUST_FAQ = [
  ["Comment savoir si un médecin est fiable ?", "Chaque médecin vérifié a fourni un CV, son numéro d'inscription à l'Ordre et une carte professionnelle, contrôlés par l'équipe avant que son profil ne soit visible. Le badge « Médecin vérifié » ne s'affiche qu'après validation manuelle par un administrateur."],
  ["Un établissement peut-il être faux ?", "Chaque établissement fournit une adresse, un ICE si disponible, et un document justificatif, comparés à Google Maps quand c'est configuré. Comme pour les médecins, la validation finale reste manuelle."],
  ["Que faire si je soupçonne un faux profil ?", "Utilisez le bouton « Signaler » sur le profil, l'annonce ou la conversation concernée. L'équipe examine chaque signalement."],
  ["Mes données sont-elles protégées ?", "Oui, conformément à la loi 09-08 — voir la Politique de confidentialité pour le détail."],
];

function TrustCenterSpace({ setView }) {
  return (
    <div style={{ maxWidth: 820, margin: "0 auto", padding: "72px 24px" }}>
      <PageHeader icon={<ShieldCheck size={20} color={VITAL} />} title="Confiance et sécurité" sub="Comment la plateforme protège établissements et médecins" />
      <Card style={{ marginTop: 32 }}>
        <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 10 }}>Comment fonctionne la plateforme</h2>
        <p style={{ color: TEXT_DIM, fontSize: "0.88rem", lineHeight: 1.6, marginBottom: 20 }}>TROUVE TA RELÈVE vérifie chaque compte avant de le rendre visible, modère chaque annonce d'établissement, et permet à tout utilisateur de signaler un problème ou d'ouvrir un litige directement depuis le site.</p>

        <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 10 }}>Vérification des médecins</h2>
        <LegalSections sections={VERIFICATION_SECTIONS.slice(0, 3)} />

        <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 10, marginTop: 8 }}>Vérification des établissements</h2>
        <LegalSections sections={[VERIFICATION_SECTIONS[3]]} />

        <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 10, marginTop: 8 }}>Protection des données</h2>
        <p style={{ color: TEXT_DIM, fontSize: "0.85rem", lineHeight: 1.6, marginBottom: 20 }}>Vos documents (CV, carte professionnelle) sont stockés de façon privée, jamais accessibles publiquement — seuls vous-même et l'équipe pouvez les consulter. Détail complet dans la Politique de confidentialité, en pied de page.</p>

        <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 10 }}>Questions fréquentes</h2>
        <LegalSections sections={TRUST_FAQ} />

        <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 10, marginTop: 8 }}>Signaler un problème</h2>
        <p style={{ color: TEXT_DIM, fontSize: "0.85rem", lineHeight: 1.6 }}>Utilisez le bouton « Signaler » présent sur les profils, annonces et conversations, ou écrivez à <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: VITAL }}>{CONTACT_EMAIL}</a>.</p>
      </Card>
    </div>
  );
}

// ---------------- CESSION DE CABINET ----------------
function CabinetSaleSpace({ session, doctors, etablissements, cabinetListings, updateCabinetListings }) {
  const myDoctor = session && doctors.find(d => d.id === session.user.id);
  const myEtab = session && etablissements.find(e => e.id === session.user.id);
  const myName = myDoctor?.name || myEtab?.name || "";
  const myPhone = myDoctor?.phone || myEtab?.phone || "";

  const [form, setForm] = useState({ type: ETABLISSEMENT_TYPES[0], city: "", specialty: SPECIALTIES[0], price: "", priceNegotiable: false, reason: SALE_REASONS[0], description: "", contactName: myName, contactPhone: myPhone, contactEmail: session?.user?.email || "" });
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const activeListings = cabinetListings.filter(l => l.status !== "vendu");
  const myListings = session ? cabinetListings.filter(l => l.sellerId === session.user.id) : [];

  const submit = async () => {
    if (!form.city.trim() || !form.contactName.trim() || !form.contactPhone.trim() || submitting) return;
    setSubmitting(true);
    const photoUrls = await uploadPhotos(photos, `cabinet-${session.user.id}`);
    updateCabinetListings([{ id: "sale" + Date.now(), sellerId: session.user.id, ...form, city: form.city.trim(), photos: photoUrls, status: "active", submitted: new Date().toLocaleDateString("fr-FR") }, ...cabinetListings]);
    setSubmitting(false);
    setSent(true);
    setPhotos([]);
  };

  const markSold = (id) => {
    updateCabinetListings(cabinetListings.map(l => l.id === id ? { ...l, status: "vendu" } : l));
  };
  const removeListing = (id) => {
    if (!window.confirm("Supprimer cette annonce ?")) return;
    updateCabinetListings(cabinetListings.filter(l => l.id !== id));
  };

  const isVerifiedUser = !!(myDoctor?.verified || myEtab?.verified);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "72px 24px" }}>
      <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Cession de cabinet ou clinique" sub="Annonces de vente entre professionnels de santé" />

      {session && isVerifiedUser && (
        <Card style={{ marginTop: 32 }}>
          <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 16 }}>Publier une annonce</h3>
          {sent ? (
            <div>
              <div style={{ color: VITAL, fontWeight: 500, marginBottom: 6 }}>Annonce publiée</div>
              <button onClick={() => setSent(false)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Publier une autre annonce</button>
            </div>
          ) : (
            <>
              <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Type">
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={inputStyle}>
                    {ETABLISSEMENT_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </Field>
                <Field label="Spécialité dominante">
                  <select value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} style={inputStyle}>
                    {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Ville"><input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Ex. Casablanca" style={inputStyle} /></Field>
              <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Prix (DH)"><input type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="Laisser vide si à négocier" style={inputStyle} disabled={form.priceNegotiable} /></Field>
                <Field label="Motif de la cession">
                  <select value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} style={inputStyle}>
                    {SALE_REASONS.map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontSize: "0.8rem", color: TEXT_DIM, cursor: "pointer" }}>
                <input type="checkbox" checked={form.priceNegotiable} onChange={e => setForm({ ...form, priceNegotiable: e.target.checked, price: e.target.checked ? "" : form.price })} />
                Prix à négocier
              </label>
              <Field label="Description (patientèle, équipement, local...)"><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} style={{ ...inputStyle, resize: "vertical" }} /></Field>
              <PhotoUploadField label="Photos" photos={photos} onChange={setPhotos} />
              <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Nom du contact"><input value={form.contactName} onChange={e => setForm({ ...form, contactName: e.target.value })} style={inputStyle} /></Field>
                <Field label="Téléphone du contact"><input value={form.contactPhone} onChange={e => setForm({ ...form, contactPhone: e.target.value })} style={inputStyle} /></Field>
              </div>
              <Field label="Email du contact"><input type="email" value={form.contactEmail} onChange={e => setForm({ ...form, contactEmail: e.target.value })} style={inputStyle} /></Field>
              <button onClick={submit} disabled={!form.city.trim() || !form.contactName.trim() || !form.contactPhone.trim() || submitting} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "11px 20px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (!form.city.trim() || !form.contactName.trim() || !form.contactPhone.trim() || submitting) ? 0.6 : 1 }}>
                {submitting ? "Publication..." : "Publier l'annonce"}
              </button>
            </>
          )}
        </Card>
      )}
      {!session && (
        <Card style={{ marginTop: 32 }}>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>Connectez-vous depuis l'Espace Établissement ou l'Espace Médecin pour publier une annonce de cession.</p>
        </Card>
      )}
      {session && !isVerifiedUser && (
        <Card style={{ marginTop: 32 }}>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>Votre profil médecin ou établissement doit être complété et vérifié avant de pouvoir publier une annonce ici — rendez-vous dans l'Espace Établissement ou l'Espace Médecin.</p>
        </Card>
      )}

      {myListings.length > 0 && (
        <>
          <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginTop: 40, marginBottom: 16 }}>Mes annonces</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {myListings.map(l => (
              <div key={l.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{l.type} · {l.city} <Pill tone={l.status === "vendu" ? "dim" : "vital"}>{l.status}</Pill></div>
                  <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 3 }}>{l.priceNegotiable || !l.price ? "Prix à négocier" : formatDH(l.price)}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {l.status !== "vendu" && <button onClick={() => markSold(l.id)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Marquer vendu</button>}
                  <button onClick={() => removeListing(l.id)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginTop: 40, marginBottom: 16 }}>Annonces disponibles</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {activeListings.length === 0 && <EmptyState text="Aucune annonce de cession pour l'instant." />}
        {activeListings.map(l => (
          <div key={l.id} style={{ padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem" }}>{l.type} · {l.specialty} · {l.city}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{l.reason} · publiée le {l.submitted}</div>
                {l.description && <div style={{ color: TEXT_DIM, fontSize: "0.85rem", marginTop: 8 }}>{l.description}</div>}
                <PhotoGallery photos={l.photos} />
              </div>
              <span style={{ fontFamily: "IBM Plex Mono, monospace", color: PAPER, fontSize: "0.95rem" }}>{l.priceNegotiable || !l.price ? "À négocier" : formatDH(l.price)}</span>
            </div>
            <div style={{ marginTop: 10, borderTop: `1px solid ${LINE}`, paddingTop: 10, color: VITAL, fontSize: "0.82rem" }}>
              Contact : {l.contactName} · {l.contactPhone}{l.contactEmail ? ` · ${l.contactEmail}` : ""}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- MATÉRIEL MÉDICAL ----------------
function EquipmentMarketSpace({ session, doctors, etablissements, equipmentListings, updateEquipmentListings }) {
  const myDoctor = session && doctors.find(d => d.id === session.user.id);
  const myEtab = session && etablissements.find(e => e.id === session.user.id);
  const myPhone = myDoctor?.phone || myEtab?.phone || "";

  const [form, setForm] = useState({ title: "", category: EQUIPMENT_CATEGORIES[0], condition: EQUIPMENT_CONDITIONS[0], price: "", priceNegotiable: false, description: "", contactPhone: myPhone, contactEmail: session?.user?.email || "" });
  const [photos, setPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [filterCategory, setFilterCategory] = useState("Toutes");

  const activeListings = equipmentListings.filter(l => l.status !== "vendu" && (filterCategory === "Toutes" || l.category === filterCategory));
  const myListings = session ? equipmentListings.filter(l => l.sellerId === session.user.id) : [];

  const submit = async () => {
    if (!form.title.trim() || !form.contactPhone.trim() || submitting) return;
    setSubmitting(true);
    const photoUrls = await uploadPhotos(photos, `equip-${session.user.id}`);
    updateEquipmentListings([{ id: "equip" + Date.now(), sellerId: session.user.id, ...form, title: form.title.trim(), photos: photoUrls, status: "active", submitted: new Date().toLocaleDateString("fr-FR") }, ...equipmentListings]);
    setSubmitting(false);
    setSent(true);
    setPhotos([]);
  };

  const markSold = (id) => updateEquipmentListings(equipmentListings.map(l => l.id === id ? { ...l, status: "vendu" } : l));
  const removeListing = (id) => {
    if (!window.confirm("Supprimer cette annonce ?")) return;
    updateEquipmentListings(equipmentListings.filter(l => l.id !== id));
  };

  const isVerifiedUser = !!(myDoctor?.verified || myEtab?.verified);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "72px 24px" }}>
      <PageHeader icon={<Package size={20} color={VITAL} />} title="Matériel médical" sub="Achat et revente de matériel entre professionnels de santé" />

      {session && isVerifiedUser ? (
        <Card style={{ marginTop: 32 }}>
          <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.1rem", marginBottom: 16 }}>Vendre un équipement</h3>
          {sent ? (
            <div>
              <div style={{ color: VITAL, fontWeight: 500, marginBottom: 6 }}>Annonce publiée</div>
              <button onClick={() => setSent(false)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Publier une autre annonce</button>
            </div>
          ) : (
            <>
              <Field label="Titre de l'annonce"><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Ex. Échographe portable, marque X, 2022" style={inputStyle} /></Field>
              <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Catégorie">
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} style={inputStyle}>
                    {EQUIPMENT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="État">
                  <select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} style={inputStyle}>
                    {EQUIPMENT_CONDITIONS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Prix (DH)"><input type="number" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="Laisser vide si à négocier" style={inputStyle} disabled={form.priceNegotiable} /></Field>
              <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, fontSize: "0.8rem", color: TEXT_DIM, cursor: "pointer" }}>
                <input type="checkbox" checked={form.priceNegotiable} onChange={e => setForm({ ...form, priceNegotiable: e.target.checked, price: e.target.checked ? "" : form.price })} />
                Prix à négocier
              </label>
              <Field label="Description"><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} style={{ ...inputStyle, resize: "vertical" }} /></Field>
              <PhotoUploadField label="Photos" photos={photos} onChange={setPhotos} />
              <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Téléphone"><input value={form.contactPhone} onChange={e => setForm({ ...form, contactPhone: e.target.value })} style={inputStyle} /></Field>
                <Field label="Email"><input type="email" value={form.contactEmail} onChange={e => setForm({ ...form, contactEmail: e.target.value })} style={inputStyle} /></Field>
              </div>
              <button onClick={submit} disabled={!form.title.trim() || !form.contactPhone.trim() || submitting} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "11px 20px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (!form.title.trim() || !form.contactPhone.trim() || submitting) ? 0.6 : 1 }}>
                {submitting ? "Publication..." : "Publier l'annonce"}
              </button>
            </>
          )}
        </Card>
      ) : !session ? (
        <Card style={{ marginTop: 32 }}>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>Connectez-vous depuis l'Espace Établissement ou l'Espace Médecin pour vendre un équipement.</p>
        </Card>
      ) : (
        <Card style={{ marginTop: 32 }}>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>Votre profil médecin ou établissement doit être complété et vérifié avant de pouvoir publier une annonce ici — rendez-vous dans l'Espace Établissement ou l'Espace Médecin.</p>
        </Card>
      )}

      {myListings.length > 0 && (
        <>
          <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginTop: 40, marginBottom: 16 }}>Mes annonces</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {myListings.map(l => (
              <div key={l.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{l.title} <Pill tone={l.status === "vendu" ? "dim" : "vital"}>{l.status}</Pill></div>
                <div style={{ display: "flex", gap: 8 }}>
                  {l.status !== "vendu" && <button onClick={() => markSold(l.id)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Marquer vendu</button>}
                  <button onClick={() => removeListing(l.id)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 40, marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <h3 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem" }}>Annonces disponibles</h3>
        <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ ...inputStyle, maxWidth: 220 }}>
          <option>Toutes</option>
          {EQUIPMENT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {activeListings.length === 0 && <EmptyState text="Aucune annonce de matériel pour l'instant." />}
        {activeListings.map(l => (
          <div key={l.id} style={{ padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem" }}>{l.title}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{l.category} · {l.condition} · publiée le {l.submitted}</div>
                {l.description && <div style={{ color: TEXT_DIM, fontSize: "0.85rem", marginTop: 8 }}>{l.description}</div>}
                <PhotoGallery photos={l.photos} />
              </div>
              <span style={{ fontFamily: "IBM Plex Mono, monospace", color: PAPER, fontSize: "0.95rem" }}>{l.priceNegotiable || !l.price ? "À négocier" : formatDH(l.price)}</span>
            </div>
            <div style={{ marginTop: 10, borderTop: `1px solid ${LINE}`, paddingTop: 10, color: VITAL, fontSize: "0.82rem" }}>
              Contact : {l.contactPhone}{l.contactEmail ? ` · ${l.contactEmail}` : ""}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------- ÉTABLISSEMENT ----------------
function EstablishmentSpace({ session, missions, updateMissions, doctors, etablissements, updateEtablissements, verifications, updateVerifications, messages, updateMessages, notifications, updateNotifications, notificationPrefs, updateNotificationPrefs, notificationLog, reports, updateReports }) {
  const [profileForm, setProfileForm] = useState({ name: "", phone: "", type: ETABLISSEMENT_TYPES[0], address: "", city: "", ice: "", website: "", responsableName: "", cguAccepted: false, phoneVerified: false });
  const [profileFile, setProfileFile] = useState(null);
  const [profileFileError, setProfileFileError] = useState("");
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [form, setForm] = useState({ listingType: LISTING_TYPES[0], specialty: SPECIALTIES[0], motif: MOTIFS[0], contractType: CONTRACT_TYPES[0], dateDebut: "", dateFin: "", modalites: "", medecinRemplace: "", description: "", rate: "" });
  const [submittingMission, setSubmittingMission] = useState(false);
  const [filterSpec, setFilterSpec] = useState("Toutes");
  const [toast, setToast] = useState("");
  const [editingEtab, setEditingEtab] = useState(false);
  const [editEtabForm, setEditEtabForm] = useState(null);
  const [showCGU, setShowCGU] = useState(false);
  const [chatWith, setChatWith] = useState(null);
  const [showInbox, setShowInbox] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [ratingMission, setRatingMission] = useState(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [disputeMission, setDisputeMission] = useState(null);

  if (!session) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Espace Cabinet / Clinique" sub="Connectez-vous ou créez un compte pour continuer" />
        <AuthGate />
      </div>
    );
  }

  const myEtab = etablissements.find(e => e.id === session.user.id);

  if (!myEtab) {
    const completeProfile = async () => {
      if (!profileForm.name.trim() || !profileForm.address.trim() || !profileForm.cguAccepted || submittingProfile) return;
      setSubmittingProfile(true);
      let docPath = "";
      if (profileFile) {
        const fileName = `etab-${session.user.id}-${profileFile.name}`;
        const { error } = await supabase.storage.from('documents').upload(fileName, profileFile);
        if (!error) docPath = fileName;
      }
      let placesMatch = { configured: false, addressMatch: false, nameOrPhoneMatch: false, note: "Vérification Google Maps indisponible." };
      try {
        const res = await fetch('/api/verify-establishment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: profileForm.name.trim(), address: profileForm.address.trim(), city: profileForm.city.trim(), phone: profileForm.phone.trim() }) });
        if (res.ok) placesMatch = await res.json();
      } catch (e) { /* backend /api indisponible -> reste en vérification manuelle, pas bloquant */ }
      const newEtab = {
        id: session.user.id, name: profileForm.name.trim(), phone: profileForm.phone.trim(), type: profileForm.type,
        address: profileForm.address.trim(), city: profileForm.city.trim(), ice: profileForm.ice.trim(), website: profileForm.website.trim(),
        responsableName: profileForm.responsableName.trim(), emailVerified: !!session.user.email_confirmed_at, phoneVerified: profileForm.phoneVerified,
        placesMatch, docPath, verified: false, cguAcceptedAt: new Date().toISOString(), createdAt: new Date().toISOString(),
      };
      const { score, status } = computeEstablishmentScore(newEtab);
      newEtab.verificationScore = score;
      newEtab.verificationStatus = status;
      updateEtablissements([...etablissements, newEtab]);
      updateVerifications([...verifications, { id: "v" + Date.now(), type: "Établissement", name: profileForm.name.trim(), specialty: profileForm.type, submitted: new Date().toLocaleDateString("fr-FR"), etablissementId: session.user.id, docPath }]);
      notifyAdmins("Nouvel établissement à vérifier", `${profileForm.name.trim()} (${profileForm.type}) vient de s'inscrire.`, "new_etab_verification");
      setSubmittingProfile(false);
    };
    const onFile = e => {
      const f = e.target.files[0];
      const err = validateFile(f);
      setProfileFileError(err || "");
      setProfileFile(err ? null : f);
    };
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Espace Cabinet / Clinique" sub="Complétez votre profil pour continuer" />
        <Card style={{ marginTop: 32 }}>
          <Field label="Type d'établissement">
            <select value={profileForm.type} onChange={e => setProfileForm({ ...profileForm, type: e.target.value })} style={inputStyle}>
              {ETABLISSEMENT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Nom de l'établissement">
            <input value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} placeholder="Ex. Cabinet Dr. Alaoui / Clinique Ambassadeurs" style={inputStyle} />
          </Field>
          <Field label="Nom du responsable">
            <input value={profileForm.responsableName} onChange={e => setProfileForm({ ...profileForm, responsableName: e.target.value })} placeholder="Ex. Dr. K. Alaoui" style={inputStyle} />
          </Field>
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Ville"><input value={profileForm.city} onChange={e => setProfileForm({ ...profileForm, city: e.target.value })} placeholder="Ex. Rabat" style={inputStyle} /></Field>
            <Field label="ICE (15 chiffres, si disponible)"><input value={profileForm.ice} onChange={e => setProfileForm({ ...profileForm, ice: e.target.value })} placeholder="000000000000000" style={inputStyle} /></Field>
          </div>
          <Field label="Adresse complète"><input value={profileForm.address} onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} placeholder="Rue, quartier, ville" style={inputStyle} /></Field>
          <Field label="Site web ou lien Google Maps (optionnel)"><input value={profileForm.website} onChange={e => setProfileForm({ ...profileForm, website: e.target.value })} placeholder="https://..." style={inputStyle} /></Field>
          <Field label="Téléphone de l'établissement">
            <input value={profileForm.phone} onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="Ex. 05 37 XX XX XX" style={inputStyle} />
          </Field>
          <OtpVerification phone={profileForm.phone} verified={profileForm.phoneVerified} onVerified={() => setProfileForm({ ...profileForm, phoneVerified: true })} />
          <FileField label="Registre de commerce ou autorisation d'exploitation (optionnel)" file={profileFile} onChange={onFile} error={profileFileError} />
          <label style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 16, fontSize: "0.8rem", color: TEXT_DIM, cursor: "pointer" }}>
            <input type="checkbox" checked={profileForm.cguAccepted} onChange={e => setProfileForm({ ...profileForm, cguAccepted: e.target.checked })} style={{ marginTop: 3 }} />
            <span>J'ai lu et j'accepte la <span onClick={ev => { ev.preventDefault(); setShowCGU(true); }} style={{ color: VITAL, textDecoration: "underline", cursor: "pointer" }}>politique d'utilisation</span>.</span>
          </label>
          <button onClick={completeProfile} disabled={!profileForm.name.trim() || !profileForm.address.trim() || !profileForm.cguAccepted || submittingProfile} style={{ background: VITAL, color: INK, border: "none", padding: "11px 20px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (!profileForm.name.trim() || !profileForm.address.trim() || !profileForm.cguAccepted || submittingProfile) ? 0.6 : 1 }}>
            {submittingProfile ? "Envoi..." : "Continuer"}
          </button>
          <p style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 14 }}>Votre établissement sera vérifié par l'équipe avant de pouvoir publier des annonces (ICE, autorisation d'exercice).</p>
        </Card>
        {showCGU && <Modal title="Politique d'utilisation" onClose={() => setShowCGU(false)} wide><LegalSections sections={CGU_SECTIONS} /></Modal>}
      </div>
    );
  }

  if (myEtab.rejected) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Espace Cabinet / Clinique" sub={myEtab.name} />
        <Card style={{ marginTop: 32 }}>
          <div style={{ color: DANGER, fontWeight: 500, marginBottom: 8 }}>Profil refusé</div>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem", marginBottom: 16 }}>{myEtab.rejectionReason || "Aucune raison précisée."}</p>
          <button onClick={() => updateEtablissements(etablissements.map(e => e.id === myEtab.id ? { ...e, rejected: false, rejectionReason: "" } : e))} style={{ background: VITAL, color: INK, border: "none", padding: "9px 16px", borderRadius: 4, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>Modifier et resoumettre</button>
          <button onClick={() => supabase.auth.signOut()} style={{ marginLeft: 8, background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "9px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Déconnexion</button>
        </Card>
      </div>
    );
  }

  if (!myEtab.verified) {
    const scoreResult = computeEstablishmentScore(myEtab);
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Espace Cabinet / Clinique" sub={myEtab.name} />
        <Card style={{ marginTop: 32, textAlign: "center" }}>
          <FileCheck2 size={28} color={BRASS} style={{ margin: "0 auto 14px" }} />
          <div style={{ color: PAPER, fontWeight: 500, marginBottom: 8 }}>Établissement en cours de vérification</div>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>Vous pourrez publier des annonces dès validation par l'équipe.</p>
          {myEtab.infoRequested && <div style={{ color: BRASS, fontSize: "0.82rem", marginTop: 10, textAlign: "left", background: "rgba(192,138,69,0.1)", padding: "8px 12px", borderRadius: 4 }}>L'équipe a besoin d'un complément : {myEtab.infoRequestReason}</div>}
          <div style={{ textAlign: "left", marginTop: 16 }}><ScoreBreakdown result={scoreResult} /></div>
          <button onClick={() => supabase.auth.signOut()} style={{ marginTop: 16, background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Déconnexion</button>
        </Card>
      </div>
    );
  }

  const verifiedDoctors = doctors.filter(d => d.verified);
  const visibleDoctors = filterSpec === "Toutes" ? verifiedDoctors : verifiedDoctors.filter(d => d.specialty === filterSpec);
  const myMissions = missions.filter(m => m.etablissementId === myEtab.id);
  const myOpenSpecialties = new Set(myMissions.filter(m => m.status === "ouverte" && m.approved).map(m => m.specialty));
  const { matched: matchedDoctors, others: otherDoctors } = splitByMatch(visibleDoctors, d => myOpenSpecialties.has(d.specialty));

  const postMission = () => {
    if (submittingMission) return;
    const isRecrutement = form.listingType === "Recrutement";
    if (!form.dateDebut || !form.modalites || !form.rate) { setToast("Merci de remplir tous les champs obligatoires."); return; }
    if (!isRecrutement && !form.dateFin) { setToast("La date de fin est obligatoire pour un remplacement."); return; }
    if (!isRecrutement && form.dateFin < form.dateDebut) { setToast("La date de fin doit être après la date de début."); return; }
    const rateNum = Number(form.rate);
    if (isNaN(rateNum) || rateNum <= 0) { setToast("Le tarif doit être un nombre positif."); return; }
    setSubmittingMission(true);
    const m = {
      id: "m" + Date.now(),
      etablissementId: myEtab.id,
      listingType: form.listingType,
      specialty: form.specialty,
      motif: isRecrutement ? "" : form.motif,
      contractType: isRecrutement ? form.contractType : "",
      dateDebut: form.dateDebut,
      dateFin: isRecrutement ? "" : form.dateFin,
      modalites: form.modalites.trim(),
      medecinRemplace: isRecrutement ? "" : form.medecinRemplace.trim(),
      description: form.description.trim(),
      rate: rateNum,
      status: "ouverte",
      approved: false,
      rejected: false,
      applicants: [],
      createdAt: new Date().toISOString()
    };
    updateMissions([m, ...missions]);
    setForm({ listingType: LISTING_TYPES[0], specialty: SPECIALTIES[0], motif: MOTIFS[0], contractType: CONTRACT_TYPES[0], dateDebut: "", dateFin: "", modalites: "", medecinRemplace: "", description: "", rate: "" });
    setToast("Annonce envoyée pour vérification — elle sera visible aux médecins dès validation par l'équipe.");
    setSubmittingMission(false);
    setTimeout(() => setToast(""), 4000);
  };

  const selectApplicant = (missionId, doctorId) => {
    const mission = missions.find(m => m.id === missionId);
    if (hasScheduleConflict(doctorId, mission.dateDebut, mission.dateFin, missions)) {
      if (!window.confirm("Ce médecin a déjà un engagement confirmé sur une période qui chevauche celle-ci. Le sélectionner quand même ?")) return;
    }
    updateMissions(missions.map(m => m.id === missionId ? { ...m, status: "pourvue", assignedTo: doctorId } : m));
    updateNotifications(pushNotification(notifications, doctorId, `Vous avez été sélectionné pour une annonce en ${mission.specialty} (${formatPeriod(mission)}).`));
  };

  const completeMission = (missionId, rating, comment) => {
    updateMissions(missions.map(m => m.id === missionId ? { ...m, status: "terminée", rating, reviewComment: comment } : m));
    setRatingMission(null);
    setRatingValue(0);
    setReviewComment("");
  };

  const deleteMission = (mission) => {
    if (!window.confirm("Supprimer cette annonce ? Cette action est irréversible.")) return;
    updateMissions(missions.filter(m => m.id !== mission.id));
    if (mission.assignedTo) {
      updateNotifications(pushNotification(notifications, mission.assignedTo, `L'annonce en ${mission.specialty} (${formatPeriod(mission)}) à laquelle vous étiez assigné a été annulée par l'établissement.`));
    }
  };

  const raiseDispute = (mission, reason, attachments) => {
    updateMissions(missions.map(m => m.id === mission.id ? { ...m, dispute: { reason, raisedBy: "etablissement", status: "ouvert", attachments: attachments || [], history: [{ by: "etablissement", text: reason, ts: Date.now() }] } } : m));
    if (mission.assignedTo) updateNotifications(pushNotification(notifications, mission.assignedTo, `Un litige a été signalé sur l'annonce en ${mission.specialty}.`));
    notifyAdmins("Nouveau litige", `Litige signalé sur une annonce en ${mission.specialty}.`, "new_dispute");
    setDisputeMission(null);
  };

  const startEditEtab = () => {
    setEditEtabForm({ name: myEtab.name, phone: myEtab.phone || "", type: myEtab.type });
    setEditingEtab(true);
  };

  const saveEditEtab = () => {
    updateEtablissements(etablissements.map(e => e.id === myEtab.id ? { ...e, name: editEtabForm.name, phone: editEtabForm.phone, type: editEtabForm.type } : e));
    setEditingEtab(false);
  };

  const renderDoctorCard = (d) => {
    const avg = avgRating(d.id, missions);
    const alreadyApplied = missions.some(m => m.etablissementId === myEtab.id && m.applicants.includes(d.id));
    const reviews = doctorReviews(d.id, missions, etablissements).filter(r => r.comment).slice(0, 2);
    return (
      <div key={d.id} style={{ padding: "12px 14px", background: INK, border: `1px solid ${LINE}`, borderRadius: 4 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div>
            <div style={{ color: PAPER, fontSize: "0.9rem", fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>{d.name} <BadgeCheck size={14} color={VITAL} /></div>
            <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 2 }}>{d.specialty} · {d.city}</div>
            {d.bio && <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 4, maxWidth: 320 }}>{d.bio}</div>}
            {avg !== null && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
                <StarRating value={Math.round(avg)} size={11} />
                <span style={{ color: TEXT_DIM, fontSize: "0.72rem" }}>{avg.toFixed(1)}</span>
              </div>
            )}
          </div>
          <div style={{ color: TEXT_DIM, fontSize: "0.78rem", textAlign: "right", flexShrink: 0 }}>
            <div>{formatDH(d.rate)} / annonce</div>
            {alreadyApplied ? (
              <div style={{ marginTop: 2, color: VITAL }}>{d.phone}{d.email ? ` · ${d.email}` : ""}</div>
            ) : (
              <div style={{ marginTop: 2, fontStyle: "italic" }}>Coordonnées après candidature</div>
            )}
          </div>
        </div>
        <div style={{ marginTop: 8 }}><ReportButton targetType="Médecin" targetId={d.id} targetLabel={d.name} reporterId={myEtab.id} reports={reports} updateReports={updateReports} /></div>
        {reviews.length > 0 && (
          <div style={{ marginTop: 8, borderTop: `1px solid ${LINE}`, paddingTop: 8 }}>
            {reviews.map(r => (
              <div key={r.id} style={{ fontSize: "0.75rem", color: TEXT_DIM, marginBottom: 4 }}>« {r.comment} » — {r.etablissementName}</div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "56px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <PageHeader icon={<Building2 size={20} color={VITAL} />} title="Espace Cabinet / Clinique" sub={myEtab.name} />
        {!editingEtab && (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setShowInbox(true)} aria-label="Messagerie" className="icon-btn" style={{ background: "transparent", border: `1px solid ${LINE}`, borderRadius: 4, padding: "8px 12px", cursor: "pointer", color: PAPER }}><Inbox size={15} /></button>
            <NotificationBell userId={myEtab.id} notifications={notifications} updateNotifications={updateNotifications} />
            <button onClick={() => setShowSettings(true)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Paramètres</button>
            <button onClick={startEditEtab} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Modifier</button>
            <button onClick={() => supabase.auth.signOut()} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><LogOut size={13} /> Déconnexion</button>
          </div>
        )}
      </div>

      {editingEtab && (
        <Card style={{ marginTop: 20 }}>
          <Field label="Type d'établissement">
            <select value={editEtabForm.type} onChange={e => setEditEtabForm({ ...editEtabForm, type: e.target.value })} style={inputStyle}>
              {ETABLISSEMENT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Nom de l'établissement"><input value={editEtabForm.name} onChange={e => setEditEtabForm({ ...editEtabForm, name: e.target.value })} style={inputStyle} /></Field>
          <Field label="Téléphone"><input value={editEtabForm.phone} onChange={e => setEditEtabForm({ ...editEtabForm, phone: e.target.value })} style={inputStyle} /></Field>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={saveEditEtab} disabled={!editEtabForm.name.trim()} style={{ background: VITAL, color: INK, border: "none", padding: "10px 18px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>Enregistrer</button>
            <button onClick={() => setEditingEtab(false)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "10px 18px", borderRadius: 4, fontSize: "0.85rem", cursor: "pointer" }}>Annuler</button>
          </div>
        </Card>
      )}

      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 40 }}>
        <Card>
          <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginBottom: 18 }}>Publier une annonce</h2>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {LISTING_TYPES.map(t => (
              <button key={t} onClick={() => setForm({ ...form, listingType: t })} style={{ flex: 1, padding: "8px", borderRadius: 4, border: `1px solid ${LINE}`, background: form.listingType === t ? VITAL : "transparent", color: form.listingType === t ? INK : TEXT_DIM, cursor: "pointer", fontWeight: 600, fontSize: "0.82rem" }}>{t}</button>
            ))}
          </div>
          <Field label="Spécialité">
            <select value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} style={inputStyle}>
              {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          {form.listingType === "Remplacement" ? (
            <Field label="Motif du remplacement">
              <select value={form.motif} onChange={e => setForm({ ...form, motif: e.target.value })} style={inputStyle}>
                {MOTIFS.map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>
          ) : (
            <Field label="Type de contrat">
              <select value={form.contractType} onChange={e => setForm({ ...form, contractType: e.target.value })} style={inputStyle}>
                {CONTRACT_TYPES.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
          )}
          <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label={form.listingType === "Recrutement" ? "Date de début souhaitée *" : "Date de début *"}><input type="date" value={form.dateDebut} onChange={e => setForm({ ...form, dateDebut: e.target.value })} style={inputStyle} /></Field>
            {form.listingType === "Remplacement" && <Field label="Date de fin *"><input type="date" value={form.dateFin} onChange={e => setForm({ ...form, dateFin: e.target.value })} style={inputStyle} /></Field>}
          </div>
          {form.listingType === "Remplacement" && form.dateDebut && form.dateFin && durationDays(form.dateDebut, form.dateFin) && (
            <div style={{ color: VITAL, fontSize: "0.78rem", marginTop: -8, marginBottom: 16 }}>Durée : {durationDays(form.dateDebut, form.dateFin)} jour(s)</div>
          )}
          <Field label="Modalités (rythme, horaires)"><input value={form.modalites} onChange={e => setForm({ ...form, modalites: e.target.value })} placeholder="Ex. Temps plein, du lundi au vendredi" style={inputStyle} /></Field>
          {form.listingType === "Remplacement" && <Field label="Médecin remplacé (optionnel)"><input value={form.medecinRemplace} onChange={e => setForm({ ...form, medecinRemplace: e.target.value })} placeholder="Ex. Dr. R. Idrissi" style={inputStyle} /></Field>}
          <Field label="Description (optionnel)"><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Contexte, environnement de travail, équipe..." /></Field>
          <Field label={form.listingType === "Recrutement" ? "Rémunération proposée (DH/mois)" : "Rémunération proposée (DH)"}><input value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} placeholder="Ex. 3500" style={inputStyle} type="number" min="1" /></Field>
          <button onClick={postMission} disabled={submittingMission} className="btn-hover" style={{ marginTop: 8, background: VITAL, color: INK, border: "none", padding: "12px 22px", fontWeight: 600, fontSize: "0.85rem", borderRadius: 4, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, opacity: submittingMission ? 0.7 : 1 }}>
            <Plus size={16} /> Publier l'annonce
          </button>
          {toast && <div style={{ marginTop: 14, fontSize: "0.82rem", color: VITAL }}>{toast}</div>}
        </Card>

        <Card>
          <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginBottom: 18 }}>Médecins vérifiés disponibles</h2>
          <Field label="Filtrer par spécialité">
            <select value={filterSpec} onChange={e => setFilterSpec(e.target.value)} style={inputStyle}>
              <option>Toutes</option>
              {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          {matchedDoctors.length > 0 && (
            <>
              <div style={{ color: TEXT_DIM, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 10, marginBottom: 8 }}>Pour vos annonces en cours</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                {matchedDoctors.map(renderDoctorCard)}
              </div>
            </>
          )}
          <div style={{ color: TEXT_DIM, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 10, marginBottom: 8 }}>{matchedDoctors.length > 0 ? "Autres médecins vérifiés" : "Médecins vérifiés"}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {otherDoctors.length === 0 && matchedDoctors.length === 0 && <EmptyState text="Aucun médecin vérifié sur cette spécialité pour l'instant." />}
            {otherDoctors.map(renderDoctorCard)}
          </div>
        </Card>
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Mes annonces publiées</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {myMissions.length === 0 && <EmptyState text="Vous n'avez publié aucune annonce pour l'instant." />}
        {myMissions.map(m => (
          <div key={m.id} style={{ padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 8 }}>{m.specialty} <Pill tone={m.listingType === "Recrutement" ? "brass" : "dim"}>{m.listingType || "Remplacement"}</Pill></div>
                <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{formatPeriod(m)} · {m.listingType === "Recrutement" ? m.contractType : m.motif}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 2 }}>{m.modalites}{m.medecinRemplace ? ` · Remplace ${m.medecinRemplace}` : ""}</div>
                {m.description && <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 4 }}>{m.description}</div>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontFamily: "IBM Plex Mono, monospace", color: PAPER, fontSize: "0.9rem" }}>{formatDH(m.rate)}</span>
                {!m.approved && !m.rejected && <Pill tone="brass">en vérification</Pill>}
                {m.rejected && <Pill tone="danger">refusée</Pill>}
                {m.approved && <Pill tone={m.status === "ouverte" ? "vital" : m.status === "pourvue" ? "brass" : "dim"}>{m.status}</Pill>}
                {m.dispute && <Pill tone="danger">litige {m.dispute.status}</Pill>}
              </div>
            </div>
            {m.rejected && <div style={{ marginTop: 10, color: DANGER, fontSize: "0.8rem" }}>Motif du refus : {m.rejectionReason || "non précisé"}</div>}
            {m.approved && m.status === "ouverte" && m.applicants.length > 0 && (
              <div style={{ marginTop: 12, borderTop: `1px solid ${LINE}`, paddingTop: 12 }}>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginBottom: 8 }}>Candidatures reçues :</div>
                {m.applicants.map(aid => {
                  const doc = doctors.find(d => d.id === aid);
                  if (!doc) return null;
                  const conflict = hasScheduleConflict(aid, m.dateDebut, m.dateFin, missions);
                  return (
                    <div key={aid} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", flexWrap: "wrap", gap: 8 }}>
                      <span style={{ color: PAPER, fontSize: "0.85rem" }}>{doc.name}{conflict && <span style={{ color: BRASS, fontSize: "0.72rem", marginLeft: 6 }}>⚠ déjà occupé sur cette période</span>}</span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button onClick={() => setChatWith({ mission: m, doctor: doc })} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><MessageCircle size={13} /> Discuter</button>
                        <button onClick={() => selectApplicant(m.id, aid)} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>Sélectionner</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {m.approved && m.status === "ouverte" && m.applicants.length === 0 && (
              <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: TEXT_DIM, fontSize: "0.78rem" }}>En attente de candidatures.</span>
                <button onClick={() => deleteMission(m)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Supprimer</button>
              </div>
            )}
            {!m.approved && !m.rejected && (
              <div style={{ marginTop: 10, display: "flex", justifyContent: "flex-end" }}>
                <button onClick={() => deleteMission(m)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Retirer</button>
              </div>
            )}
            {m.status === "pourvue" && (
              <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `1px solid ${LINE}`, paddingTop: 12, flexWrap: "wrap", gap: 8 }}>
                <span style={{ color: VITAL, fontSize: "0.82rem" }}>Attribué à {doctors.find(d => d.id === m.assignedTo)?.name || "—"}</span>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button onClick={() => { const doc = doctors.find(d => d.id === m.assignedTo); if (doc) setChatWith({ mission: m, doctor: doc }); }} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><MessageCircle size={13} /> Discuter</button>
                  {!m.dispute && <button onClick={() => setDisputeMission(m)} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><Flag size={13} /> Litige</button>}
                  <button onClick={() => { setRatingMission(m); setRatingValue(0); setReviewComment(""); }} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Marquer terminé</button>
                  <button onClick={() => deleteMission(m)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Supprimer</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {showInbox && <MessagesInbox userId={myEtab.id} role="etablissement" missions={missions} doctors={doctors} etablissements={etablissements} messages={messages} updateMessages={updateMessages} onClose={() => setShowInbox(false)} />}

      {showSettings && (
        <Modal title="Paramètres" onClose={() => setShowSettings(false)} wide>
          <PasswordSettings userEmail={session.user.email} />
          <NotificationPreferences userId={myEtab.id} types={NOTIFICATION_TYPES_ETAB} prefs={notificationPrefs} updatePrefs={updateNotificationPrefs} notificationLog={notificationLog} />
        </Modal>
      )}

      {chatWith && (
        <ChatModal
          mission={chatWith.mission}
          doctorId={chatWith.doctor.id}
          myRole="etablissement"
          title={`Discussion avec ${chatWith.doctor.name}`}
          messages={messages}
          updateMessages={updateMessages}
          onClose={() => setChatWith(null)}
          reports={reports}
          updateReports={updateReports}
          reporterId={myEtab.id}
        />
      )}

      {ratingMission && (
        <Modal title="Noter le médecin" onClose={() => setRatingMission(null)}>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem", marginBottom: 18 }}>
            Comment s'est passée l'annonce avec {doctors.find(d => d.id === ratingMission.assignedTo)?.name || "ce médecin"} ?
          </p>
          <div style={{ marginBottom: 16 }}><StarRating value={ratingValue} onChange={setRatingValue} size={30} /></div>
          <Field label="Avis (optionnel, visible sur le profil du médecin)">
            <textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Ex. Ponctuel, très bon relationnel avec l'équipe." />
          </Field>
          <button onClick={() => completeMission(ratingMission.id, ratingValue, reviewComment.trim())} disabled={!ratingValue} style={{ background: VITAL, color: INK, border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer", opacity: !ratingValue ? 0.6 : 1 }}>
            Confirmer et marquer terminé
          </button>
        </Modal>
      )}

      {disputeMission && <DisputeModal onSubmit={(reason, attachments) => raiseDispute(disputeMission, reason, attachments)} onClose={() => setDisputeMission(null)} />}
    </div>
  );
}

// ---------------- DOCTOR ----------------
function DoctorSpace({ session, missions, updateMissions, doctors, updateDoctors, etablissements, verifications, updateVerifications, messages, updateMessages, notifications, updateNotifications, notificationPrefs, updateNotificationPrefs, notificationLog, reports, updateReports }) {
  const [form, setForm] = useState({ name: "", specialty: SPECIALTIES[0], city: "", rate: "", phone: "", rcpExpiry: "", bio: "", orderNumber: "", phoneVerified: false, cguAccepted: false });
  const [filterSpec, setFilterSpec] = useState("Toutes");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [docFile, setDocFile] = useState(null);
  const [docFileError, setDocFileError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [showCGU, setShowCGU] = useState(false);
  const [chatWith, setChatWith] = useState(null);
  const [showInbox, setShowInbox] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [disputeMission, setDisputeMission] = useState(null);

  if (!session) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub="Connectez-vous ou créez un compte pour continuer" />
        <AuthGate />
      </div>
    );
  }

  const me = doctors.find(d => d.id === session.user.id);

  if (me && me.rejected) {
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub={me.name} />
        <Card style={{ marginTop: 32 }}>
          <div style={{ color: DANGER, fontWeight: 500, marginBottom: 8 }}>Profil refusé</div>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem", marginBottom: 16 }}>{me.rejectionReason || "Aucune raison précisée."}</p>
          <button onClick={() => updateDoctors(doctors.map(d => d.id === me.id ? { ...d, rejected: false, rejectionReason: "" } : d))} style={{ background: VITAL, color: INK, border: "none", padding: "9px 16px", borderRadius: 4, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}>Modifier et resoumettre</button>
          <button onClick={() => supabase.auth.signOut()} style={{ marginLeft: 8, background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "9px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Déconnexion</button>
        </Card>
      </div>
    );
  }

  if (!me) {
    const register = async () => {
      const rateNum = Number(form.rate);
      if (!form.name || !form.city || !form.rate || !form.orderNumber.trim() || !docFile || !form.cguAccepted || isNaN(rateNum) || rateNum <= 0) return;
      setUploading(true);
      const id = session.user.id;
      let docPath = "";
      const fileName = `${id}-${docFile.name}`;
      const { error } = await supabase.storage.from('documents').upload(fileName, docFile);
      if (!error) docPath = fileName;

      let ocrResult = { configured: false, extractedText: "", nameMatch: false, orderNumberMatch: false, specialtyMatch: false, note: "OCR indisponible." };
      if (docPath) {
        try {
          const res = await fetch('/api/verify-document', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ documentPath: docPath, expectedName: form.name.trim(), expectedOrderNumber: form.orderNumber.trim(), expectedSpecialty: form.specialty }) });
          if (res.ok) ocrResult = await res.json();
        } catch (e) { /* backend /api indisponible -> reste en vérification manuelle, pas bloquant */ }
      }

      const doc = { id, name: form.name.trim(), specialty: form.specialty, city: form.city.trim(), rate: rateNum, phone: form.phone.trim(), rcpExpiry: form.rcpExpiry, bio: form.bio.trim(), orderNumber: form.orderNumber.trim(), email: session.user.email, emailVerified: !!session.user.email_confirmed_at, phoneVerified: form.phoneVerified, docPath, ocrResult, verified: false, cguAcceptedAt: new Date().toISOString(), createdAt: new Date().toISOString() };
      const { score, status } = computeDoctorScore(doc);
      doc.verificationScore = score;
      doc.verificationStatus = status;
      updateDoctors([doc, ...doctors]);
      updateVerifications([{ id: "v" + Date.now(), type: "Médecin", name: form.name, specialty: form.specialty, submitted: new Date().toLocaleDateString("fr-FR"), doctorId: id, docPath }, ...verifications]);
      notifyAdmins("Nouveau médecin à vérifier", `${form.name.trim()} (${form.specialty}) vient de s'inscrire.`, "new_doctor_verification");
      setUploading(false);
    };
    const onFile = e => {
      const f = e.target.files[0];
      const err = validateFile(f);
      setDocFileError(err || "");
      setDocFile(err ? null : f);
    };
    const canSubmit = form.name && form.city && form.rate && form.orderNumber.trim() && docFile && form.cguAccepted;
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub="Complétez votre profil pour recevoir des propositions" />
        <Card style={{ marginTop: 32 }}>
          <Field label="Nom complet"><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex. Dr. K. Benali" style={inputStyle} /></Field>
          <Field label="Spécialité">
            <select value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} style={inputStyle}>
              {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Ville"><input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="Ex. Rabat" style={inputStyle} /></Field>
          <Field label="Numéro d'inscription à l'Ordre"><input value={form.orderNumber} onChange={e => setForm({ ...form, orderNumber: e.target.value })} placeholder="Ex. 12345" style={inputStyle} /></Field>
          <Field label="Tarif habituel (DH)"><input value={form.rate} onChange={e => setForm({ ...form, rate: e.target.value })} placeholder="Ex. 3000" style={inputStyle} type="number" min="1" /></Field>
          <Field label="Téléphone"><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Ex. 06 12 34 56 78" style={inputStyle} /></Field>
          <OtpVerification phone={form.phone} verified={form.phoneVerified} onVerified={() => setForm({ ...form, phoneVerified: true })} />
          <Field label="Date d'expiration de l'assurance RCP"><input type="date" value={form.rcpExpiry} onChange={e => setForm({ ...form, rcpExpiry: e.target.value })} style={inputStyle} /></Field>
          <Field label="Description (optionnel)"><textarea value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Expérience, approche, disponibilités..." /></Field>
          <FileField label="Carte professionnelle ou attestation d'inscription à l'Ordre (obligatoire)" file={docFile} onChange={onFile} error={docFileError} />
          <label style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 16, fontSize: "0.8rem", color: TEXT_DIM, cursor: "pointer" }}>
            <input type="checkbox" checked={form.cguAccepted} onChange={e => setForm({ ...form, cguAccepted: e.target.checked })} style={{ marginTop: 3 }} />
            <span>J'ai lu et j'accepte la <span onClick={ev => { ev.preventDefault(); setShowCGU(true); }} style={{ color: VITAL, textDecoration: "underline", cursor: "pointer" }}>politique d'utilisation</span>.</span>
          </label>
          <button onClick={register} disabled={uploading || !canSubmit} style={{ background: VITAL, color: INK, border: "none", padding: "11px 20px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (uploading || !canSubmit) ? 0.6 : 1 }}>{uploading ? "Envoi en cours..." : "Créer mon profil"}</button>
          <p style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 14 }}>Votre profil sera visible aux cabinets et cliniques une fois vérifié par l'équipe. (CV, inscription à l'Ordre, assurance RCP)</p>
        </Card>
        {showCGU && <Modal title="Politique d'utilisation" onClose={() => setShowCGU(false)} wide><LegalSections sections={CGU_SECTIONS} /></Modal>}
      </div>
    );
  }

  if (!me.verified) {
    const scoreResult = computeDoctorScore(me);
    return (
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
        <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub={me.name} />
        <Card style={{ marginTop: 32, textAlign: "center" }}>
          <FileCheck2 size={28} color={BRASS} style={{ margin: "0 auto 14px" }} />
          <div style={{ color: PAPER, fontWeight: 500, marginBottom: 8 }}>Profil en cours de vérification</div>
          <p style={{ color: TEXT_DIM, fontSize: "0.85rem" }}>Votre inscription a été transmise au back-office. Le badge "médecin vérifié" est toujours confirmé par un administrateur, même en cas de score élevé.</p>
          {me.infoRequested && <div style={{ color: BRASS, fontSize: "0.82rem", marginTop: 10, textAlign: "left", background: "rgba(192,138,69,0.1)", padding: "8px 12px", borderRadius: 4 }}>L'équipe a besoin d'un complément : {me.infoRequestReason}</div>}
          <div style={{ textAlign: "left", marginTop: 16 }}><ScoreBreakdown result={scoreResult} /></div>
          <button onClick={() => supabase.auth.signOut()} style={{ marginTop: 16, background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Déconnexion</button>
        </Card>
      </div>
    );
  }

  const openApproved = missions.filter(m => m.status === "ouverte" && m.approved);
  const relevant = filterSpec === "Toutes" ? openApproved : openApproved.filter(m => m.specialty === filterSpec);
  const { matched: matchedListings, others: otherListings } = splitByMatch(relevant, m => m.specialty === me.specialty);

  const apply = (m) => {
    if (m.applicants.includes(me.id)) return;
    if (hasScheduleConflict(me.id, m.dateDebut, m.dateFin, missions)) {
      if (!window.confirm("Vous avez déjà un engagement confirmé sur une période qui chevauche celle-ci. Candidater quand même ?")) return;
    }
    updateMissions(missions.map(mm => mm.id === m.id ? { ...mm, applicants: [...mm.applicants, me.id] } : mm));
    updateNotifications(pushNotification(notifications, m.etablissementId, `${me.name} a candidaté pour votre annonce en ${m.specialty}.`));
  };

  const raiseDispute = (mission, reason, attachments) => {
    updateMissions(missions.map(m => m.id === mission.id ? { ...m, dispute: { reason, raisedBy: "doctor", status: "ouvert", attachments: attachments || [], history: [{ by: "doctor", text: reason, ts: Date.now() }] } } : m));
    updateNotifications(pushNotification(notifications, mission.etablissementId, `Un litige a été signalé sur l'annonce en ${mission.specialty}.`));
    notifyAdmins("Nouveau litige", `Litige signalé sur une annonce en ${mission.specialty}.`, "new_dispute");
    setDisputeMission(null);
  };

  const myCompleted = missions.filter(m => m.assignedTo === me.id && m.status === "terminée");
  const myOngoing = missions.filter(m => m.assignedTo === me.id && m.status === "pourvue");
  const myAvg = avgRating(me.id, missions);
  const rcpStatus = isRcpExpiringSoon(me.rcpExpiry);
  const startEdit = () => setEditForm({ city: me.city, rate: me.rate, phone: me.phone || "", rcpExpiry: me.rcpExpiry || "", bio: me.bio || "" });

  const saveEdit = () => {
    const rateNum = Number(editForm.rate);
    if (isNaN(rateNum) || rateNum <= 0) return;
    updateDoctors(doctors.map(d => d.id === me.id ? { ...d, city: editForm.city, rate: rateNum, phone: editForm.phone, rcpExpiry: editForm.rcpExpiry, bio: editForm.bio } : d));
    setEditing(false);
  };

  const renderListing = (m) => {
    const etab = etablissements.find(e => e.id === m.etablissementId);
    const dur = durationDays(m.dateDebut, m.dateFin);
    return (
      <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ color: TEXT_DIM, fontSize: "0.75rem", marginBottom: 4, display: "flex", alignItems: "center", gap: 5 }}>{etab?.name || "Établissement"} · {etab?.type || ""} {etab?.verified && <BadgeCheck size={12} color={VITAL} />}</div>
          <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 8 }}>{m.specialty} <Pill tone={m.listingType === "Recrutement" ? "brass" : "dim"}>{m.listingType || "Remplacement"}</Pill></div>
          <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{formatPeriod(m)}{dur ? ` · ${dur} jour(s)` : ""} · {m.listingType === "Recrutement" ? m.contractType : m.motif}</div>
          <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 2 }}>{m.modalites}</div>
          {m.description && <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 4, maxWidth: 420 }}>{m.description}</div>}
          <div style={{ marginTop: 6 }}><ReportButton targetType="Annonce" targetId={m.id} targetLabel={`${m.specialty} — ${etab?.name || ""}`} reporterId={me.id} reports={reports} updateReports={updateReports} /></div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ color: PAPER, fontFamily: "IBM Plex Mono, monospace", fontSize: "0.9rem" }}>{formatDH(m.rate)}</span>
          {m.applicants.includes(me.id) ? (
            <>
              <span style={{ color: VITAL, fontSize: "0.8rem", display: "flex", alignItems: "center", gap: 4 }}><CheckCircle2 size={14} /> Envoyée{etab?.phone ? ` · ${etab.phone}` : ""}{etab?.email ? ` · ${etab.email}` : ""}</span>
              <button onClick={() => setChatWith(m)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "8px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><MessageCircle size={13} /> Discuter</button>
            </>
          ) : (
            <button onClick={() => apply(m)} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "8px 16px", fontSize: "0.8rem", fontWeight: 600, borderRadius: 4, cursor: "pointer" }}>Candidater</button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "56px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <PageHeader icon={<Stethoscope size={20} color={VITAL} />} title="Espace Médecin" sub={`${me.name} · ${me.specialty}`} />
        {!editing && (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setShowInbox(true)} aria-label="Messagerie" className="icon-btn" style={{ background: "transparent", border: `1px solid ${LINE}`, borderRadius: 4, padding: "8px 12px", cursor: "pointer", color: PAPER }}><Inbox size={15} /></button>
            <NotificationBell userId={me.id} notifications={notifications} updateNotifications={updateNotifications} />
            <button onClick={() => setShowSettings(true)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Paramètres</button>
            <button onClick={startEdit} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Modifier mon profil</button>
            <button onClick={() => supabase.auth.signOut()} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><LogOut size={13} /> Déconnexion</button>
          </div>
        )}
      </div>

      {rcpStatus && (
        <div style={{ marginTop: 16 }}>
          <ErrorBanner text={rcpStatus === "expired" ? "Votre assurance RCP est expirée — mettez à jour la date dans votre profil." : "Votre assurance RCP expire bientôt — pensez à la renouveler."} />
        </div>
      )}

      {editing && (
        <Card style={{ marginTop: 20 }}>
          <Field label="Ville"><input value={editForm.city} onChange={e => setEditForm({ ...editForm, city: e.target.value })} style={inputStyle} /></Field>
          <Field label="Tarif habituel (DH)"><input value={editForm.rate} onChange={e => setEditForm({ ...editForm, rate: e.target.value })} style={inputStyle} type="number" min="1" /></Field>
          <Field label="Téléphone"><input value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} style={inputStyle} /></Field>
          <Field label="Date d'expiration de l'assurance RCP"><input type="date" value={editForm.rcpExpiry} onChange={e => setEditForm({ ...editForm, rcpExpiry: e.target.value })} style={inputStyle} /></Field>
          <Field label="Description"><textarea value={editForm.bio} onChange={e => setEditForm({ ...editForm, bio: e.target.value })} rows={3} style={{ ...inputStyle, resize: "vertical" }} /></Field>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={saveEdit} style={{ background: VITAL, color: INK, border: "none", padding: "10px 18px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>Enregistrer</button>
            <button onClick={() => setEditing(false)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "10px 18px", borderRadius: 4, fontSize: "0.85rem", cursor: "pointer" }}>Annuler</button>
          </div>
        </Card>
      )}

      <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16, marginTop: 36 }}>
        <StatCard icon={<Wallet size={16} color={VITAL} />} label="Annonces terminées" value={myCompleted.length} />
        <StatCard icon={<Clock size={16} color={BRASS} />} label="Annonces en cours" value={myOngoing.length} />
        <StatCard icon={<TrendingUp size={16} color={TEXT_DIM} />} label="Tarif habituel" value={formatDH(me.rate)} />
        <StatCard icon={<Star size={16} color={BRASS} />} label="Note moyenne" value={myAvg ? myAvg.toFixed(1) + " ★" : "—"} />
      </div>

      {doctorReviews(me.id, missions, etablissements).filter(r => r.comment).length > 0 && (
        <>
          <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginTop: 40, marginBottom: 14 }}>Avis reçus</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {doctorReviews(me.id, missions, etablissements).filter(r => r.comment).map(r => (
              <Card key={r.id} style={{ padding: 14 }}>
                <StarRating value={r.rating} size={13} />
                <div style={{ color: PAPER, fontSize: "0.85rem", marginTop: 6 }}>{r.comment}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.75rem", marginTop: 4 }}>{r.etablissementName} · {r.specialty}</div>
              </Card>
            ))}
          </div>
        </>
      )}

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Annonces disponibles</h2>
      <div style={{ marginBottom: 18, maxWidth: 280 }}>
        <select value={filterSpec} onChange={e => setFilterSpec(e.target.value)} style={inputStyle}>
          <option>Toutes</option>
          {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {matchedListings.length > 0 && (
        <>
          <div style={{ color: TEXT_DIM, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Pour vous ({me.specialty})</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            {matchedListings.map(renderListing)}
          </div>
        </>
      )}
      <div style={{ color: TEXT_DIM, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>{matchedListings.length > 0 ? "Autres annonces" : "Annonces"}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {otherListings.length === 0 && matchedListings.length === 0 && <EmptyState text="Aucune annonce ouverte sur ce filtre pour le moment." />}
        {otherListings.map(renderListing)}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Mes annonces en cours</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {myOngoing.length === 0 && <EmptyState text="Aucune annonce en cours pour l'instant." />}
        {myOngoing.map(m => {
          const etab = etablissements.find(e => e.id === m.etablissementId);
          return (
            <div key={m.id} style={{ padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: TEXT_DIM, fontSize: "0.75rem", marginBottom: 4 }}>{etab?.name}{etab?.phone ? ` · ${etab.phone}` : ""}{m.dispute && <Pill tone="danger">litige {m.dispute.status}</Pill>}</div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem" }}>{m.specialty}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{formatPeriod(m)} · {m.listingType === "Recrutement" ? m.contractType : m.motif}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontFamily: "IBM Plex Mono, monospace", color: PAPER, fontSize: "0.9rem" }}>{formatDH(m.rate)}</span>
                <button onClick={() => setChatWith(m)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "8px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><MessageCircle size={13} /> Discuter</button>
                {!m.dispute && <button onClick={() => setDisputeMission(m)} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "8px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}><Flag size={13} /> Litige</button>}
              </div>
            </div>
          );
        })}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Historique des annonces terminées</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {myCompleted.length === 0 && <EmptyState text="Aucune annonce terminée pour l'instant." />}
        {myCompleted.map(m => {
          const etab = etablissements.find(e => e.id === m.etablissementId);
          return (
            <div key={m.id} style={{ padding: "16px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, opacity: 0.75 }}>
              <div>
                <div style={{ color: TEXT_DIM, fontSize: "0.75rem", marginBottom: 4 }}>{etab?.name}</div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.95rem" }}>{m.specialty}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 3 }}>{formatPeriod(m)}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {m.rating && <StarRating value={m.rating} size={13} />}
                <span style={{ fontFamily: "IBM Plex Mono, monospace", color: TEXT_DIM, fontSize: "0.9rem" }}>{formatDH(m.rate)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {showInbox && <MessagesInbox userId={me.id} role="doctor" missions={missions} doctors={doctors} etablissements={etablissements} messages={messages} updateMessages={updateMessages} onClose={() => setShowInbox(false)} />}

      {showSettings && (
        <Modal title="Paramètres" onClose={() => setShowSettings(false)} wide>
          <PasswordSettings userEmail={session.user.email} />
          <NotificationPreferences userId={me.id} types={NOTIFICATION_TYPES_DOCTOR} prefs={notificationPrefs} updatePrefs={updateNotificationPrefs} notificationLog={notificationLog} />
        </Modal>
      )}

      {chatWith && (
        <ChatModal mission={chatWith} doctorId={me.id} myRole="doctor" title={`Discussion — ${chatWith.specialty}`} messages={messages} updateMessages={updateMessages} onClose={() => setChatWith(null)} reports={reports} updateReports={updateReports} reporterId={me.id} />
      )}
      {disputeMission && <DisputeModal onSubmit={(reason, attachments) => raiseDispute(disputeMission, reason, attachments)} onClose={() => setDisputeMission(null)} />}
    </div>
  );
}

// ---------------- ADMIN ----------------
function AdminSpace({ session, verifications, updateVerifications, doctors, updateDoctors, etablissements, updateEtablissements, missions, updateMissions, adRequests, updateAdRequests, activeAds, updateActiveAds, supportMessages, updateSupportMessages, reports, updateReports, onSignOut }) {
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [infoTarget, setInfoTarget] = useState(null);
  const [infoReason, setInfoReason] = useState("");
  const [rejectMissionTarget, setRejectMissionTarget] = useState(null);
  const [rejectMissionReason, setRejectMissionReason] = useState("");
  const [newAd, setNewAd] = useState({ title: "", text: "", linkUrl: "", placement: "Bannière page d'accueil", expiry: "" });
  const adminId = session?.user?.id;

  const approve = (v) => {
    const now = new Date().toISOString();
    if (v.type === "Établissement") updateEtablissements(etablissements.map(e => e.id === v.etablissementId ? { ...e, verified: true, verifiedAt: now, verifiedByAdminId: adminId, infoRequested: false } : e));
    else updateDoctors(doctors.map(d => d.id === v.doctorId ? { ...d, verified: true, verifiedAt: now, verifiedByAdminId: adminId, infoRequested: false } : d));
    updateVerifications(verifications.filter(x => x.id !== v.id));
    logAudit(adminId, v.type, v.type === "Établissement" ? v.etablissementId : v.doctorId, "approve", "");
  };

  const confirmReject = () => {
    const v = rejectTarget;
    if (v.type === "Établissement") updateEtablissements(etablissements.map(e => e.id === v.etablissementId ? { ...e, rejected: true, rejectionReason: rejectReason || "Non précisée" } : e));
    else updateDoctors(doctors.map(d => d.id === v.doctorId ? { ...d, rejected: true, rejectionReason: rejectReason || "Non précisée" } : d));
    updateVerifications(verifications.filter(x => x.id !== v.id));
    logAudit(adminId, v.type, v.type === "Établissement" ? v.etablissementId : v.doctorId, "reject", rejectReason);
    setRejectTarget(null);
    setRejectReason("");
  };

  const confirmRequestInfo = () => {
    const v = infoTarget;
    if (v.type === "Établissement") updateEtablissements(etablissements.map(e => e.id === v.etablissementId ? { ...e, infoRequested: true, infoRequestReason: infoReason || "Merci de compléter votre dossier." } : e));
    else updateDoctors(doctors.map(d => d.id === v.doctorId ? { ...d, infoRequested: true, infoRequestReason: infoReason || "Merci de compléter votre dossier." } : d));
    logAudit(adminId, v.type, v.type === "Établissement" ? v.etablissementId : v.doctorId, "request_info", infoReason);
    setInfoTarget(null);
    setInfoReason("");
  };

  const revoke = (doctorId) => {
    if (!window.confirm("Révoquer la vérification de ce médecin ? Il ne sera plus visible par les établissements tant qu'il n'est pas revérifié.")) return;
    updateDoctors(doctors.map(d => d.id === doctorId ? { ...d, verified: false } : d));
    logAudit(adminId, "Médecin", doctorId, "revoke", "");
  };

  const approveMission = (missionId) => {
    updateMissions(missions.map(m => m.id === missionId ? { ...m, approved: true } : m));
    logAudit(adminId, "Annonce", missionId, "approve_listing", "");
  };
  const confirmRejectMission = () => {
    updateMissions(missions.map(m => m.id === rejectMissionTarget.id ? { ...m, rejected: true, rejectionReason: rejectMissionReason || "Non précisée" } : m));
    logAudit(adminId, "Annonce", rejectMissionTarget.id, "reject_listing", rejectMissionReason);
    setRejectMissionTarget(null);
    setRejectMissionReason("");
  };

  const resolveDispute = (missionId) => {
    updateMissions(missions.map(m => m.id === missionId ? { ...m, dispute: { ...m.dispute, status: "résolu" } } : m));
    logAudit(adminId, "Litige", missionId, "resolve_dispute", "");
  };

  const markAdRequestContacted = (id) => updateAdRequests(adRequests.map(r => r.id === id ? { ...r, status: "contacté" } : r));
  const dismissAdRequest = (id) => updateAdRequests(adRequests.filter(r => r.id !== id));
  const addActiveAd = () => {
    if (!newAd.title.trim() || !newAd.expiry) return;
    updateActiveAds([...activeAds, { id: "ad" + Date.now(), ...newAd, title: newAd.title.trim() }]);
    setNewAd({ title: "", text: "", linkUrl: "", placement: "Bannière page d'accueil", expiry: "" });
  };
  const removeActiveAd = (id) => {
    if (!window.confirm("Retirer cette publicité du site ?")) return;
    updateActiveAds(activeAds.filter(a => a.id !== id));
  };
  const markSupportResolved = (id) => updateSupportMessages(supportMessages.map(s => s.id === id ? { ...s, status: "traité" } : s));

  // --- Nouveau : recherche globale, gestion médecins/établissements/annonces, signalements, sécurité ---
  const [globalSearch, setGlobalSearch] = useState("");
  const [docSearch, setDocSearch] = useState("");
  const [docSpecFilter, setDocSpecFilter] = useState("Toutes");
  const [etabSearch, setEtabSearch] = useState("");
  const [listingSearch, setListingSearch] = useState("");
  const [editingDoctorId, setEditingDoctorId] = useState(null);
  const [editDoctorForm, setEditDoctorForm] = useState(null);
  const [editingEtabId, setEditingEtabId] = useState(null);
  const [editEtabAdminForm, setEditEtabAdminForm] = useState(null);
  const [editingMissionId, setEditingMissionId] = useState(null);
  const [editMissionForm, setEditMissionForm] = useState(null);
  const [showSecurity, setShowSecurity] = useState(false);
  const [failedLogins, setFailedLogins] = useState([]);
  const [blockedIps, setBlockedIps] = useState([]);
  const [newBlockIp, setNewBlockIp] = useState("");
  const [rejectReportTarget, setRejectReportTarget] = useState(null);

  useEffect(() => {
    if (!showSecurity) return;
    supabase.from('failed_login_attempts').select('*').order('attempted_at', { ascending: false }).limit(100).then(({ data }) => setFailedLogins(data || []));
    supabase.from('blocked_ips').select('*').order('blocked_at', { ascending: false }).then(({ data }) => setBlockedIps(data || []));
  }, [showSecurity]);

  const suspendDoctor = (d) => {
    if (!window.confirm(`Suspendre ${d.name} ? Son profil ne sera plus visible aux établissements.`)) return;
    updateDoctors(doctors.map(x => x.id === d.id ? { ...x, verified: false, suspended: true } : x));
    logAudit(adminId, "Médecin", d.id, "suspend", "");
  };
  const deleteDoctor = (d) => {
    if (!window.confirm(`Supprimer définitivement le profil de ${d.name} ? Cette action est irréversible.`)) return;
    updateDoctors(doctors.filter(x => x.id !== d.id));
    logAudit(adminId, "Médecin", d.id, "delete", "");
  };
  const startEditDoctor = (d) => { setEditingDoctorId(d.id); setEditDoctorForm({ name: d.name, city: d.city, rate: d.rate, phone: d.phone }); };
  const saveEditDoctor = () => {
    updateDoctors(doctors.map(d => d.id === editingDoctorId ? { ...d, ...editDoctorForm, rate: Number(editDoctorForm.rate) || d.rate } : d));
    logAudit(adminId, "Médecin", editingDoctorId, "edit", "");
    setEditingDoctorId(null);
  };

  const suspendEtab = (e) => {
    if (!window.confirm(`Suspendre ${e.name} ? Ses annonces ne seront plus visibles.`)) return;
    updateEtablissements(etablissements.map(x => x.id === e.id ? { ...x, verified: false, suspended: true } : x));
    logAudit(adminId, "Établissement", e.id, "suspend", "");
  };
  const deleteEtab = (e) => {
    if (!window.confirm(`Supprimer définitivement ${e.name} ? Cette action est irréversible.`)) return;
    updateEtablissements(etablissements.filter(x => x.id !== e.id));
    logAudit(adminId, "Établissement", e.id, "delete", "");
  };
  const startEditEtabAdmin = (e) => { setEditingEtabId(e.id); setEditEtabAdminForm({ name: e.name, city: e.city, phone: e.phone }); };
  const saveEditEtabAdmin = () => {
    updateEtablissements(etablissements.map(e => e.id === editingEtabId ? { ...e, ...editEtabAdminForm } : e));
    logAudit(adminId, "Établissement", editingEtabId, "edit", "");
    setEditingEtabId(null);
  };

  const hideListing = (m) => { updateMissions(missions.map(x => x.id === m.id ? { ...x, hidden: true } : x)); logAudit(adminId, "Annonce", m.id, "hide_listing", ""); };
  const republishListing = (m) => { updateMissions(missions.map(x => x.id === m.id ? { ...x, hidden: false } : x)); logAudit(adminId, "Annonce", m.id, "republish_listing", ""); };
  const deleteListingAdmin = (m) => {
    if (!window.confirm("Supprimer définitivement cette annonce ?")) return;
    updateMissions(missions.filter(x => x.id !== m.id));
    logAudit(adminId, "Annonce", m.id, "delete_listing", "");
  };
  const startEditMission = (m) => { setEditingMissionId(m.id); setEditMissionForm({ rate: m.rate, modalites: m.modalites, description: m.description || "" }); };
  const saveEditMission = () => {
    updateMissions(missions.map(m => m.id === editingMissionId ? { ...m, ...editMissionForm, rate: Number(editMissionForm.rate) || m.rate } : m));
    logAudit(adminId, "Annonce", editingMissionId, "edit_listing", "");
    setEditingMissionId(null);
  };

  const processReport = (r, status) => {
    updateReports(reports.map(x => x.id === r.id ? { ...x, status } : x));
    logAudit(adminId, "Signalement", r.id, status === "traité" ? "close_report" : "process_report", "");
  };

  const callUserSecurity = async (userId, action) => {
    try {
      const res = await fetch('/api/admin-user-security', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, action }) });
      const data = await res.json();
      alert(data.note || data.error || "Action effectuée.");
      logAudit(adminId, "Sécurité", userId, action, "");
    } catch (e) {
      alert("Erreur réseau.");
    }
  };

  const blockIp = async () => {
    if (!newBlockIp.trim()) return;
    await fetch('/api/admin-block-ip', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ip: newBlockIp.trim(), action: 'block', adminId }) });
    setBlockedIps([{ ip: newBlockIp.trim(), reason: '', blocked_at: new Date().toISOString() }, ...blockedIps]);
    setNewBlockIp("");
  };
  const unblockIp = async (ip) => {
    await fetch('/api/admin-block-ip', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ip, action: 'unblock' }) });
    setBlockedIps(blockedIps.filter(b => b.ip !== ip));
  };

  const openMissions = missions.filter(m => m.status === "ouverte" && m.approved).length;
  const pendingMissions = missions.filter(m => !m.approved && !m.rejected);
  const disputedMissions = missions.filter(m => m.dispute);
  const openDisputes = disputedMissions.filter(m => m.dispute.status === "ouvert").length;
  const newAdRequests = adRequests.filter(r => r.status === "nouveau");
  const openSupport = supportMessages.filter(s => s.status !== "traité");

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", padding: "56px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
        <PageHeader icon={<ShieldCheck size={20} color={VITAL} />} title="Back-office Administrateur" sub="Vue d'ensemble de la plateforme" />
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => setShowSecurity(!showSecurity)} className="btn-hover" style={{ background: "transparent", color: showSecurity ? VITAL : TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Sécurité</button>
          <button onClick={onSignOut} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><LogOut size={13} /> Déconnexion</button>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <input value={globalSearch} onChange={e => setGlobalSearch(e.target.value)} placeholder="Recherche globale : médecin, établissement, annonce, litige, signalement..." style={inputStyle} aria-label="Recherche globale" />
        {globalSearch.trim() && (
          <Card style={{ marginTop: 10 }}>
            {(() => {
              const q = globalSearch.trim().toLowerCase();
              const dMatch = doctors.filter(d => d.name.toLowerCase().includes(q));
              const eMatch = etablissements.filter(e => e.name.toLowerCase().includes(q));
              const mMatch = missions.filter(m => m.specialty.toLowerCase().includes(q) || (m.description || "").toLowerCase().includes(q));
              const repMatch = reports.filter(r => (r.targetLabel || "").toLowerCase().includes(q));
              const total = dMatch.length + eMatch.length + mMatch.length + repMatch.length;
              if (total === 0) return <EmptyState text="Aucun résultat." />;
              return (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.82rem" }}>
                  {dMatch.map(d => <div key={d.id} style={{ color: PAPER }}>Médecin — {d.name}</div>)}
                  {eMatch.map(e => <div key={e.id} style={{ color: PAPER }}>Établissement — {e.name}</div>)}
                  {mMatch.map(m => <div key={m.id} style={{ color: PAPER }}>Annonce — {m.specialty}</div>)}
                  {repMatch.map(r => <div key={r.id} style={{ color: PAPER }}>Signalement — {r.targetLabel}</div>)}
                </div>
              );
            })()}
          </Card>
        )}
      </div>

      {showSecurity ? (
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginBottom: 18 }}>Sécurité</h2>
          <Card style={{ marginBottom: 20 }}>
            <h3 style={{ color: PAPER, fontSize: "0.95rem", marginBottom: 12 }}>Bloquer une adresse IP</h3>
            <p style={{ color: TEXT_DIM, fontSize: "0.76rem", marginBottom: 10 }}>Bloque l'accès aux fonctions de vérification/notification pour cette IP. Ne bloque pas l'accès au site lui-même (demande un pare-feu côté hébergeur).</p>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={newBlockIp} onChange={e => setNewBlockIp(e.target.value)} placeholder="Ex. 41.x.x.x" style={inputStyle} />
              <button onClick={blockIp} style={{ background: DANGER, color: INK, border: "none", padding: "10px 16px", borderRadius: 4, fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }}>Bloquer</button>
            </div>
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              {blockedIps.length === 0 && <div style={{ color: TEXT_DIM, fontSize: "0.78rem" }}>Aucune IP bloquée.</div>}
              {blockedIps.map(b => (
                <div key={b.ip} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: PAPER }}>
                  <span>{b.ip}</span>
                  <button onClick={() => unblockIp(b.ip)} style={{ background: "none", border: "none", color: VITAL, textDecoration: "underline", cursor: "pointer", fontSize: "0.76rem" }}>Débloquer</button>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h3 style={{ color: PAPER, fontSize: "0.95rem", marginBottom: 12 }}>Tentatives de connexion échouées (100 dernières)</h3>
            <div style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
              {failedLogins.length === 0 && <div style={{ color: TEXT_DIM, fontSize: "0.78rem" }}>Aucune tentative échouée récente.</div>}
              {failedLogins.map(f => (
                <div key={f.id} style={{ fontSize: "0.76rem", color: TEXT_DIM, display: "flex", justifyContent: "space-between" }}>
                  <span>{f.email || "?"} · {f.ip || "IP inconnue"}</span>
                  <span>{new Date(f.attempted_at).toLocaleString("fr-FR")}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : (
      <>
      <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginTop: 36 }}>
        <StatCard icon={<Stethoscope size={16} color={VITAL} />} label="Médecins (total / vérifiés)" value={`${doctors.length} / ${doctors.filter(d => d.verified).length}`} />
        <StatCard icon={<Building2 size={16} color={VITAL} />} label="Établissements (total / vérifiés)" value={`${etablissements.length} / ${etablissements.filter(e => e.verified).length}`} />
        <StatCard icon={<Users size={16} color={VITAL} />} label="Annonces ouvertes" value={openMissions} />
        <StatCard icon={<FileCheck2 size={16} color={BRASS} />} label="Vérifications de comptes" value={verifications.length} />
      </div>
      <div className="grid-4" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 18, marginTop: 18 }}>
        <StatCard icon={<TrendingUp size={16} color={VITAL} />} label="Annonces publicitaires actives" value={activeAds.length} />
        <StatCard icon={<AlertCircle size={16} color={openDisputes > 0 ? DANGER : TEXT_DIM} />} label="Litiges actifs" value={openDisputes} />
        <StatCard icon={<Flag size={16} color={reports.filter(r => r.status === "nouveau").length > 0 ? DANGER : TEXT_DIM} />} label="Signalements en attente" value={reports.filter(r => r.status === "nouveau").length} />
        <StatCard icon={<MessageCircle size={16} color={VITAL} />} label="Conversations" value={new Set(messages.map(m => `${m.missionId}-${m.doctorId}`)).size} />
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.2rem", marginTop: 40, marginBottom: 14 }}>Évolution des inscriptions et des annonces</h2>
      <p style={{ color: TEXT_DIM, fontSize: "0.75rem", marginBottom: 14 }}>Basé sur les comptes et annonces créés depuis cette mise à jour — l'historique antérieur n'a pas de date enregistrée.</p>
      <Card>
        <div style={{ width: "100%", height: 220 }}>
          <ResponsiveContainer>
            <LineChart data={growthSeries([...doctors, ...etablissements])}>
              <CartesianGrid stroke={LINE} />
              <XAxis dataKey="day" stroke={TEXT_DIM} fontSize={11} />
              <YAxis stroke={TEXT_DIM} fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ background: INK, border: `1px solid ${LINE}` }} />
              <Line type="monotone" dataKey="total" stroke={VITAL} strokeWidth={2} dot={false} name="Comptes cumulés" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Annonces en attente de vérification {pendingMissions.length > 0 && <Pill tone="brass">{pendingMissions.length}</Pill>}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {pendingMissions.length === 0 && <EmptyState text="Aucune annonce en attente." />}
        {pendingMissions.map(m => {
          const etab = etablissements.find(e => e.id === m.etablissementId);
          return (
            <div key={m.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{etab?.name || "?"} — {m.specialty} <Pill tone={m.listingType === "Recrutement" ? "brass" : "dim"}>{m.listingType}</Pill></div>
                <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>{formatPeriod(m)} · {formatDH(m.rate)}</div>
                {m.description && <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 4 }}>{m.description}</div>}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => approveMission(m.id)} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><CheckCircle2 size={14} /> Valider</button>
                <button onClick={() => setRejectMissionTarget(m)} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><XCircle size={14} /> Rejeter</button>
              </div>
            </div>
          );
        })}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Vérifications de comptes en attente</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {verifications.length === 0 && <EmptyState text="Tout est traité — aucune vérification en attente." />}
        {verifications.map(v => {
          const record = v.type === "Établissement" ? etablissements.find(e => e.id === v.etablissementId) : doctors.find(d => d.id === v.doctorId);
          const scoreResult = record ? (v.type === "Établissement" ? computeEstablishmentScore(record) : computeDoctorScore(record)) : null;
          return (
            <div key={v.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5 }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.92rem" }}>{v.name}</div>
                  <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>{v.type} · {v.specialty} · soumis le {v.submitted}</div>
                  {record?.infoRequested && <div style={{ color: BRASS, fontSize: "0.78rem", marginTop: 4 }}>Infos demandées : {record.infoRequestReason}</div>}
                  {v.docPath ? (
                    <DocLink path={v.docPath} label={v.type === "Établissement" ? "Voir le document →" : "Voir la carte/attestation →"} />
                  ) : (
                    <div style={{ color: DANGER, fontSize: "0.78rem", marginTop: 4 }}>Aucun document fourni</div>
                  )}
                  {record?.ocrResult?.extractedText && (
                    <details style={{ marginTop: 6 }}>
                      <summary style={{ color: TEXT_DIM, fontSize: "0.75rem", cursor: "pointer" }}>Texte OCR extrait</summary>
                      <div style={{ color: TEXT_DIM, fontSize: "0.72rem", marginTop: 4, whiteSpace: "pre-wrap", maxHeight: 100, overflowY: "auto" }}>{record.ocrResult.extractedText}</div>
                    </details>
                  )}
                  {record?.placesMatch?.matchedPlace && (
                    <div style={{ color: TEXT_DIM, fontSize: "0.72rem", marginTop: 4 }}>Google Maps : {record.placesMatch.matchedPlace.name} — {record.placesMatch.matchedPlace.address}</div>
                  )}
                </div>
                {scoreResult && <div style={{ minWidth: 220 }}><ScoreBreakdown result={scoreResult} /></div>}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                <button onClick={() => approve(v)} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><CheckCircle2 size={14} /> Approuver</button>
                <button onClick={() => setInfoTarget(v)} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Demander plus d'infos</button>
                <button onClick={() => setRejectTarget(v)} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 14px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><XCircle size={14} /> Rejeter</button>
              </div>
            </div>
          );
        })}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 14 }}>Gestion des médecins</h2>
      <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 16 }}>
        <input value={docSearch} onChange={e => setDocSearch(e.target.value)} placeholder="Rechercher un médecin par nom ou ville..." style={inputStyle} />
        <select value={docSpecFilter} onChange={e => setDocSpecFilter(e.target.value)} style={inputStyle}>
          <option>Toutes</option>
          {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {doctors.filter(d => (docSpecFilter === "Toutes" || d.specialty === docSpecFilter) && (!docSearch.trim() || d.name.toLowerCase().includes(docSearch.toLowerCase()) || (d.city || "").toLowerCase().includes(docSearch.toLowerCase()))).length === 0 && <EmptyState text="Aucun médecin ne correspond." />}
        {doctors.filter(d => (docSpecFilter === "Toutes" || d.specialty === docSpecFilter) && (!docSearch.trim() || d.name.toLowerCase().includes(docSearch.toLowerCase()) || (d.city || "").toLowerCase().includes(docSearch.toLowerCase()))).map(d => {
          const rcpStatus = isRcpExpiringSoon(d.rcpExpiry);
          if (editingDoctorId === d.id) {
            return (
              <Card key={d.id}>
                <Field label="Nom"><input value={editDoctorForm.name} onChange={e => setEditDoctorForm({ ...editDoctorForm, name: e.target.value })} style={inputStyle} /></Field>
                <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <Field label="Ville"><input value={editDoctorForm.city} onChange={e => setEditDoctorForm({ ...editDoctorForm, city: e.target.value })} style={inputStyle} /></Field>
                  <Field label="Tarif"><input value={editDoctorForm.rate} onChange={e => setEditDoctorForm({ ...editDoctorForm, rate: e.target.value })} style={inputStyle} type="number" /></Field>
                </div>
                <Field label="Téléphone"><input value={editDoctorForm.phone} onChange={e => setEditDoctorForm({ ...editDoctorForm, phone: e.target.value })} style={inputStyle} /></Field>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={saveEditDoctor} style={{ background: VITAL, color: INK, border: "none", padding: "8px 16px", borderRadius: 4, fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }}>Enregistrer</button>
                  <button onClick={() => setEditingDoctorId(null)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Annuler</button>
                </div>
              </Card>
            );
          }
          return (
            <div key={d.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8 }}>
                  {d.name} {d.verified && <BadgeCheck size={13} color={VITAL} />} {d.suspended && <Pill tone="danger">suspendu</Pill>}
                  {rcpStatus && <Pill tone={rcpStatus === "expired" ? "danger" : "brass"}>{rcpStatus === "expired" ? "RCP expirée" : "RCP bientôt expirée"}</Pill>}
                </div>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 2 }}>{d.specialty} · {d.city} · {d.phone}</div>
                {d.docPath && <DocLink path={d.docPath} label="Voir le document →" />}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button onClick={() => startEditDoctor(d)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Modifier</button>
                {d.verified && !d.suspended && <button onClick={() => suspendDoctor(d)} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Suspendre</button>}
                <button onClick={() => callUserSecurity(d.id, 'reset_password')} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Réinit. mdp</button>
                <button onClick={() => deleteDoctor(d)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Supprimer</button>
              </div>
            </div>
          );
        })}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 14 }}>Gestion des établissements</h2>
      <input value={etabSearch} onChange={e => setEtabSearch(e.target.value)} placeholder="Rechercher un établissement par nom ou ville..." style={{ ...inputStyle, marginBottom: 16 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {etablissements.filter(e => !etabSearch.trim() || e.name.toLowerCase().includes(etabSearch.toLowerCase()) || (e.city || "").toLowerCase().includes(etabSearch.toLowerCase())).length === 0 && <EmptyState text="Aucun établissement ne correspond." />}
        {etablissements.filter(e => !etabSearch.trim() || e.name.toLowerCase().includes(etabSearch.toLowerCase()) || (e.city || "").toLowerCase().includes(etabSearch.toLowerCase())).map(e => {
          if (editingEtabId === e.id) {
            return (
              <Card key={e.id}>
                <Field label="Nom"><input value={editEtabAdminForm.name} onChange={ev => setEditEtabAdminForm({ ...editEtabAdminForm, name: ev.target.value })} style={inputStyle} /></Field>
                <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <Field label="Ville"><input value={editEtabAdminForm.city} onChange={ev => setEditEtabAdminForm({ ...editEtabAdminForm, city: ev.target.value })} style={inputStyle} /></Field>
                  <Field label="Téléphone"><input value={editEtabAdminForm.phone} onChange={ev => setEditEtabAdminForm({ ...editEtabAdminForm, phone: ev.target.value })} style={inputStyle} /></Field>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={saveEditEtabAdmin} style={{ background: VITAL, color: INK, border: "none", padding: "8px 16px", borderRadius: 4, fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }}>Enregistrer</button>
                  <button onClick={() => setEditingEtabId(null)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Annuler</button>
                </div>
              </Card>
            );
          }
          return (
            <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 8 }}>{e.name} {e.verified && <BadgeCheck size={13} color={VITAL} />} {e.suspended && <Pill tone="danger">suspendu</Pill>}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 2 }}>{e.type} · {e.city} · {e.phone}</div>
                {e.docPath && <DocLink path={e.docPath} label="Voir le document →" />}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button onClick={() => startEditEtabAdmin(e)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Modifier</button>
                {e.verified && !e.suspended && <button onClick={() => suspendEtab(e)} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Suspendre</button>}
                <button onClick={() => callUserSecurity(e.id, 'reset_password')} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Réinit. mdp</button>
                <button onClick={() => deleteEtab(e)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Supprimer</button>
              </div>
            </div>
          );
        })}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 14 }}>Gestion des annonces</h2>
      <input value={listingSearch} onChange={e => setListingSearch(e.target.value)} placeholder="Rechercher une annonce par spécialité..." style={{ ...inputStyle, marginBottom: 16 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {missions.filter(m => m.approved && (!listingSearch.trim() || m.specialty.toLowerCase().includes(listingSearch.toLowerCase()))).length === 0 && <EmptyState text="Aucune annonce ne correspond." />}
        {missions.filter(m => m.approved && (!listingSearch.trim() || m.specialty.toLowerCase().includes(listingSearch.toLowerCase()))).map(m => {
          const etab = etablissements.find(x => x.id === m.etablissementId);
          if (editingMissionId === m.id) {
            return (
              <Card key={m.id}>
                <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <Field label="Rémunération"><input value={editMissionForm.rate} onChange={ev => setEditMissionForm({ ...editMissionForm, rate: ev.target.value })} style={inputStyle} type="number" /></Field>
                  <Field label="Modalités"><input value={editMissionForm.modalites} onChange={ev => setEditMissionForm({ ...editMissionForm, modalites: ev.target.value })} style={inputStyle} /></Field>
                </div>
                <Field label="Description"><textarea value={editMissionForm.description} onChange={ev => setEditMissionForm({ ...editMissionForm, description: ev.target.value })} rows={3} style={{ ...inputStyle, resize: "vertical" }} /></Field>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={saveEditMission} style={{ background: VITAL, color: INK, border: "none", padding: "8px 16px", borderRadius: 4, fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }}>Enregistrer</button>
                  <button onClick={() => setEditingMissionId(null)} style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Annuler</button>
                </div>
              </Card>
            );
          }
          return (
            <div key={m.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{m.specialty} · {etab?.name || "?"} {m.hidden && <Pill tone="dim">masquée</Pill>}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 2 }}>{formatPeriod(m)} · {formatDH(m.rate)} · {m.status}</div>
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button onClick={() => startEditMission(m)} className="btn-hover" style={{ background: "transparent", color: PAPER, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Modifier</button>
                {m.hidden ? (
                  <button onClick={() => republishListing(m)} className="btn-hover" style={{ background: "transparent", color: VITAL, border: `1px solid ${VITAL_DIM}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Remettre en ligne</button>
                ) : (
                  <button onClick={() => hideListing(m)} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Masquer</button>
                )}
                <button onClick={() => deleteListingAdmin(m)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Supprimer</button>
              </div>
            </div>
          );
        })}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Signalements {reports.filter(r => r.status === "nouveau").length > 0 && <Pill tone="danger">{reports.filter(r => r.status === "nouveau").length}</Pill>}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {reports.length === 0 && <EmptyState text="Aucun signalement." />}
        {reports.map(r => (
          <div key={r.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{r.targetType} — {r.targetLabel} <Pill tone={r.reason === "Fraude" || r.reason === "Faux profil" ? "danger" : "brass"}>{r.reason}</Pill></div>
              <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>Signalé le {r.submitted}{r.details ? ` — ${r.details}` : ""}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Pill tone={r.status === "traité" ? "dim" : r.status === "en cours" ? "brass" : "danger"}>{r.status}</Pill>
              {r.status !== "traité" && (
                <>
                  <button onClick={() => processReport(r, "en cours")} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Traiter</button>
                  <button onClick={() => processReport(r, "traité")} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", fontWeight: 600, cursor: "pointer" }}>Clôturer</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Litiges</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {disputedMissions.length === 0 && <EmptyState text="Aucun litige signalé." />}
        {disputedMissions.map(m => (
          <div key={m.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{m.specialty} · {formatPeriod(m)}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>Établissement : {etablissements.find(e => e.id === m.etablissementId)?.name || "?"} · Médecin : {doctors.find(d => d.id === m.assignedTo)?.name || "?"}</div>
                <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>Signalé par {m.dispute.raisedBy === "doctor" ? "le médecin" : "l'établissement"} : {m.dispute.reason}</div>
                <PhotoGallery photos={m.dispute.attachments} />
              </div>
              <Pill tone={m.dispute.status === "ouvert" ? "danger" : "dim"}>{m.dispute.status}</Pill>
            </div>
            {m.dispute.status === "ouvert" && (
              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                <button onClick={() => { const info = prompt("Message à envoyer aux deux parties :"); if (info) logAudit(adminId, "Litige", m.id, "request_info_dispute", info); }} className="btn-hover" style={{ background: "transparent", color: BRASS, border: `1px solid ${BRASS}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.76rem", cursor: "pointer" }}>Demander des informations</button>
                <button onClick={() => resolveDispute(m.id)} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>Clôturer</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Demandes de publicité {newAdRequests.length > 0 && <Pill tone="brass">{newAdRequests.length} nouvelle(s)</Pill>}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {adRequests.length === 0 && <EmptyState text="Aucune demande de publicité pour l'instant." />}
        {adRequests.map(r => (
          <div key={r.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{r.companyName} <Pill tone={r.status === "nouveau" ? "brass" : "dim"}>{r.status}</Pill></div>
              <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>{r.contactEmail} · {r.contactPhone} · {r.placement} · {r.duration}</div>
              {r.message && <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3, fontStyle: "italic" }}>« {r.message} »</div>}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {r.status === "nouveau" && <button onClick={() => markAdRequestContacted(r.id)} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>Marquer contacté</button>}
              <button onClick={() => dismissAdRequest(r.id)} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Supprimer</button>
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Annonces publicitaires actives</h2>
      <Card style={{ marginBottom: 14 }}>
        <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginBottom: 14 }}>Une fois qu'un annonceur a payé (en dehors de la plateforme), ajoute son annonce ici pour qu'elle s'affiche sur le site.</div>
        <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Titre"><input value={newAd.title} onChange={e => setNewAd({ ...newAd, title: e.target.value })} placeholder="Ex. Laboratoires XYZ" style={inputStyle} /></Field>
          <Field label="Emplacement">
            <select value={newAd.placement} onChange={e => setNewAd({ ...newAd, placement: e.target.value })} style={inputStyle}>
              {["Bannière page d'accueil", "Encart espace établissement", "Encart espace médecin"].map(p => <option key={p}>{p}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Texte de l'annonce"><input value={newAd.text} onChange={e => setNewAd({ ...newAd, text: e.target.value })} placeholder="Ex. Formations continues certifiantes pour médecins" style={inputStyle} /></Field>
        <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="Lien (optionnel)"><input value={newAd.linkUrl} onChange={e => setNewAd({ ...newAd, linkUrl: e.target.value })} placeholder="https://..." style={inputStyle} /></Field>
          <Field label="Date de fin"><input type="date" value={newAd.expiry} onChange={e => setNewAd({ ...newAd, expiry: e.target.value })} style={inputStyle} /></Field>
        </div>
        <button onClick={addActiveAd} disabled={!newAd.title.trim() || !newAd.expiry} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "10px 18px", borderRadius: 4, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", opacity: (!newAd.title.trim() || !newAd.expiry) ? 0.6 : 1 }}>Mettre en ligne</button>
      </Card>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {activeAds.length === 0 && <EmptyState text="Aucune publicité active." />}
        {activeAds.map(a => (
          <div key={a.id} style={{ padding: "12px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{a.title}</div>
              <div style={{ color: TEXT_DIM, fontSize: "0.78rem", marginTop: 2 }}>{a.placement} · expire le {a.expiry}</div>
            </div>
            <button onClick={() => removeActiveAd(a.id)} className="btn-hover" style={{ background: "transparent", color: DANGER, border: `1px solid ${DANGER}`, padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Retirer</button>
          </div>
        ))}
      </div>

      <h2 style={{ fontFamily: "Fraunces, serif", color: PAPER, fontSize: "1.3rem", marginTop: 48, marginBottom: 18 }}>Messages de support {openSupport.length > 0 && <Pill tone="brass">{openSupport.length} en attente</Pill>}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {supportMessages.length === 0 && <EmptyState text="Aucun message de support." />}
        {supportMessages.map(s => (
          <div key={s.id} style={{ padding: "14px 18px", background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 5, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ color: PAPER, fontWeight: 500, fontSize: "0.9rem" }}>{s.name} <Pill tone="dim">{s.category}</Pill></div>
              <div style={{ color: TEXT_DIM, fontSize: "0.8rem", marginTop: 3 }}>{s.email} · soumis le {s.submitted}</div>
              <div style={{ color: TEXT_DIM, fontSize: "0.82rem", marginTop: 4 }}>{s.message}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Pill tone={s.status === "traité" ? "dim" : "brass"}>{s.status}</Pill>
              {s.status !== "traité" && <button onClick={() => markSupportResolved(s.id)} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "6px 12px", borderRadius: 4, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>Marquer traité</button>}
            </div>
          </div>
        ))}
      </div>

      {rejectTarget && (
        <Modal title="Motif du refus" onClose={() => setRejectTarget(null)}>
          <Field label="Raison communiquée à la personne">
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Ex. CV illisible, merci d'en renvoyer une version plus nette." />
          </Field>
          <button onClick={confirmReject} style={{ background: DANGER, color: INK, border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer" }}>Confirmer le refus</button>
        </Modal>
      )}

      {infoTarget && (
        <Modal title="Demander plus d'informations" onClose={() => setInfoTarget(null)}>
          <Field label="Ce qu'il manque, communiqué à la personne">
            <textarea value={infoReason} onChange={e => setInfoReason(e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Ex. Merci de renvoyer une photo plus lisible de votre carte de l'Ordre." />
          </Field>
          <button onClick={confirmRequestInfo} style={{ background: BRASS, color: INK, border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer" }}>Envoyer la demande</button>
        </Modal>
      )}

      {rejectMissionTarget && (
        <Modal title="Motif du refus de l'annonce" onClose={() => setRejectMissionTarget(null)}>
          <Field label="Raison communiquée à l'établissement">
            <textarea value={rejectMissionReason} onChange={e => setRejectMissionReason(e.target.value)} rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Ex. Rémunération incohérente, merci de préciser." />
          </Field>
          <button onClick={confirmRejectMission} style={{ background: DANGER, color: INK, border: "none", padding: "10px 20px", borderRadius: 4, fontWeight: 600, cursor: "pointer" }}>Confirmer le refus</button>
        </Modal>
      )}
      </>
      )}
    </div>
  );
}

function DocLink({ path, label }) {
  const [loading, setLoading] = useState(false);
  const openDoc = async () => {
    setLoading(true);
    const { data, error } = await supabase.storage.from('documents').createSignedUrl(path, 60);
    setLoading(false);
    if (!error && data) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };
  return (
    <button onClick={openDoc} disabled={loading} style={{ background: "none", border: "none", color: VITAL, fontSize: "0.78rem", marginTop: 4, padding: 0, cursor: "pointer", textDecoration: "underline" }}>
      {loading ? "Ouverture..." : label}
    </button>
  );
}

// ---------------- APP ----------------
function AppInner() {
  const [view, setView] = useState("landing");
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [missions, setMissions] = useState([]);
  const [verifications, setVerifications] = useState([]);
  const [etablissements, setEtablissements] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [adRequests, setAdRequests] = useState([]);
  const [activeAds, setActiveAds] = useState([]);
  const [supportMessages, setSupportMessages] = useState([]);
  const [cabinetListings, setCabinetListings] = useState([]);
  const [equipmentListings, setEquipmentListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [notificationPrefs, setNotificationPrefs] = useState({});
  const [notificationLog, setNotificationLog] = useState([]);

  const checkAdmin = async (uid) => {
    if (!uid) return false;
    const { data } = await supabase.from('admins').select('user_id').eq('user_id', uid).maybeSingle();
    return !!data;
  };

  const loadAll = async () => {
    try {
      setLoadError("");
      const [d, m, v, e, msgs, notifs, ads, actAds, support, saleListings, equipListings, reps, notifPrefs, sessionResult] = await Promise.all([
        loadShared("doctors", []),
        loadShared("missions", []),
        loadShared("verifications", []),
        loadShared("etablissements", []),
        loadShared("messages", []),
        loadShared("notifications", []),
        loadShared("adRequests", []),
        loadShared("activeAds", []),
        loadShared("supportMessages", []),
        loadShared("cabinetListings", []),
        loadShared("equipmentListings", []),
        loadShared("reports", []),
        loadShared("notificationPrefs", {}),
        supabase.auth.getSession(),
      ]);
      const currentSession = sessionResult.data.session;
      const admin = await checkAdmin(currentSession?.user?.id);
      const { data: notifLog } = await supabase.from('notification_log').select('*').order('created_at', { ascending: false }).limit(500);
      setDoctors(d); setMissions(m); setVerifications(v); setEtablissements(e); setMessages(msgs); setNotifications(notifs);
      setAdRequests(ads); setActiveAds(actAds); setSupportMessages(support); setCabinetListings(saleListings); setEquipmentListings(equipListings);
      setReports(reps); setNotificationPrefs(notifPrefs); setNotificationLog(notifLog || []);
      setSession(currentSession);
      setIsAdmin(admin);
    } catch (err) {
      setLoadError("Impossible de charger les données. Vérifie ta connexion internet et réessaie.");
    } finally {
      setReady(true);
    }
  };

  useEffect(() => {
    loadAll();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, s) => {
      setSession(s);
      setIsAdmin(await checkAdmin(s?.user?.id));
    });

    const channel = supabase
      .channel('app_data_live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_data' }, (payload) => {
        const row = payload.new || payload.old;
        if (!row) return;
        if (row.key === 'doctors') setDoctors(row.value || []);
        if (row.key === 'missions') setMissions(row.value || []);
        if (row.key === 'verifications') setVerifications(row.value || []);
        if (row.key === 'etablissements') setEtablissements(row.value || []);
        if (row.key === 'messages') setMessages(row.value || []);
        if (row.key === 'notifications') setNotifications(row.value || []);
        if (row.key === 'adRequests') setAdRequests(row.value || []);
        if (row.key === 'activeAds') setActiveAds(row.value || []);
        if (row.key === 'supportMessages') setSupportMessages(row.value || []);
        if (row.key === 'cabinetListings') setCabinetListings(row.value || []);
        if (row.key === 'equipmentListings') setEquipmentListings(row.value || []);
        if (row.key === 'reports') setReports(row.value || []);
        if (row.key === 'notificationPrefs') setNotificationPrefs(row.value || {});
      })
      .subscribe();

    return () => {
      authListener.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, []);

  const withSaveGuard = (setter, key) => async (next) => {
    setter(next);
    const error = await saveShared(key, next);
    if (error) {
      setSaveError("La sauvegarde a échoué — vérifie ta connexion. Ton dernier changement n'a peut-être pas été enregistré.");
      setTimeout(() => setSaveError(""), 6000);
    }
  };

  const updateDoctors = withSaveGuard(setDoctors, "doctors");
  const updateMissions = withSaveGuard(setMissions, "missions");
  const updateVerifications = withSaveGuard(setVerifications, "verifications");
  const updateEtablissements = withSaveGuard(setEtablissements, "etablissements");
  const updateMessages = withSaveGuard(setMessages, "messages");
  const updateNotifications = withSaveGuard(setNotifications, "notifications");
  const updateAdRequests = withSaveGuard(setAdRequests, "adRequests");
  const updateActiveAds = withSaveGuard(setActiveAds, "activeAds");
  const updateSupportMessages = withSaveGuard(setSupportMessages, "supportMessages");
  const updateCabinetListings = withSaveGuard(setCabinetListings, "cabinetListings");
  const updateEquipmentListings = withSaveGuard(setEquipmentListings, "equipmentListings");
  const updateReports = withSaveGuard(setReports, "reports");
  const updateNotificationPrefs = withSaveGuard(setNotificationPrefs, "notificationPrefs");

  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap";
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  return (
    <div style={{ background: INK, minHeight: "100vh", fontFamily: "IBM Plex Sans, sans-serif" }}>
      <style>{`
        select option { background: ${INK}; }
        ::placeholder { color: ${TEXT_DIM}; opacity: 0.6; }
        @keyframes spin { to { transform: rotate(360deg); } }
        input:focus, select:focus, textarea:focus, button:focus-visible, a:focus-visible { outline: 2px solid ${VITAL} !important; outline-offset: 1px; }
        .btn-hover:hover { filter: brightness(1.12); }
        .link-btn:hover { color: ${PAPER} !important; }
        .file-label:hover { border-color: ${VITAL_DIM} !important; }
        @media (max-width: 760px) {
          .grid-2, .grid-3, .grid-4 { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <SkipLink />
      <Nav view={view} setView={setView} />
      <ErrorBanner text={loadError} onRetry={() => { setReady(false); loadAll(); }} />
      <ErrorBanner text={saveError} />
      <main id="main-content">
        {!ready ? <Loading text="Chargement des données..." /> : (
          <>
            {view === "landing" && <Landing setView={setView} activeAds={activeAds} />}
            {view === "confiance" && <TrustCenterSpace setView={setView} />}
            {view === "publicite" && <AdSpace adRequests={adRequests} updateAdRequests={updateAdRequests} />}
            {view === "contact" && <ContactSpace session={session} supportMessages={supportMessages} updateSupportMessages={updateSupportMessages} />}
            {view === "cession" && <CabinetSaleSpace session={session} doctors={doctors} etablissements={etablissements} cabinetListings={cabinetListings} updateCabinetListings={updateCabinetListings} />}
            {view === "materiel" && <EquipmentMarketSpace session={session} doctors={doctors} etablissements={etablissements} equipmentListings={equipmentListings} updateEquipmentListings={updateEquipmentListings} />}
            {view === "etablissement" && (
              <EstablishmentSpace
                session={session}
                missions={missions} updateMissions={updateMissions}
                doctors={doctors}
                etablissements={etablissements} updateEtablissements={updateEtablissements}
                verifications={verifications} updateVerifications={updateVerifications}
                messages={messages} updateMessages={updateMessages}
                notifications={notifications} updateNotifications={updateNotifications}
                notificationPrefs={notificationPrefs} updateNotificationPrefs={updateNotificationPrefs} notificationLog={notificationLog}
                reports={reports} updateReports={updateReports}
              />
            )}
            {view === "doctor" && (
              <DoctorSpace
                session={session}
                missions={missions} updateMissions={updateMissions}
                doctors={doctors} updateDoctors={updateDoctors}
                etablissements={etablissements}
                verifications={verifications} updateVerifications={updateVerifications}
                messages={messages} updateMessages={updateMessages}
                notifications={notifications} updateNotifications={updateNotifications}
                notificationPrefs={notificationPrefs} updateNotificationPrefs={updateNotificationPrefs} notificationLog={notificationLog}
                reports={reports} updateReports={updateReports}
              />
            )}
            {view === "admin" && (
              !session ? (
                <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px" }}>
                  <PageHeader icon={<ShieldCheck size={20} color={VITAL} />} title="Back-office" sub="Connectez-vous avec un compte administrateur" />
                  <AuthGate />
                </div>
              ) : isAdmin ? (
                <AdminSpace
                  session={session}
                  verifications={verifications} updateVerifications={updateVerifications}
                  doctors={doctors} updateDoctors={updateDoctors}
                  etablissements={etablissements} updateEtablissements={updateEtablissements}
                  missions={missions} updateMissions={updateMissions}
                  adRequests={adRequests} updateAdRequests={updateAdRequests}
                  activeAds={activeAds} updateActiveAds={updateActiveAds}
                  supportMessages={supportMessages} updateSupportMessages={updateSupportMessages}
                  reports={reports} updateReports={updateReports}
                  onSignOut={() => supabase.auth.signOut()}
                />
              ) : (
                <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px", textAlign: "center" }}>
                  <PageHeader icon={<ShieldCheck size={20} color={VITAL} />} title="Back-office" sub="Accès refusé" />
                  <p style={{ color: TEXT_DIM, marginTop: 20, fontSize: "0.85rem" }}>Ce compte n'a pas les droits administrateur.</p>
                  <button onClick={() => supabase.auth.signOut()} style={{ marginTop: 14, background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.78rem", cursor: "pointer" }}>Déconnexion</button>
                </div>
              )
            )}
          </>
        )}
      </main>
      <footer style={{ borderTop: `1px solid ${LINE}`, padding: "28px 24px", color: TEXT_DIM, fontSize: "0.8rem", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
        <span>© 2026 TROUVE TA RELÈVE. — Marketplace de remplacements médicaux</span>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <FooterLegalLink label="Qui sommes-nous" content={<AboutContent />} />
          <FooterLegalLink label="Comment on vérifie" content={<LegalSections sections={VERIFICATION_SECTIONS} />} />
          <button onClick={() => setShowPolicyModal(true)} style={{ background: "none", border: "none", color: TEXT_DIM, fontSize: "0.8rem", cursor: "pointer", padding: 0, textDecoration: "underline" }}>Politique d'utilisation</button>
          <FooterLegalLink label="Mentions légales" content={<LegalSections sections={MENTIONS_SECTIONS} />} />
          <FooterLegalLink label="Confidentialité" content={<LegalSections sections={PRIVACY_SECTIONS} />} />
          <FooterLegalLink label="Cookies" content={<LegalSections sections={COOKIES_SECTIONS} />} />
          <button onClick={() => setView("contact")} style={{ background: "none", border: "none", color: TEXT_DIM, fontSize: "0.8rem", cursor: "pointer", padding: 0, textDecoration: "underline" }}>Contact / Assistance</button>
          <button onClick={() => setView("admin")} style={{ background: "none", border: "none", color: TEXT_DIM, fontSize: "0.8rem", cursor: "pointer", padding: 0, textDecoration: "underline" }}>Accès administrateur</button>
        </div>
      </footer>
      <PolicyBanner onOpenPolicy={() => setShowPolicyModal(true)} />
      <CookieBanner />
      {showPolicyModal && <Modal title="Politique d'utilisation" onClose={() => setShowPolicyModal(false)} wide><LegalSections sections={CGU_SECTIONS} /></Modal>}
    </div>
  );
}

function FooterLegalLink({ label, content }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} style={{ background: "none", border: "none", color: TEXT_DIM, fontSize: "0.8rem", cursor: "pointer", padding: 0, textDecoration: "underline" }}>{label}</button>
      {open && <Modal title={label} onClose={() => setOpen(false)} wide>{content}</Modal>}
    </>
  );
}

function PolicyBanner({ onOpenPolicy }) {
  const [checked, setChecked] = useState(false);
  const [accepted, setAccepted] = useState(true);

  useEffect(() => {
    setAccepted(localStorage.getItem("policy-accepted") === "true");
    setChecked(true);
  }, []);

  const accept = () => {
    try { localStorage.setItem("policy-accepted", "true"); } catch (e) {}
    setAccepted(true);
  };

  if (!checked || accepted) return null;

  return (
    <div style={{ position: "fixed", bottom: 20, left: 20, zIndex: 90, maxWidth: 340, background: INK_SOFT, border: `1px solid ${LINE}`, borderRadius: 8, padding: 18, boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      <div style={{ color: PAPER, fontSize: "0.85rem", marginBottom: 14, lineHeight: 1.5 }}>
        En utilisant ce site, vous acceptez notre{" "}
        <button onClick={onOpenPolicy} style={{ background: "none", border: "none", color: VITAL, textDecoration: "underline", cursor: "pointer", padding: 0, font: "inherit" }}>politique d'utilisation</button>.
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={accept} className="btn-hover" style={{ background: VITAL, color: INK, border: "none", padding: "8px 16px", borderRadius: 4, fontWeight: 600, fontSize: "0.8rem", cursor: "pointer" }}>J'accepte</button>
        <button onClick={onOpenPolicy} className="btn-hover" style={{ background: "transparent", color: TEXT_DIM, border: `1px solid ${LINE}`, padding: "8px 16px", borderRadius: 4, fontSize: "0.8rem", cursor: "pointer" }}>Lire</button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}