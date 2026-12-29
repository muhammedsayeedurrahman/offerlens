import { analyseOffer } from "./engine.js";
import { listReviews, saveReview, deleteReview, findReview } from "./storage.js";

const $ = (id) => document.getElementById(id);
const CHECKS = [
  ["company", "I found the company website independently."],
  ["recruiter", "I confirmed the recruiter's identity through an official channel."],
  ["terms", "I received the role, stipend and duration in writing."],
  ["fees", "I confirmed that no payment or deposit is required."],
  ["contract", "I reviewed bond, penalty, confidentiality and IP clauses."],
  ["documents", "I understand why documents are needed and how they will be handled."]
];

const samples = {
  fee: {
    company: "Northstar Labs", role: "Growth Associate Intern", recruiterEmail: "northstar.hr@gmail.com",
    companyWebsite: "", source: "WhatsApp", offerType: "Internship",
    text: "Congratulations! You have been selected for the Growth Associate Internship at Northstar Labs. This is a remote opportunity. To confirm your position, please pay a refundable onboarding and training fee of ₹1,499 by 8 PM today. Your stipend and detailed responsibilities will be shared after registration. You will receive a guaranteed certificate and placement assistance. Reply YES immediately to reserve your slot."
  },
  clear: {
    company: "Cedar Analytics", role: "Data Analyst Intern", recruiterEmail: "talent@cedaranalytics.example",
    companyWebsite: "https://cedaranalytics.example", source: "Email", offerType: "Internship",
    text: "Hello, we would like to invite you to interview for the Data Analyst Intern role at Cedar Analytics. The internship runs for 12 weeks. The stipend is ₹12,000 per month, paid monthly. You will work with the analytics team on dashboard QA and SQL reporting. Your mentor will be the Analytics Lead. The role is five days per week, remote, with a weekly team check-in. There is no application or onboarding fee. Please reply with your availability for a 30-minute interview. A formal agreement will be provided before the start date."
  },
  vague: {
    company: "BrightPath Digital", role: "AI & Marketing Intern", recruiterEmail: "",
    companyWebsite: "", source: "LinkedIn", offerType: "Internship",
    text: "Hi! We saw your profile and want to offer you an exciting internship with our fast-growing company. Work from anywhere and earn great rewards. No experience needed. You will get exposure to AI, marketing, business and many other domains. Selected candidates will receive a certificate and may get a full-time opportunity. Please share your CV, phone number and government ID today. More details about the work, duration and stipend will be discussed after selection."
  },
  bond: {
    company: "Vertex Operations", role: "Operations Trainee", recruiterEmail: "careers@vertex.example",
    companyWebsite: "https://vertex.example", source: "Email", offerType: "Full-time job",
    text: "We are pleased to offer you the Operations Trainee role. The salary is ₹22,000 per month. The role is on-site at our Chennai office and requires 9 hours per day, 5 days per week. The training bond period is 24 months and an early exit penalty of ₹1,00,000 may apply. Your joining date is 15 January 2027. A formal employment agreement will be shared. Please review all clauses and contact HR with questions before signing."
  }
};

let currentReview = null;
let currentIsSaved = false;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function toast(message) {
  const node = $("toast");
  node.textContent = message;
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 2200);
}

function readMeta() {
  return {
    company: $("company").value.trim(),
    role: $("role").value.trim(),
    recruiterEmail: $("recruiter-email").value.trim(),
    companyWebsite: $("company-website").value.trim(),
    source: $("source").value,
    offerType: $("offer-type").value
  };
}

function getInputText() { return $("offer-text").value.trim(); }

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function showView(viewId) {
  document.querySelectorAll(".view").forEach((view) => { view.hidden = view.id !== viewId; });
  document.querySelectorAll(".nav-btn").forEach((button) => button.classList.toggle("active", button.dataset.view === viewId));
  if (viewId === "saved-view") renderSaved();
  if (viewId === "compare-view") renderCompareSelectors();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function loadSample(key) {
  const sample = samples[key];
  if (!sample) return;
  $("company").value = sample.company;
  $("role").value = sample.role;
  $("recruiter-email").value = sample.recruiterEmail;
  $("company-website").value = sample.companyWebsite;
  $("source").value = sample.source;
  $("offer-type").value = sample.offerType;
  $("offer-text").value = sample.text;
  toast("Sample loaded. Select analyse when ready.");
  $("offer-text").focus();
}

function factsMarkup(facts) {
  const rows = [
    ["Company", facts.company], ["Company website", facts.companyWebsite], ["Role", facts.role], ["Compensation", facts.compensation],
    ["Payment schedule", facts.paymentSchedule], ["Duration", facts.duration], ["Work arrangement", facts.workMode],
    ["Office location", facts.officeLocation], ["Working hours", facts.workingHours], ["Working days", facts.workingDays],
    ["Start date", facts.startDate], ["Recruiter email", facts.recruiterEmail], ["Manager / mentor", facts.mentor],
    ["Responsibilities", facts.responsibilities], ["Bond terms", facts.bondTerms], ["Notice period", facts.noticePeriod],
    ["Written agreement", facts.writtenAgreement], ["Selection step", facts.interview]
  ];
  return rows.map(([label, value]) => {
    const missing = !value || value === "Not stated";
    return '<div class="fact ' + (missing ? "missing" : "") + '"><small>' + escapeHtml(label) + '</small><strong>' +
      escapeHtml(missing ? "Not stated" : value) + '</strong></div>';
  }).join("");
}

function riskMarkup(risks) {
  if (!risks.length) {
    return '<article class="finding"><div class="finding-top"><h5>No configured wording signals found</h5><span class="severity low">NO MATCHES</span></div><p>The supplied text did not match the warning patterns configured in this prototype. This does not establish that the employer or offer is genuine; still complete the independent verification checklist.</p></article>';
  }
  const order = { critical: 0, high: 1, medium: 2, low: 3 };
  return [...risks].sort((a, b) => order[a.severity] - order[b.severity]).map((risk) =>
    '<article class="finding"><div class="finding-top"><h5>' + escapeHtml(risk.title) + '</h5><span class="severity ' +
    escapeHtml(risk.severity) + '">' + escapeHtml(risk.severity.toUpperCase()) + ' · ' +
    escapeHtml(risk.category) + '</span></div><p>' + escapeHtml(risk.explanation) +
    '</p><div class="evidence">' + escapeHtml(risk.evidence) + '</div><div class="finding-foot">NEXT STEP · ' +
    escapeHtml(risk.action) + '</div></article>'
  ).join("");
}

function positiveMarkup(positives) {
  if (!positives.length) return '<div class="positive"><strong>No positive terms extracted yet</strong><span>Look for clear written details about compensation, duration, work mode and reporting.</span></div>';
  return positives.map((item) => '<div class="positive"><strong>✓ ' + escapeHtml(item.title) +
    '</strong><span>' + escapeHtml(item.detail) + '</span></div>').join("");
}

function missingMarkup(missing) {
  if (!missing.length) return '<span class="missing">All core fields detected</span>';
  return missing.map((item) => '<span class="missing">' + escapeHtml(item.label) + '</span>').join("");
}

function questionMarkup(questions) {
  return questions.map((question) => '<div class="question">' + escapeHtml(question) + '</div>').join("");
}

function checklistMarkup() {
  if (!currentReview) return "";
  const checks = currentReview.checks || {};
  const done = CHECKS.filter(([key]) => checks[key]).length;
  $("check-count").textContent = done + " / " + CHECKS.length + " checked";
  return CHECKS.map(([key, label]) => '<label class="check-item ' + (checks[key] ? "done" : "") +
    '"><input type="checkbox" data-check="' + key + '"' + (checks[key] ? " checked" : "") +
    '><span>' + escapeHtml(label) + '</span></label>').join("");
}

function renderReport() {
  if (!currentReview) return;
  const analysis = currentReview.analysis;
  const meta = currentReview.meta;
  $("empty-state").hidden = true;
  $("result").hidden = false;
  $("review-date").textContent = formatDate(analysis.analysedAt || currentReview.createdAt);
  $("result-title").textContent = (meta.role || meta.offerType || "Opportunity") + (meta.company ? " · " + meta.company : "");
  $("result-subtitle").textContent = (meta.source || "Source not stated") + " · " + (meta.offerType || "Opportunity");

  const badge = $("risk-badge");
  badge.className = "badge " + analysis.riskBand;
  badge.textContent = analysis.riskBand === "high" ? "HIGH REVIEW PRIORITY" : analysis.riskBand === "review" ? "NEEDS REVIEW" : "FEWER TEXT SIGNALS";

  $("risk-number").textContent = analysis.riskScore;
  $("risk-ring").style.setProperty("--value", analysis.riskScore);
  $("risk-ring").style.setProperty("--ring", analysis.riskBand === "high" ? "var(--red)" : analysis.riskBand === "review" ? "var(--amber)" : "var(--green)");
  $("risk-title").textContent = analysis.riskBand === "high" ? "Pause & verify" : analysis.riskBand === "review" ? "Clarify first" : "Fewer warning patterns";

  $("complete-number").textContent = analysis.completeness + "%";
  $("complete-ring").style.setProperty("--value", analysis.completeness);
  $("complete-ring").style.setProperty("--ring", analysis.completeness >= 75 ? "var(--green)" : "var(--amber)");
  $("complete-title").textContent = analysis.completeness >= 75 ? "More terms stated" : "More terms needed";

  const signalText = analysis.risks.length
    ? analysis.risks.length + " wording signal(s) matched. Review each evidence excerpt; a matched pattern is not proof of fraud."
    : "No configured warning patterns matched. This is not a guarantee of legitimacy.";
  const missingText = analysis.missingFields.length
    ? analysis.missingFields.length + " core offer detail(s) were not found in the supplied message."
    : "All core offer fields tracked by this prototype were detected.";
  $("summary-callout").textContent = signalText + " " + missingText;

  $("facts-grid").innerHTML = factsMarkup(analysis.facts);
  $("risk-list").innerHTML = riskMarkup(analysis.risks);
  $("risk-count").textContent = analysis.risks.length + " matched";
  $("positive-list").innerHTML = positiveMarkup(analysis.positives);
  $("positive-count").textContent = analysis.positives.length + " extracted";
  $("missing-list").innerHTML = missingMarkup(analysis.missingFields);
  $("question-list").innerHTML = questionMarkup(analysis.suggestedQuestions);
  $("verification-checklist").innerHTML = checklistMarkup();
  $("save-review").textContent = currentIsSaved ? "Update saved review" : "Save review";
  $("draft-box").hidden = true;
}

function analyseCurrent() {
  const text = getInputText();
  if (text.length < 35) {
    toast("Paste a little more of the offer before analysing.");
    $("offer-text").focus();
    return;
  }
  const meta = readMeta();
  const analysis = analyseOffer(text, meta);
  currentReview = {
    id: "review-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
    createdAt: new Date().toISOString(), meta, text, analysis,
    checks: Object.fromEntries(CHECKS.map(([key]) => [key, false]))
  };
  currentIsSaved = false;
  renderReport();
  toast("Review complete. Check the evidence and missing terms.");
}

function saveCurrentReview() {
  if (!currentReview) return;
  const ok = saveReview(currentReview);
  if (!ok) {
    toast("Browser storage is full or unavailable. Export JSON to keep a copy.");
    return;
  }
  currentIsSaved = true;
  $("save-review").textContent = "Update saved review";
  renderSaved();
  updateSavedCount();
  toast("Saved privately in this browser.");
}

function updateSavedCount() { $("saved-count").textContent = listReviews().length; }

function openSavedReview(id) {
  const review = findReview(id);
  if (!review) {
    toast("That saved review is no longer available.");
    return;
  }
  currentReview = review;
  currentIsSaved = true;
  $("company").value = review.meta.company || "";
  $("role").value = review.meta.role || "";
  $("recruiter-email").value = review.meta.recruiterEmail || "";
  $("company-website").value = review.meta.companyWebsite || "";
  $("source").value = review.meta.source || "";
  $("offer-type").value = review.meta.offerType || "Internship";
  $("offer-text").value = review.text || "";
  renderReport();
  showView("workspace-view");
}

function renderSaved() {
  const reviews = listReviews();
  $("saved-grid").innerHTML = reviews.map((review) => {
    const analysis = review.analysis;
    const title = review.meta.role || review.meta.offerType || "Opportunity";
    const subtitle = [review.meta.company, review.meta.source].filter(Boolean).join(" · ") || "Details not supplied";
    const badgeText = analysis.riskBand === "high" ? "HIGH PRIORITY" : analysis.riskBand === "review" ? "NEEDS REVIEW" : "FEWER SIGNALS";
    return '<article class="saved-card"><div class="saved-card-head"><span class="eyebrow">' +
      escapeHtml(review.meta.offerType || "OPPORTUNITY") + '</span><span class="badge ' +
      escapeHtml(analysis.riskBand) + '">' + badgeText + '</span></div><h3>' + escapeHtml(title) +
      '</h3><p>' + escapeHtml(subtitle) + '<br>' + escapeHtml(formatDate(review.createdAt)) +
      '</p><div class="saved-metrics"><span class="metric-pill">Risk ' + analysis.riskScore +
      '/100</span><span class="metric-pill">Complete ' + analysis.completeness +
      '%</span><span class="metric-pill">' + analysis.risks.length +
      ' signals</span></div><div class="saved-actions"><button class="btn-primary" data-open-review="' +
      escapeHtml(review.id) + '">Open review</button><button class="btn-ghost" data-delete-review="' +
      escapeHtml(review.id) + '">Delete</button></div></article>';
  }).join("");
  $("saved-empty").hidden = reviews.length !== 0;
  $("saved-grid").hidden = reviews.length === 0;
  updateSavedCount();
  renderCompareSelectors();
}

function renderCompareSelectors() {
  const reviews = listReviews();
  const optionMarkup = reviews.map((review) => {
    const label = (review.meta.role || review.meta.offerType || "Opportunity") + " · " +
      (review.meta.company || "Unknown company") + " · " + formatDate(review.createdAt);
    return '<option value="' + escapeHtml(review.id) + '">' + escapeHtml(label) + '</option>';
  }).join("");
  const a = $("compare-a");
  const b = $("compare-b");
  const oldA = a.value;
  const oldB = b.value;
  a.innerHTML = '<option value="">Choose an offer</option>' + optionMarkup;
  b.innerHTML = '<option value="">Choose an offer</option>' + optionMarkup;
  a.value = reviews.some(item => item.id === oldA) ? oldA : (reviews[0]?.id || "");
  b.value = reviews.some(item => item.id === oldB) ? oldB : (reviews[1]?.id || "");
  $("compare-btn").disabled = reviews.length < 2;
  $("compare-empty").hidden = false;
  $("compare-result").hidden = true;
}

function compareOffers() {
  const a = findReview($("compare-a").value);
  const b = findReview($("compare-b").value);
  if (!a || !b) {
    toast("Save two reviews before comparing.");
    return;
  }
  if (a.id === b.id) {
    toast("Choose two different saved offers.");
    return;
  }
  const rows = [
    ["Role", a.meta.role || "Not stated", b.meta.role || "Not stated"],
    ["Company", a.meta.company || "Not stated", b.meta.company || "Not stated"],
    ["Risk priority", a.analysis.riskScore + "/100 · " + a.analysis.riskBand, b.analysis.riskScore + "/100 · " + b.analysis.riskBand],
    ["Offer completeness", a.analysis.completeness + "%", b.analysis.completeness + "%"],
    ["Compensation", a.analysis.facts.compensation, b.analysis.facts.compensation],
    ["Payment schedule", a.analysis.facts.paymentSchedule, b.analysis.facts.paymentSchedule],
    ["Duration", a.analysis.facts.duration, b.analysis.facts.duration],
    ["Work arrangement", a.analysis.facts.workMode, b.analysis.facts.workMode],
    ["Office location", a.analysis.facts.officeLocation, b.analysis.facts.officeLocation],
    ["Working hours", a.analysis.facts.workingHours, b.analysis.facts.workingHours],
    ["Working days", a.analysis.facts.workingDays, b.analysis.facts.workingDays],
    ["Bond terms", a.analysis.facts.bondTerms, b.analysis.facts.bondTerms],
    ["Start date", a.analysis.facts.startDate, b.analysis.facts.startDate],
    ["Warning signals", a.analysis.risks.map(x => x.title).join("; ") || "None matched", b.analysis.risks.map(x => x.title).join("; ") || "None matched"],
    ["Missing details", a.analysis.missingFields.map(x => x.label).join("; ") || "None detected", b.analysis.missingFields.map(x => x.label).join("; ") || "None detected"]
  ];
  $("compare-result").innerHTML = '<table class="compare-table"><thead><tr><th>Comparison</th><th>' +
    escapeHtml(a.meta.company || a.meta.role || "Offer A") + '</th><th>' +
    escapeHtml(b.meta.company || b.meta.role || "Offer B") +
    '</th></tr></thead><tbody>' + rows.map(([label, left, right]) =>
      '<tr><td>' + escapeHtml(label) + '</td><td>' + escapeHtml(left) + '</td><td>' +
      escapeHtml(right) + '</td></tr>'
    ).join("") + '</tbody></table><p class="small-note">Compare the written terms and verify each employer independently. A lower text-risk score does not mean an offer is safe or better for your circumstances.</p>';
  $("compare-empty").hidden = true;
  $("compare-result").hidden = false;
}

function makeEmail() {
  if (!currentReview) return "";
  const meta = currentReview.meta;
  const questions = currentReview.analysis.suggestedQuestions.slice(0, 6);
  return "Subject: Clarification regarding the " + (meta.role || "opportunity") +
    "\n\nHello,\n\nThank you for reaching out about the " + (meta.role || "opportunity") +
    " at " + (meta.company || "your organisation") +
    ". I’m interested in learning more and would appreciate clarification on a few points before proceeding:\n\n" +
    questions.map(question => "• " + question).join("\n") +
    "\n\nCould you also share the complete written role description and offer terms for review?\n\nThank you for your time.\n\nBest regards,\n[Your name]";
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied to clipboard.");
  } catch {
    const input = document.createElement("textarea");
    input.value = text;
    document.body.append(input);
    input.select();
    document.execCommand("copy");
    input.remove();
    toast("Copied to clipboard.");
  }
}

function reviewSummary() {
  if (!currentReview) return "";
  const meta = currentReview.meta;
  const analysis = currentReview.analysis;
  return [
    "OFFERLENS REVIEW",
    (meta.role || "Opportunity") + (meta.company ? " · " + meta.company : ""),
    "Reviewed: " + formatDate(analysis.analysedAt),
    "Text risk priority: " + analysis.riskScore + "/100 (" + analysis.riskBand + ")",
    "Offer completeness: " + analysis.completeness + "%",
    "",
    "EXTRACTED TERMS",
    ...Object.entries(analysis.facts).filter(([key]) => key !== "explicitlyNoFee").map(([key, value]) => key + ": " + (value || "Not stated")),
    "",
    "REVIEW SIGNALS",
    ...analysis.risks.map(item => item.title + "\nEvidence: " + item.evidence + "\nNext step: " + item.action),
    "",
    "MISSING DETAILS",
    ...analysis.missingFields.map(item => "- " + item.label),
    "",
    "QUESTIONS",
    ...analysis.suggestedQuestions.map((item, index) => (index + 1) + ". " + item),
    "",
    analysis.disclaimer
  ].join("\n");
}

function exportJson() {
  if (!currentReview) return;
  const blob = new Blob([JSON.stringify(currentReview, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "offerlens-review-" + currentReview.id + ".json";
  anchor.click();
  URL.revokeObjectURL(url);
  toast("Review JSON exported.");
}

function handleChecklist(event) {
  const input = event.target.closest("[data-check]");
  if (!input || !currentReview) return;
  currentReview.checks ||= {};
  currentReview.checks[input.dataset.check] = input.checked;
  $("verification-checklist").innerHTML = checklistMarkup();
  if (currentIsSaved) saveReview(currentReview);
}

function clearInput() {
  ["company", "role", "recruiter-email", "company-website", "source", "offer-text"].forEach(id => $(id).value = "");
  $("offer-type").value = "Internship";
  $("text-file").value = "";
  currentReview = null;
  currentIsSaved = false;
  $("result").hidden = true;
  $("empty-state").hidden = false;
  $("draft-box").hidden = true;
  toast("Form cleared.");
}

function deleteSaved(id) {
  deleteReview(id);
  if (currentReview?.id === id) {
    currentIsSaved = false;
    $("save-review").textContent = "Save review";
  }
  renderSaved();
  toast("Saved review deleted.");
}

function clearAllSaved() {
  const reviews = listReviews();
  if (!reviews.length) return;
  if (!window.confirm("Delete every OfferLens review saved in this browser? This cannot be undone.")) return;
  reviews.forEach(review => deleteReview(review.id));
  currentIsSaved = false;
  renderSaved();
  toast("All saved reviews deleted.");
}

$("analyse-btn").addEventListener("click", analyseCurrent);
$("clear-btn").addEventListener("click", clearInput);
$("save-review").addEventListener("click", saveCurrentReview);
$("draft-email").addEventListener("click", () => {
  $("email-draft").value = makeEmail();
  $("draft-box").hidden = false;
});
$("close-draft").addEventListener("click", () => $("draft-box").hidden = true);
$("copy-email").addEventListener("click", () => copyText($("email-draft").value));
$("copy-summary").addEventListener("click", () => currentReview && copyText(reviewSummary()));
$("copy-questions").addEventListener("click", () => currentReview && copyText(currentReview.analysis.suggestedQuestions.map((q, i) => (i + 1) + ". " + q).join("\n")));
$("export-json").addEventListener("click", exportJson);
$("print-report").addEventListener("click", () => window.print());
$("verification-checklist").addEventListener("change", handleChecklist);
$("saved-grid").addEventListener("click", (event) => {
  const open = event.target.closest("[data-open-review]");
  const remove = event.target.closest("[data-delete-review]");
  if (open) openSavedReview(open.dataset.openReview);
  if (remove) deleteSaved(remove.dataset.deleteReview);
});
$("clear-saved").addEventListener("click", clearAllSaved);
$("compare-btn").addEventListener("click", compareOffers);
$("text-file").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 1024 * 1024) {
    toast("Please choose a text file smaller than 1 MB.");
    event.target.value = "";
    return;
  }
  if (file.type && file.type !== "text/plain" && !file.name.toLowerCase().endsWith(".txt")) {
    toast("Only plain text (.txt) files are supported.");
    event.target.value = "";
    return;
  }
  $("offer-text").value = await file.text();
  toast("Text file loaded. Review the content before analysing.");
});
document.querySelectorAll("[data-sample]").forEach(button => button.addEventListener("click", () => loadSample(button.dataset.sample)));
document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => showView(button.dataset.view)));

updateSavedCount();
renderSaved();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // The workspace remains usable if offline installation is unavailable.
    });
  });
}
