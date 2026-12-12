/* ==================================================================
   Traduction FR / EN
   ------------------------------------------------------------------
   Le français est écrit directement dans index.html.
   Ici : la version anglaise de chaque texte, repéré par sa clé data-i18n.
   Choix de la langue : ?lang=en dans l'URL > dernier choix du visiteur
   > langue du navigateur.
   ================================================================== */
(function () {
  const EN = {
    'loader': 'Loading',
    'nav.label': 'Main navigation',
    'nav.about': 'About',
    'nav.path': 'Experience',
    'nav.skills': 'Skills',
    'nav.projects': 'Projects',
    'nav.contact': 'Contact me',
    'cursor.wave': 'Click to say hi',
    'cursor.project': 'Open project',

    'hero.role': 'Third-year Computer Science student (BUT) in Laval, work-study developer at Hutchinson.',
    'hero.status': 'Looking for a work-study position from September 2027',
    'hero.scroll': 'Scroll',
    'cv': 'Download my CV',
    'cv.pdf': 'Download the PDF',

    'about.text': 'I’m Benjamin, 20, from Saint-Malo, France. I’m in the third year of a Bachelor in Computer Science (BUT Informatique) at IUT de Laval. I’ve been a work-study developer at Hutchinson since 2025, learning the job inside a real company. On the side, I build apps, websites and the occasional connected device.',
    'fact.age': 'Age',
    'fact.ageV': '20',
    'fact.based': 'Based in',
    'fact.edu': 'Education',
    'fact.eduV': 'BUT Computer Science, year 3',
    'fact.company': 'Company',

    'search.title': 'I’m looking for a work-study position to continue my studies after my bachelor.',
    'search.whenK': 'When',
    'search.when': 'September 2027, right after my BUT in Computer Science',
    'search.whatK': 'What',
    'search.what': 'A software development work-study role, alongside a master’s or engineering degree',
    'search.bringK': 'What I bring',
    'search.bring': 'Two years of work-study at Hutchinson: I already know the school / company rhythm and how to work in a team',
    'search.cta': 'Offer me a position',

    'tag.workstudy': 'Work-study',
    'tag.edu': 'Education',
    'tag.summer': 'Summer job',
    'tag.intern': 'Internship',
    's1.title': 'Developer — Hutchinson',
    's1.text': '2025 – 2027. Software development as a work-study student during the 2nd and 3rd years of my BUT, alternating between school and company.',
    's2.title': 'BUT Computer Science — IUT de Laval',
    's2.text': '2024 – 2027, currently in year 3. Track: “Application development: design, build, validation”.',
    's3.title': 'Marina reception — Port des Sablons, Saint-Malo',
    's3.list': '<li>Welcoming boats over VHF radio and on the water</li><li>Mooring assistance and daily boat check-in</li>',
    's4.title': 'French Ministry of the Armed Forces — Nantes',
    's4.list': '<li>Secure IT environment, data center discovery</li><li>Introduction to network infrastructure and security protocols</li><li>Hands-on practice in several programming languages</li>',
    's5.title': 'General staff — Cap Fun campsite, Saint-Lunaire',
    's5.list': '<li>Grocery shop: customer service, checkout, restocking</li><li>Restaurant table service</li>',
    's6.title': 'Baccalauréat STI2D (engineering & technology) — Lycée Les Rimains, Saint-Malo',
    's6.text': '2021 – 2024, graduated with honours (mention assez bien).',
    's7.title': 'IT department — Saint-Malo City Hall',
    's7.list': '<li>Updating and publishing the official blog</li><li>Installing and maintaining computers and peripherals</li><li>IT asset management and user support</li>',
    's8.title': 'Déclic Graphic — web design studio',
    's8.list': '<li>Designing a brand style guide</li><li>Web page mock-up in Photoshop</li><li>First steps in front-end development</li>',

    'skills.intro': 'The languages and tools I use at school, at work and on my own projects.',
    'skills.langs': 'Languages',
    'skills.langsText': 'Python to automate and process data, JavaScript to bring interfaces to life, Java and C# for object-oriented programming.',
    'skills.tools': 'Tools',
    'skills.toolsText': 'Version control with Git, containers with Docker, designing and querying MySQL databases, desktop apps with Tauri.',
    'skills.ai': 'AI &amp; vibe coding',
    'skills.aiChips': '<li>Claude Code</li><li>Codex</li><li>AI agents</li><li>Prompting</li><li>Code review</li>',
    'skills.aiFlow': '<li><b>Scope</b><span>I break the need into small, clear tasks.</span></li><li><b>Generate</b><span>The AI agent writes the code while I steer it.</span></li><li><b>Review</b><span>I read every change and fix what needs fixing.</span></li><li><b>Test</b><span>I check it on the device before shipping.</span></li>',
    'skills.aiText': 'I build with AI agents every day while staying in charge of architecture and code quality. That’s how I ship complete apps fast: three are on the App Store in 2026.',
    'skills.pm': 'Project management',
    'skills.pmChips': '<li>Gantt</li><li>PERT</li><li>Specifications</li><li>Requirements analysis</li>',
    'skills.pmText': 'Planning a project, scheduling tasks and writing the documentation that goes with it.',
    'skills.spoken': 'Spoken languages',
    'skills.en': 'English',
    'skills.es': 'Spanish',
    'skills.spokenText': 'Independent English, written and spoken. Basic Spanish.',

    'pit.cursor': 'Grab them',
    'pit.fine': 'Grab my tools and throw them around.',
    'pit.touch': 'Tap a tool to make it jump.',
    'pit.label': 'Languages and tools',
    'projects.hint': 'Click a project to open its details.',
    'filters.label': 'Filter projects',
    'filters.all': 'All',
    'filters.app': 'Apps',
    'filters.prog': 'Programming',
    'p.generacard.summary': 'Desktop application built with Tauri.',
    'p.generacard.kind': 'App · Tauri',
    'p.pilulier.title': 'Connected pill box',
    'p.pilulier.summary': 'High-school engineering project: a pill box that helps people keep track of their medication.',
    'p.pilulier.kind': 'Connected device · Programming',
    'p.slashmod.summary': 'Website for a computer club.',
    'p.slashmod.kind': 'Web development',
    'p.mayemalt.summary': 'Website built for a university project.',
    'p.mayemalt.kind': 'Web development · University',

    'case.close': 'Close project',
    'case.context': 'Context',
    'case.role': 'What I did',
    'case.challenge': 'Challenge',
    'case.result': 'Result',
    'case.code': 'View the code',
    'case.site': 'Visit the website',
    'case.appstore': 'View on the App Store',
    'case.private': 'Private repository: demo and code walkthrough on request.',

    'contact.l1': 'A project,',
    'contact.l2': 'a position?',
    'contact.l3': 'Get in touch.',
    'contact.phone': 'Phone',
    'form.name': 'Name',
    'form.send': 'Send message',
    'form.sending': 'Sending…',
    'form.sent': 'Message sent',
    'form.ok': 'Message sent. I’ll get back to you soon.',
    'form.fill': 'Fill in all three fields to send your message.',
    'form.email': 'This email address isn’t valid. Check it and try again.',
    'form.error': 'The message wasn’t sent. Try again, or email bbrossier.alternance@gmail.com directly.',
    'foot.top': 'Back to top',
  };

  // Textes utilisés seulement par le JavaScript (le français n'est pas dans le HTML)
  const FR = {
    'case.context': 'Contexte',
    'case.role': 'Ce que j’ai fait',
    'case.challenge': 'Difficulté',
    'case.result': 'Résultat',
    'case.code': 'Voir le code',
    'case.site': 'Visiter le site',
    'case.appstore': 'Voir sur l’App Store',
    'case.private': 'Dépôt privé : démo et visite du code sur demande.',
    'form.send': 'Envoyer le message',
    'form.sending': 'Envoi en cours…',
    'form.sent': 'Message envoyé',
    'form.ok': 'Message envoyé. Je te réponds dès que possible.',
    'form.fill': 'Remplis les trois champs pour envoyer le message.',
    'form.email': 'Cette adresse email n’est pas valide. Vérifie-la puis renvoie.',
    'form.error': 'Le message n’est pas parti. Réessaie, ou écris directement à bbrossier.alternance@gmail.com.',
  };

  function pickLang() {
    const param = new URLSearchParams(location.search).get('lang');
    if (param === 'en' || param === 'fr') {
      try { localStorage.setItem('lang', param); } catch (e) {}
      return param;
    }
    try {
      const saved = localStorage.getItem('lang');
      if (saved === 'en' || saved === 'fr') return saved;
    } catch (e) {}
    return (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
  }

  const lang = pickLang();
  document.documentElement.lang = lang;

  const t = (key) => (lang === 'en' ? EN[key] : FR[key]) ?? FR[key] ?? EN[key] ?? key;

  function apply() {
    if (lang === 'en') {
      document.title = 'Benjamin Brossier — Developer, work-study 2027';
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.content = 'Benjamin Brossier, 20, third-year Computer Science student in Laval (France) and work-study developer at Hutchinson. Looking for a work-study position from September 2027.';

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const v = EN[el.dataset.i18n];
        if (v !== undefined) el.innerHTML = v;
      });
      document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
        el.dataset.i18nAttr.split(',').forEach((pair) => {
          const [attr, key] = pair.split(':').map((s) => s.trim());
          if (EN[key] !== undefined) el.setAttribute(attr, EN[key]);
        });
      });
    }
    // Bouton de langue : propose toujours l'autre langue
    document.querySelectorAll('[data-lang-switch]').forEach((a) => {
      const other = lang === 'en' ? 'fr' : 'en';
      a.href = `?lang=${other}`;
      a.hreflang = other;
      a.lang = other;
      a.textContent = other.toUpperCase();
      a.setAttribute('aria-label', other === 'en' ? 'Read in English' : 'Lire en français');
    });
  }

  window.I18N = { lang, t, apply };
})();
