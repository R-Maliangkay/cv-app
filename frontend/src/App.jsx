// useState: a variable that React watches. useEffect: code that runs at set moments.
import { useEffect, useState } from "react";

// ── Fixed texts per language ─────────────────────────────
// The CV content comes from the database. These are only the labels of the page itself.
const LABELS = {
  nl: {
    now: "NU",
    earlier: "Eerder",
    project: "PROJECT",
    sinceCounter: "in de procesindustrie",
    certificatesCounter: "certificaten",
    skills: "Vaardigheden",
    education: "Opleiding",
    diplomas: "Diploma's",
    certificates: "Certificaten",
    viewProject: "Bekijk project",
    projects: "Projecten",
    languageChoice: "Taalkeuze",
  },
  en: {
    now: "NOW",
    earlier: "Earlier",
    project: "PROJECT",
    sinceCounter: "in the process industry",
    certificatesCounter: "certificates",
    skills: "Skills",
    education: "Education",
    diplomas: "Diplomas",
    certificates: "Certificates",
    viewProject: "View project",
    projects: "Projects",
    languageChoice: "Language",
  },
};

// ── Helpers ──────────────────────────────────────────────

// Read the language from the address (?lang=en). Anything else means Dutch.
function getStartLanguage() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("lang") === "en") {
    return "en";
  }
  return "nl";
}

// Ask the API for the CV and return it as an object.
async function fetchCv() {
  const response = await fetch("/api/cv");
  // Status 404 or 500 is not a network error, so we check it ourselves.
  if (!response.ok) {
    throw new Error("The API answered with status " + response.status);
  }
  const data = await response.json();
  return data;
}

// Turn the language list into one line: "Nederlands, moedertaal · Engels, gevorderd".
function makeLanguagesText(languageList) {
  const parts = [];
  for (const item of languageList) {
    parts.push(item.taal + ", " + item.niveau);
  }
  return parts.join(" · ");
}

// ── Page ─────────────────────────────────────────────────

// A component is a function that returns a piece of page. This one is the whole CV page.
export default function App() {
  // ── State ──────────────────────────────────────────────
  // cv holds the data from the API. It stays empty (null) until the data has arrived.
  const [cv, setCv] = useState(null);
  // error holds a message if loading fails.
  const [error, setError] = useState(null);
  // language is the chosen language: "nl" or "en".
  const [language, setLanguage] = useState(getStartLanguage());

  // ── Loading ────────────────────────────────────────────
  // Runs once, when the page opens: load the CV.
  useEffect(() => {
    async function loadCv() {
      try {
        const data = await fetchCv();
        // Storing the data makes React draw the page again, now with the CV.
        setCv(data);
      } catch (err) {
        console.error("Error: could not load the CV:", err.message);
        setError(err.message);
      }
    }
    loadCv();
  }, []);

  // Runs every time the language changes: tell the browser which language the page is in.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // ── Language switch ────────────────────────────────────
  // Switch language and keep the address in step, so the link always opens the same language.
  function chooseLanguage(newLanguage) {
    setLanguage(newLanguage);
    window.history.replaceState(null, "", "?lang=" + newLanguage);
  }

  // ── Loading and error screens ──────────────────────────
  if (error) {
    return <p>Could not load the CV: {error}</p>;
  }
  if (cv === null) {
    return <p>Loading...</p>;
  }

  // ── Prepare the data ───────────────────────────────────
  // The five sections of the chosen language. The data keys in cv.json are Dutch.
  const profile = cv[language].profiel;
  const jobs = cv[language].ervaring;
  const education = cv[language].opleiding;
  const skills = cv[language].vaardigheden;
  const projects = cv[language].projecten;
  const labels = LABELS[language];

  // The newest job goes in the "now" tile, the older jobs in the "earlier" tile.
  const currentJob = jobs[0];
  const earlierJobs = jobs.slice(1);

  // Split the name at the first space, so it can be shown on two lines.
  const nameParts = profile.naam.split(" ");
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(" ");

  const languagesText = makeLanguagesText(skills.talen);

  return (
    <main>
      {/* ── Language switch (hidden when printing) ── */}
      <nav className="language-switch no-print" aria-label={labels.languageChoice}>
        <button type="button" aria-pressed={language === "nl"} onClick={() => chooseLanguage("nl")}>
          NL
        </button>
        <button type="button" aria-pressed={language === "en"} onClick={() => chooseLanguage("en")}>
          EN
        </button>
      </nav>

      {/* ── Hero: name tile, current job tile and two counters ── */}
      <header className="hero">
        <div className="tile tile-name">
          <h1>
            <span>{firstName}</span>
            <span>{lastName}</span>
          </h1>
          <p className="title">{profile.titel}</p>
          <p className="summary">{profile.samenvatting}</p>
          <a className="button" href={profile.github}>
            GitHub →
          </a>
        </div>

        <div className="tile tile-now">
          <p className="label">{labels.now}</p>
          <p className="now-period">{currentJob.periode}</p>
          <h2>
            {currentJob.functie}, {currentJob.bedrijf}
          </h2>
          {currentJob.taken.map((task) => (
            <p key={task}>{task}</p>
          ))}
        </div>

        {/* "a && b" shows b only if a has a value. */}
        {profile.procesindustrie_sinds && (
          <div className="tile tile-counter">
            <p className="counter-number">{profile.procesindustrie_sinds}</p>
            <p className="counter-text">{labels.sinceCounter}</p>
          </div>
        )}

        <div className="tile tile-counter">
          <p className="counter-number">{education.certificaten.length}</p>
          <p className="counter-text">{labels.certificatesCounter}</p>
        </div>
      </header>

      {/* ── Earlier jobs: one row per job ── */}
      <section className="tile tile-earlier">
        <h2>{labels.earlier}</h2>
        {earlierJobs.map((job) => (
          <article className="row" key={job.bedrijf + job.periode}>
            <p className="period">{job.periode}</p>
            <div>
              <h3>
                {job.functie}, {job.bedrijf}
              </h3>
              <ul>
                {job.taken.map((task) => (
                  <li key={task}>{task}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {/* ── Projects: one card per project ── */}
      <section className="projects" aria-label={labels.projects}>
        {projects.map((project) => (
          <article className="tile project" key={project.naam}>
            <p className="label">{labels.project}</p>
            <h3>{project.naam}</h3>
            <p>{project.beschrijving}</p>
            {/* No techniques means no labels at all. */}
            {project.technieken.length > 0 && (
              <ul className="tags tags-mint">
                {project.technieken.map((technique) => (
                  <li key={technique}>{technique}</li>
                ))}
              </ul>
            )}
            {project.link && (
              <p>
                <a href={project.link}>{labels.viewProject}</a>
              </p>
            )}
          </article>
        ))}
      </section>

      {/* ── Skills ── */}
      <section className="tile tile-skills">
        <h2>{labels.skills}</h2>
        <ul className="tags tags-grey">
          {skills.it.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <p className="languages">{languagesText}</p>
      </section>

      {/* ── Education: diplomas and all certificates ── */}
      <section className="tile tile-education">
        <h2>{labels.education}</h2>
        <h3>{labels.diplomas}</h3>
        <ul className="list">
          {education.diplomas.map((diploma) => (
            <li key={diploma.naam}>
              <strong>{diploma.naam}</strong>
              <span>
                {diploma.instelling} · {diploma.periode}
              </span>
            </li>
          ))}
        </ul>
        <h3>{labels.certificates}</h3>
        <ul className="list">
          {education.certificaten.map((certificate) => (
            <li key={certificate.naam}>
              <strong>{certificate.naam}</strong>
              <span>
                {certificate.uitgever} · {certificate.datum}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Downloads: one button per language, each in its own language (hidden when printing) ── */}
      <footer className="tile tile-download no-print">
        <a className="button" href="/cv-rick-maliangkay-nl.pdf" download>
          Download CV (Nederlands) ↓
        </a>
        <a className="button" href="/cv-rick-maliangkay-en.pdf" download>
          Download CV (English) ↓
        </a>
      </footer>
    </main>
  );
}
