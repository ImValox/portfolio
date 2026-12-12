/* ==================================================================
   PROJETS — c'est ici que tu racontes chaque projet
   ------------------------------------------------------------------
   Les cartes de la galerie ET les fiches détaillées sont créées à
   partir de cette liste : ajoute, retire ou réordonne librement.

   Pour chaque projet :
     title, kind      : nom et type (fr / en)
     colors           : deux couleurs du dégradé de la carte
     visual           : ce qui s'affiche sur la carte
        { type: 'app',  icon, shots: [3 captures] }   appli mobile
        { type: 'site', img }                         capture de site
        { type: 'tree' } / { type: 'seats' }          illustration dessinée
     stack            : technologies, en étiquettes
     links            : { appstore, site, code } (facultatifs)
     private: true    : dépôt privé, la fiche le précise
     fr / en          : context, role, challenge, result
                        (une rubrique vide '' n'est pas affichée)
   ================================================================== */
(function () {
  const STORE = 'https://is1-ssl.mzstatic.com/image/thumb/';
  const shot = (path) => `${STORE}${path}/460x996bb.jpg`;

  window.PROJECTS = [
    {
      id: 'subterfuge',
      title: { fr: 'Subterfuge !', en: 'Subterfuge!' },
      kind: { fr: 'App iOS · Jeu de soirée', en: 'iOS app · Party game' },
      colors: ['#b04dff', '#2a0b4d'],
      visual: {
        type: 'app',
        icon: `${STORE}Purple211/v4/f5/2c/26/f52c26e1-6119-7cec-b78a-b12cfa457633/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/256x256bb.jpg`,
        shots: [
          shot('PurpleSource221/v4/f9/c1/fa/f9c1fa51-53c1-2b5d-b786-4f13e8f2265b/1.png'),
          shot('PurpleSource211/v4/c6/f8/be/c6f8bef7-1cbb-6da1-d734-44f02a15ad20/2.png'),
          shot('PurpleSource211/v4/38/07/70/38077078-40dd-8c46-9491-edfdeacc2e38/3.png'),
        ],
      },
      stack: ['Expo', 'React Native', 'TypeScript', 'Reanimated', 'Zustand'],
      links: { appstore: 'https://apps.apple.com/fr/app/subterfuge/id6787455810' },
      fr: {
        context: 'Un jeu à rôles cachés pour les soirées entre amis : civils, imposteurs et fantôme, sur un seul téléphone qu’on se passe. Trois modes de jeu : Imposteur, « C’est un dix mais… » et une roue à défis.',
        role: 'J’ai conçu, développé et publié l’application sur l’App Store.',
        challenge: 'Le téléphone passe de main en main : chaque joueur doit découvrir son mot sans que les autres le voient. Il fallait des écrans de révélation simples, des animations fluides et des retours haptiques pour que ça reste fun en pleine soirée.',
        result: 'En ligne sur l’App Store (version 1.3), noté 5/5 par ses premiers joueurs.',
      },
      en: {
        context: 'A hidden-role party game: civilians, impostors and a ghost, all on a single phone passed around the room. Three modes: Impostor, “It’s a ten but…” and a dare wheel.',
        role: 'I designed, built and published the app on the App Store.',
        challenge: 'The phone goes from hand to hand, so each player has to see their word without anyone else noticing. That meant simple reveal screens, smooth animations and haptic feedback to keep the party flowing.',
        result: 'Live on the App Store (version 1.3), rated 5/5 by its first players.',
      },
    },

    {
      id: 'pillcture',
      title: { fr: 'PillCture', en: 'PillCture' },
      kind: { fr: 'App iOS · Santé', en: 'iOS app · Health' },
      colors: ['#f28da1', '#3f1320'],
      visual: {
        type: 'app',
        icon: `${STORE}Purple221/v4/5f/d5/c6/5fd5c665-9647-913d-9a9f-7fa7b27729d7/AppIcon-0-0-1x_U007epad-0-1-85-220.png/256x256bb.jpg`,
        shots: [
          shot('PurpleSource221/v4/6e/bd/e2/6ebde26e-f946-96c8-ebf3-62298b43f895/2.png'),
          shot('PurpleSource221/v4/a8/a7/dd/a8a7dde5-dc24-23e9-fe3b-b80f3cea2bfd/1.png'),
          shot('PurpleSource221/v4/63/42/ce/6342ce83-a1a8-eada-d020-3bd1be908e54/5.png'),
        ],
      },
      stack: ['iOS'],
      links: { appstore: 'https://apps.apple.com/fr/app/pillcture/id6763128146' },
      fr: {
        context: 'Une application de rappel de pilule contraceptive. À l’heure choisie, l’alarme sonne et ne s’arrête pas tant que la plaquette n’a pas été prise en photo : la seule vraie preuve que la pilule a été prise.',
        role: 'J’ai conçu, développé et publié l’application sur l’App Store.',
        challenge: 'Valider la prise par photo : l’appli détecte la plaquette par IA avant de couper l’alarme. Elle prédit aussi les cycles pour les plaquettes de 21 et 28 jours et les pilules en continu.',
        result: 'En ligne sur l’App Store (version 1.2), noté 5/5. Sans compte et sans publicité : toutes les données restent sur le téléphone.',
      },
      en: {
        context: 'A birth-control pill reminder. When the time comes, the alarm rings and won’t stop until you take a photo of your pill pack: the only real proof you took it.',
        role: 'I designed, built and published the app on the App Store.',
        challenge: 'Checking the dose with a photo: the app uses AI to detect the pill pack before turning the alarm off. It also predicts cycles for 21-day, 28-day and continuous packs.',
        result: 'Live on the App Store (version 1.2), rated 5/5. No account and no ads: all data stays on the phone.',
      },
    },

    {
      id: 'monent',
      title: { fr: 'MonENT', en: 'MonENT' },
      kind: { fr: 'App iOS · Vie étudiante', en: 'iOS app · Student life' },
      colors: ['#7b6cff', '#221a6e'],
      visual: {
        type: 'app',
        icon: `${STORE}Purple211/v4/78/95/c4/7895c438-39f2-89f3-50fe-f85c56ab639d/AppIcon-0-0-1x_U007ephone-0-1-85-220.png/256x256bb.jpg`,
        shots: [
          shot('PurpleSource221/v4/13/28/3e/13283efc-25c7-4f85-9630-472e33121ad4/02-semaine.png'),
          shot('PurpleSource211/v4/b8/33/72/b83372f7-6979-4fe5-0ca0-81d0849c93f3/01-accueil.png'),
          shot('PurpleSource221/v4/13/6d/0f/136d0fc8-1aae-a762-f59b-9b554f2daf77/04-mails.png'),
        ],
      },
      stack: ['iOS', 'Widgets', 'Activités en direct', 'iCal', 'IMAP / SMTP'],
      links: { appstore: 'https://apps.apple.com/fr/app/monent/id6844614237' },
      fr: {
        context: 'L’essentiel de la vie étudiante dans une seule application : emploi du temps, devoirs et messagerie de la fac, sur iPhone.',
        role: 'J’ai conçu, développé et publié l’application sur l’App Store.',
        challenge: 'Se brancher sur les outils des universités sans aucun serveur intermédiaire : import iCal (ADE, HyperPlanning, Celcat), mails en IMAP/SMTP ou Zimbra avec détection automatique des réglages, mot de passe chiffré dans le trousseau iOS.',
        result: 'Publiée en décembre 2026. Le prochain cours s’affiche sur l’écran d’accueil (widgets) et l’écran verrouillé (Activités en direct). Aucun compte, aucun suivi.',
      },
      en: {
        context: 'Everything a student needs in one iPhone app: timetable, homework and university email.',
        role: 'I designed, built and published the app on the App Store.',
        challenge: 'Connecting to university tools with no server in between: iCal import (ADE, HyperPlanning, Celcat), email over IMAP/SMTP or Zimbra with automatic settings detection, and the password encrypted in the iOS Keychain.',
        result: 'Released in December 2026. Your next class shows on the home screen (widgets) and the lock screen (Live Activities). No account, no tracking.',
      },
    },

    {
      id: 'apprecio',
      title: { fr: 'Apprecio', en: 'Apprecio' },
      kind: { fr: 'Web · SaaS + extension · Projet perso', en: 'Web · SaaS + extension · Side project' },
      colors: ['#ff7a45', '#5a1a06'],
      visual: { type: 'tree' },
      stack: ['Laravel 12', 'PHP', 'Blade', 'Alpine.js', 'Tailwind CSS', 'Rete.js', 'Stripe', 'Extension Chrome'],
      links: {},
      private: true,
      fr: {
        context: 'Un outil pour les enseignants : on construit une fois un arbre de phrases, puis on compose en quelques clics une appréciation personnalisée pour chaque élève, sans répétition. Sur le site ou directement dans ÉcoleDirecte.',
        role: 'Projet personnel, développé de A à Z.',
        challenge: 'Un éditeur visuel de blocs (Rete.js) pour relier les phrases entre elles, et une extension de navigateur qui insère les appréciations directement dans ÉcoleDirecte, reliée au site par une API à jetons.',
        result: 'Comptes utilisateurs, abonnements en ligne avec Stripe (Laravel Cashier) et un espace d’administration.',
      },
      en: {
        context: 'A tool for teachers: build a tree of sentences once, then compose a personal report-card comment for each student in a few clicks, without repeating yourself. On the website or right inside ÉcoleDirecte, the school platform.',
        role: 'Side project, built from scratch.',
        challenge: 'A visual block editor (Rete.js) to link sentences together, and a browser extension that writes the comments straight into ÉcoleDirecte, connected to the site through a token-based API.',
        result: 'User accounts, online subscriptions with Stripe (Laravel Cashier) and an admin area.',
      },
    },

    {
      id: 'classio',
      title: { fr: 'Classio', en: 'Classio' },
      kind: { fr: 'Web · Gestion de classe · Projet perso', en: 'Web · Classroom management · Side project' },
      colors: ['#18c29c', '#073d31'],
      visual: { type: 'seats' },
      stack: ['Laravel 12', 'Livewire', 'Volt', 'Flux', 'Alpine.js', 'Tailwind CSS', 'Fabric.js', 'Fortify'],
      links: {},
      private: true,
      fr: {
        context: 'Une application pour les enseignants : classes, élèves, emploi du temps, plans de classe, appel et remarques pendant le cours.',
        role: 'Projet personnel, développé de A à Z.',
        challenge: 'Un éditeur de plan de classe en glisser-déposer (Fabric.js) et une gestion multi-établissements, avec des rôles administrateur et professeur.',
        result: 'Séances en direct avec appel et remarques, contenus de cours, réglages par professeur et double authentification.',
      },
      en: {
        context: 'An app for teachers: classes, students, timetable, seating plans, attendance and notes during class.',
        role: 'Side project, built from scratch.',
        challenge: 'A drag-and-drop seating plan editor (Fabric.js) and multi-school support with admin and teacher roles.',
        result: 'Live sessions with attendance and notes, lesson content, per-teacher settings and two-factor authentication.',
      },
    },

    {
      id: 'slashmod',
      title: { fr: 'Slash Mod', en: 'Slash Mod' },
      kind: { fr: 'Site web', en: 'Website' },
      colors: ['#2f6bff', '#0b1a44'],
      visual: { type: 'site', img: 'img/slash-mod.jpg' },
      stack: ['Tailwind CSS', 'Alpine.js'],
      links: { site: 'https://slash-mod.fr/' },
      fr: {
        context: 'Le site d’un groupe d’informatique qui crée des mods de jeux et propose ses services : design, développement serveur, graphisme.',
        role: '',
        challenge: '',
        result: 'En ligne sur slash-mod.fr, avec thème clair et sombre.',
      },
      en: {
        context: 'The website of a computer group that makes game mods and offers services: design, server development and graphics.',
        role: '',
        challenge: '',
        result: 'Live at slash-mod.fr, with light and dark themes.',
      },
    },
  ];

  /* ---------- Cartes de la galerie ---------- */
  const L = (window.I18N && I18N.lang) || 'fr';

  function media(p) {
    const v = p.visual || {};
    if (v.type === 'app') {
      return `<img class="pm__icon" src="${v.icon}" alt="" loading="lazy">
        <div class="pm__phones">${v.shots.map((s) => `<img src="${s}" alt="" loading="lazy">`).join('')}</div>`;
    }
    if (v.type === 'site') {
      return `<div class="pm__browser"><span class="pm__bar"><i></i><i></i><i></i></span><img src="${v.img}" alt="" loading="lazy"></div>`;
    }
    if (v.type === 'tree') {
      // arbre de phrases : une phrase d'ouverture, deux suites possibles, une conclusion
      const t = L === 'en'
        ? ['Lucas had an excellent term,', 'a model attitude in class.', 'work is careful and regular.', 'Keep it up!']
        : ['Lucas réalise un excellent trimestre,', 'avec une attitude exemplaire.', 'le travail est soigné et régulier.', 'Continue ainsi !'];
      return `<div class="pm__tree">
        <svg viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true">
          <path d="M120 62 C180 62 170 120 230 120"/><path d="M120 62 C180 62 170 196 230 196"/>
          <path d="M330 120 C360 120 340 62 372 62" class="is-on"/>
        </svg>
        <span class="pm__node pm__node--a">${t[0]}</span>
        <span class="pm__node pm__node--b is-on">${t[1]}</span>
        <span class="pm__node pm__node--c">${t[2]}</span>
        <span class="pm__node pm__node--d is-on">${t[3]}</span>
      </div>`;
    }
    if (v.type === 'seats') {
      // plan de classe : bureaux, présences (vert) et absences (rouge)
      const state = 'ppappppprppppapppppp';
      return `<div class="pm__room"><span class="pm__board"></span><div class="pm__desks">${
        [...state].map((s) => `<span class="pm__desk is-${s}"></span>`).join('')}</div></div>`;
    }
    return '';
  }

  const grid = document.querySelector('.grid');
  if (grid) {
    grid.innerHTML = window.PROJECTS.map((p) => `
      <article class="project" data-project="${p.id}" data-cursor="${L === 'en' ? 'Open project' : 'Voir le projet'}">
        <div class="project__media pm--${p.visual?.type || 'none'}" style="--c1:${p.colors[0]};--c2:${p.colors[1]}" data-flip-id="media-${p.id}">
          ${media(p)}
        </div>
        <div class="project__info">
          <h3><button class="project__open" type="button">${p.title[L]}</button></h3>
          <p>${p[L].context}</p>
          <span class="project__kind">${p.kind[L]}</span>
        </div>
      </article>`).join('');
    const total = document.querySelector('.projects__total');
    if (total) total.textContent = window.PROJECTS.length;
  }
})();
