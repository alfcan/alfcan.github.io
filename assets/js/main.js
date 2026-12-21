// ─── Helpers ─────────────────────────────────────────────────────────────────

const $ = (id) => document.getElementById(id);

const svg = (paths, size = 16) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const ICONS = {
  pdf: svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line>', 14),
  website: svg('<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>', 14),
  artifact: svg('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>', 14),
  doi: svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>', 14),
  scholar: svg('<path d="M22 10 12 5 2 10l10 5 10-5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path>'),
  orcid: svg('<circle cx="12" cy="12" r="10"></circle><line x1="9" y1="10" x2="9" y2="16"></line><circle cx="9" cy="7.5" r=".6" fill="currentColor"></circle><path d="M12.5 16v-6h2a3 3 0 0 1 0 6h-2z"></path>'),
  github: svg('<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>'),
  linkedin: svg('<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle>'),
  lab: svg('<path d="M9 3h6"></path><path d="M10 3v6L4.5 18.5A2 2 0 0 0 6.24 21.5h11.52a2 2 0 0 0 1.74-3L14 9V3"></path><path d="M7 15h10"></path>'),
  link: svg('<path d="M7 17 17 7"></path><path d="M7 7h10v10"></path>'),
};

const linkIcon = (label) => {
  const key = label.toLowerCase();
  if (key.includes('scholar')) return ICONS.scholar;
  if (key.includes('orcid')) return ICONS.orcid;
  if (key.includes('github')) return ICONS.github;
  if (key.includes('linkedin')) return ICONS.linkedin;
  if (key.includes('lab')) return ICONS.lab;
  return ICONS.link;
};

const fetchJson = async (path) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Cannot load ${path}`);
  return response.json();
};

const showSection = (id, show) => {
  const section = $(id);
  if (section) section.hidden = !show;
  document.querySelectorAll(`nav a[href="#${id}"]`).forEach((link) => {
    link.hidden = !show;
  });
};

const errorBanner = (message) => `<div class="error-banner" role="alert">${message}</div>`;

// ─── Theme & navigation ──────────────────────────────────────────────────────

const applyTheme = (theme, persist = true) => {
  document.documentElement.dataset.theme = theme;
  if (persist) localStorage.setItem('theme', theme);
  $('theme-toggle').setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
};

const setUpThemeToggle = () => {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', false);
  $('theme-toggle').addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });
};

const setUpMobileMenu = () => {
  const mobileMenu = $('mobile-menu');
  const menuToggle = $('menu-toggle');
  if (!mobileMenu || !menuToggle) return;

  mobileMenu.addEventListener('toggle', (event) => {
    menuToggle.setAttribute('aria-expanded', event.newState === 'open' ? 'true' : 'false');
  });
  mobileMenu.querySelectorAll('.mobile-nav a').forEach((link) => {
    link.addEventListener('click', () => mobileMenu.hidePopover());
  });
};

// Highlights the nav link of the section currently in view.
const setUpActiveNav = () => {
  const links = [...document.querySelectorAll('.desktop-nav a, .mobile-nav a')];
  const sections = [...document.querySelectorAll('main > section[id]')].filter((s) => !s.hidden);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  sections.forEach((section) => observer.observe(section));
};

const setUpScrollReveal = () => {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
};

// ─── Profile ─────────────────────────────────────────────────────────────────

const renderProfile = (profile) => {
  document.title = `${profile.name} | PhD Student`;
  $('brand-name').textContent = profile.name;
  $('hero-name').textContent = profile.name;
  $('hero-eyebrow').textContent = [profile.tagline, profile.affiliation].filter(Boolean).join(' · ');
  $('hero-headline').textContent = profile.headline || '';
  $('hero-headline').hidden = !profile.headline;
  $('hero-bio').textContent = profile.bio;
  $('hero-caption').textContent = profile.affiliation || '';
  $('footer-name').textContent = profile.name;

  $('hero-email').href = `mailto:${profile.email}`;

  $('hero-links').innerHTML = profile.links
    .map(
      (link) =>
        `<li><a href="${link.url}" target="_blank" rel="noreferrer">${linkIcon(link.label)}<span>${link.label}</span></a></li>`
    )
    .join('');

  const scholar = profile.links.find((link) => link.label.toLowerCase().includes('scholar'));
  if (scholar) $('scholar-link').href = scholar.url;
  else $('scholar-link').hidden = true;

  // Research
  const hasResearch = !!profile.researchInterests?.length;
  showSection('research', hasResearch);
  if (hasResearch) {
    $('research-list').innerHTML = profile.researchInterests
      .map((interest, i) => `<li><span class="interest-index">${String(i + 1).padStart(2, '0')}</span>${interest}</li>`)
      .join('');
    $('research-track').textContent = profile.researchTrack || '';
    $('affiliation').textContent = profile.affiliation || '';
    $('supervisors').innerHTML = profile.supervisors
      .map((s) => `<a href="${s.url}" target="_blank" rel="noreferrer">${s.name}</a>`)
      .join('<br />');
  }

  // CV
  showSection('cv', !!profile.cv);
  if (profile.cv) $('cv-link').href = profile.cv;

  // Projects
  const hasProjects = !!profile.projects?.length;
  showSection('projects', hasProjects);
  if (hasProjects) {
    $('projects-list').innerHTML = profile.projects
      .map(
        (project) => `<li>
          <h3>${project.url ? `<a href="${project.url}" target="_blank" rel="noreferrer">${project.name}</a>` : project.name}</h3>
          ${project.description ? `<p>${project.description}</p>` : ''}
        </li>`
      )
      .join('');
  }

  const email = $('email-link');
  email.href = `mailto:${profile.email}`;
  email.innerHTML = `${profile.email} <span class="arrow" aria-hidden="true">→</span>`;
};

const renderStats = (stats) => {
  const items = stats.filter((s) => s.value > 0);
  $('hero-stats').innerHTML = items
    .map((s) => `<div class="stat"><dt>${s.label}</dt><dd>${s.value}</dd></div>`)
    .join('');
  $('hero-stats').hidden = !items.length;
};

// ─── Publications ────────────────────────────────────────────────────────────

const CATEGORY_LABELS = {
  journal: 'Journals',
  conference: 'Conferences',
  book: 'Book Chapters',
  other: 'Preprints & Other',
};

const SHORT_TYPES = {
  'Conference Paper': 'Conference',
  'Journal Article': 'Journal',
  'Book Chapter': 'Book Chapter',
  'Other (Preprint/Misc)': 'Preprint',
};

const highlightOwner = (authors, owner) => {
  if (!authors || !owner) return authors || '';
  return authors.replace(owner, `<strong class="owner">${owner}</strong>`);
};

const pubLinks = (pub) => [
  ...(pub.pdf ? [{ label: 'PDF', url: pub.pdf, icon: ICONS.pdf }] : []),
  ...(pub.url ? [{ label: pub.doi ? 'DOI' : 'Publisher', url: pub.url, icon: ICONS.doi }] : []),
  ...(pub.artifacts || []).map((a) => ({
    label: a.label,
    url: a.url,
    icon: a.icon === 'website' ? ICONS.website : ICONS.artifact,
    highlight: a.icon === 'website',
  })),
];

const renderPubLinks = (pub) => {
  const links = pubLinks(pub);
  if (!links.length) return '';
  return `<div class="pub-links">${links
    .map(
      (link) =>
        `<a href="${link.url}" target="_blank" rel="noreferrer" class="chip${link.highlight ? ' chip-accent' : ''}">${link.icon}${link.label}</a>`
    )
    .join('')}</div>`;
};

const renderFeatured = (pub, owner) => {
  const section = $('featured');
  if (!pub) return;
  const isUpcoming = pub.year > new Date().getFullYear();
  section.innerHTML = `
    <div class="featured-inner">
      <p class="eyebrow featured-eyebrow">
        <span class="pulse" aria-hidden="true"></span>
        ${isUpcoming ? 'Forthcoming' : 'Latest work'} · ${pub.venue}
      </p>
      <h2 class="featured-title">${pub.title}</h2>
      <p class="featured-authors">${highlightOwner(pub.authors, owner)}</p>
      <div class="featured-actions">
        ${pubLinks(pub)
          .map(
            (link, i) =>
              `<a href="${link.url}" target="_blank" rel="noreferrer" class="btn ${link.highlight || (i === 0 && !pubLinks(pub).some((l) => l.highlight)) ? 'btn-primary' : 'btn-ghost'}">${link.icon}${link.label}</a>`
          )
          .join('')}
      </div>
    </div>`;
  section.hidden = false;
};

const renderPublications = (allPublications, owner) => {
  // Replication packages and appendices are shown as links on their paper, not as entries.
  const publications = allPublications.filter((pub) => pub.category !== 'artifact');
  const list = $('publications-grid');
  showSection('publications', !!publications.length);
  if (!publications.length) return publications;

  const sorted = [...publications].sort((a, b) => (b.year || 0) - (a.year || 0));

  const counts = sorted.reduce((acc, pub) => {
    const key = (pub.category || 'other').toLowerCase();
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const filters = [
    { key: 'all', label: 'All', count: sorted.length },
    ...Object.entries(CATEGORY_LABELS)
      .filter(([key]) => counts[key])
      .map(([key, label]) => ({ key, label, count: counts[key] })),
  ];

  $('pub-filters').innerHTML = filters
    .map(
      (f) =>
        `<button type="button" class="filter-btn${f.key === 'all' ? ' active' : ''}" data-filter="${f.key}" aria-pressed="${f.key === 'all'}">${f.label}<span class="filter-count">${f.count}</span></button>`
    )
    .join('');

  const renderPub = (pub) => {
    const category = (pub.category || 'other').toLowerCase();
    const venue = pub.venue && pub.venue.trim();
    return `<article class="pub" data-category="${category}">
      <div class="pub-main">
        <span class="pub-type" data-category="${category}">${SHORT_TYPES[pub.type] || pub.type || 'Other'}</span>
        <h3 class="pub-title">${pub.url ? `<a href="${pub.url}" target="_blank" rel="noreferrer">${pub.title}</a>` : pub.title}</h3>
        <p class="pub-authors">${highlightOwner(pub.authors, owner) || 'Authors not provided'}</p>
        ${venue ? `<p class="pub-venue">${venue}</p>` : ''}
        ${renderPubLinks(pub)}
      </div>
    </article>`;
  };

  const renderList = (filter) => {
    const filtered = sorted.filter((pub) => filter === 'all' || (pub.category || 'other').toLowerCase() === filter);
    if (!filtered.length) {
      list.innerHTML = `<p class="empty">No publications in this category yet.</p>`;
      return;
    }
    const byYear = filtered.reduce((acc, pub) => {
      const year = pub.year || 'Undated';
      (acc[year] ||= []).push(pub);
      return acc;
    }, {});
    list.innerHTML = Object.keys(byYear)
      .sort((a, b) => b.localeCompare(a))
      .map(
        (year) => `<div class="year-group">
          <p class="year-marker">${year}</p>
          <div class="year-items">${byYear[year].map(renderPub).join('')}</div>
        </div>`
      )
      .join('');
  };

  renderList('all');

  $('pub-filters').addEventListener('click', (event) => {
    const btn = event.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    renderList(btn.dataset.filter);
  });

  return sorted;
};

// ─── Teaching ────────────────────────────────────────────────────────────────

const TEACHING_TYPE_LABELS = {
  lab: 'Lab',
  exercise: 'Exercise Session',
  course: 'Course',
  lecture: 'Lecture',
  seminar: 'Seminar',
  workshop: 'Workshop',
  tutoring: 'Tutoring',
};

const renderTeaching = (teaching) => {
  const hasTeaching = !!teaching?.length;
  showSection('teaching', hasTeaching);
  if (!hasTeaching) return;

  const grouped = teaching.reduce((acc, entry) => {
    (acc[entry.academicYear || 'Other'] ||= []).push(entry);
    return acc;
  }, {});

  const renderItem = (entry) => {
    const typeLabel = TEACHING_TYPE_LABELS[entry.type] || entry.type || '';
    const meta = [entry.role, entry.program, entry.institution, entry.semester].filter(Boolean);
    return `<article class="teaching-item">
      <div class="teaching-head">
        <h3 class="teaching-title">${entry.title}</h3>
        <div class="teaching-tags">
          ${typeLabel ? `<span class="tag">${typeLabel}</span>` : ''}
          ${entry.hours ? `<span class="tag tag-mono">${entry.hours}h</span>` : ''}
        </div>
      </div>
      ${meta.length ? `<p class="teaching-meta">${meta.join(' · ')}</p>` : ''}
      ${entry.description ? `<p class="teaching-description">${entry.description}</p>` : ''}
      ${entry.url ? `<a href="${entry.url}" target="_blank" rel="noreferrer" class="text-link">Course page <span class="arrow" aria-hidden="true">↗</span></a>` : ''}
    </article>`;
  };

  $('teaching-content').innerHTML = Object.keys(grouped)
    .sort((a, b) => b.localeCompare(a))
    .map(
      (year) => `<div class="year-group">
        <p class="year-marker">${year}</p>
        <div class="year-items">${grouped[year].map(renderItem).join('')}</div>
      </div>`
    )
    .join('');
};

// ─── Student Supervision ─────────────────────────────────────────────────────

const DEGREE_LABELS = {
  bachelor: "Bachelor's",
  master: "Master's",
  phd: 'PhD',
};

const renderStudents = (students, owner) => {
  const hasStudents = !!students?.length;
  showSection('students', hasStudents);
  if (!hasStudents) return;

  const ownerSurname = (owner || '').split(' ').pop().toLowerCase();

  const renderCard = (student) => {
    const degreeLabel = DEGREE_LABELS[student.degree] || student.degree || '';
    const others = (student.coSupervisors || []).filter(
      (s) => s.name && !(ownerSurname && s.name.toLowerCase().includes(ownerSurname))
    );
    const coSups = others
      .map((s) => (s.url ? `<a href="${s.url}" target="_blank" rel="noreferrer">${s.name}</a>` : s.name))
      .join(', ');

    return `<article class="student">
      <div class="student-head">
        <span class="tag" data-degree="${student.degree}">${degreeLabel} thesis</span>
        <span class="student-status" data-status="${student.status}">${student.status === 'ongoing' ? 'Ongoing' : 'Completed'}</span>
      </div>
      <h3 class="student-topic">${student.topic || ''}</h3>
      <p class="student-name">${student.name}<span class="student-year">${student.academicYear || ''}</span></p>
      ${coSups ? `<p class="student-cosup">With ${coSups}</p>` : ''}
      ${
        student.description
          ? `<details class="student-abstract"><summary>Abstract</summary><p>${student.description}</p></details>`
          : ''
      }
      ${
        student.grade || student.thesisUrl
          ? `<div class="student-footer">
              ${student.grade ? `<span class="tag tag-mono">${student.grade}</span>` : ''}
              ${student.thesisUrl ? `<a href="${student.thesisUrl}" target="_blank" rel="noreferrer" class="text-link">Thesis <span class="arrow" aria-hidden="true">↗</span></a>` : ''}
            </div>`
          : ''
      }
    </article>`;
  };

  const groups = [
    { label: 'Current students', items: students.filter((s) => s.status === 'ongoing') },
    { label: 'Alumni', items: students.filter((s) => s.status !== 'ongoing') },
  ].filter((g) => g.items.length);

  $('students-content').innerHTML = groups
    .map(
      (g) => `<div class="students-group">
        <p class="group-label">${g.label}<span class="filter-count">${g.items.length}</span></p>
        <div class="students-grid">${g.items.map(renderCard).join('')}</div>
      </div>`
    )
    .join('');
};

// ─── Init ────────────────────────────────────────────────────────────────────

const init = async () => {
  setUpThemeToggle();
  setUpMobileMenu();
  $('year').textContent = new Date().getFullYear();

  let profile;
  try {
    profile = await fetchJson('data/profile.json');
    renderProfile(profile);
  } catch (error) {
    console.error('Failed to load profile:', error);
    $('main').insertAdjacentHTML(
      'afterbegin',
      errorBanner('Failed to load profile data. If running locally, serve the folder (e.g. <code>npx serve .</code>) instead of opening the file directly.')
    );
    setUpScrollReveal();
    return;
  }

  const [publications, teaching, students, config] = await Promise.all(
    ['publications', 'teaching', 'students', 'site-config'].map((name) =>
      fetchJson(`data/${name}.json`).catch((error) => {
        console.error(`Failed to load ${name}:`, error);
        return null;
      })
    )
  );

  let papers = [];
  if (publications) {
    papers = renderPublications(publications, profile.name);
    renderFeatured(papers.find((p) => p.featured) || papers[0], profile.name);
  } else {
    $('publications-grid').innerHTML = errorBanner('Failed to load publications. Please try reloading the page.');
  }

  if (teaching) renderTeaching(teaching);
  else $('teaching-content').innerHTML = errorBanner('Failed to load teaching data. Please try reloading the page.');

  if (students) renderStudents(students, profile.name);
  else $('students-content').innerHTML = errorBanner('Failed to load supervision data. Please try reloading the page.');

  renderStats([
    { label: 'Publications', value: papers.length },
    { label: 'Theses supervised', value: students?.length || 0 },
    { label: 'Teaching activities', value: teaching?.length || 0 },
  ]);

  if (config?.lastPublicationSync) {
    const date = new Date(config.lastPublicationSync.replace(' UTC', 'Z').replace(' ', 'T'));
    if (!Number.isNaN(date.getTime())) {
      $('footer-updated').textContent = `Publications last synced ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    }
  }

  setUpScrollReveal();
  setUpActiveNav();
};

init();
