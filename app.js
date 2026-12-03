const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const progress = document.querySelector('.scroll-progress');
const hero = document.querySelector('.hero');
const choices = [...document.querySelectorAll('[data-choice]')];
const topicLink = document.querySelector('[data-topic-link]');
const mailLink = document.querySelector('[data-mail]');
const contactTopic = document.querySelector('[data-contact-topic]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (menu && navigation) {
  document.body.classList.add('has-menu');

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('menu-open', open);
  }

  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
  navigation.addEventListener('click', (event) => {
    if (!event.target.closest('a')) return;
    setMenu(false);
    if (!menu.getClientRects().length) return;
    const target = document.querySelector(event.target.closest('a').hash);
    target?.setAttribute('tabindex', '-1');
    target?.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    setMenu(false);
    menu.focus();
  });
  function closeOutsideMenu(event) {
    if (!navigation.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  }

  document.addEventListener('click', closeOutsideMenu);
  document.addEventListener('focusin', closeOutsideMenu);
}

if (choices.length) {
  const tabs = document.querySelector('.decision-choices');
  const label = tabs.querySelector('.board-label');
  const tabList = document.createElement('div');
  label.id = 'scenario-label';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-labelledby', label.id);
  tabList.setAttribute('aria-orientation', 'vertical');
  tabs.append(tabList);

  const scenarios = choices.map((choice) => {
    const scenario = document.getElementById(choice.dataset.choice);
    tabList.append(choice);
    choice.id = 'choice-' + scenario.id;
    choice.setAttribute('role', 'tab');
    choice.setAttribute('aria-controls', scenario.id);
    scenario.setAttribute('role', 'tabpanel');
    scenario.setAttribute('aria-labelledby', choice.id);
    scenario.tabIndex = 0;
    return scenario;
  });

  function select(index, focus = false) {
    choices.forEach((choice, current) => {
      const active = current === index;
      choice.setAttribute('aria-selected', String(active));
      choice.tabIndex = active ? 0 : -1;
      scenarios[current].hidden = !active;
      scenarios[current].classList.toggle('scenario-active', active);
    });
    topicLink.dataset.subject = scenarios[index].dataset.subject;
    if (focus) choices[index].focus();
  }

  choices.forEach((choice, index) => {
    choice.addEventListener('click', (event) => {
      event.preventDefault();
      select(index, true);
    });
    choice.addEventListener('keydown', (event) => {
      const shortcuts = {
        ArrowDown: (index + 1) % choices.length,
        ArrowUp: (index + choices.length - 1) % choices.length,
        Home: 0,
        End: choices.length - 1,
        ' ': index
      };
      if (!Object.hasOwn(shortcuts, event.key)) return;
      event.preventDefault();
      select(shortcuts[event.key], true);
    });
  });

  function selectFromHash() {
    const index = scenarios.findIndex((scenario) => '#' + scenario.id === location.hash);
    if (index >= 0) select(index);
  }

  select(0);
  selectFromHash();
  window.addEventListener('hashchange', selectFromHash);

  topicLink.addEventListener('click', () => {
    const subject = topicLink.dataset.subject;
    const body = 'Guten Tag Frau Mackert,\n\nich würde gerne über unser SAP-Vorhaben sprechen.\n\nAusgangslage: ' + subject + '\nZiel oder Frist: \n\nMit freundlichen Grüßen';
    mailLink.href = 'mailto:sandra@mackert-advisory.de?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    contactTopic.textContent = 'Vorausgewähltes Thema: ' + subject;
    contactTopic.hidden = false;
  });
}

if (progress) {
  let frame;
  function paintProgress() {
    const remaining = document.documentElement.scrollHeight - window.innerHeight;
    const proportion = remaining > 0 ? Math.min(1, Math.max(0, window.scrollY / remaining)) : 0;
    progress.style.setProperty('--scroll', proportion);
    if (hero) {
      const shift = reducedMotion.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * .64)));
      hero.style.setProperty('--hero-scroll', shift);
    }
  }
  function queueProgress() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paintProgress);
  }
  window.addEventListener('scroll', queueProgress, { passive: true });
  window.addEventListener('resize', queueProgress);
  window.addEventListener('load', queueProgress);
  reducedMotion.addEventListener('change', queueProgress);
  document.addEventListener('toggle', queueProgress, true);
  paintProgress();
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      target.classList.add('revealed');
      observer.unobserve(target);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach((section) => observer.observe(section));
}
