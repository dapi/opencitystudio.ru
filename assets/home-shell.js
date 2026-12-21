(() => {
  const tabs = [...document.querySelectorAll("[data-home-tab]")];
  const panels = [...document.querySelectorAll("[data-home-panel]")];
  const route = document.querySelector("[data-home-route]");
  const routes = {
    issues: "OC://PUBLIC/ISSUES",
    city: "OC://PUBLIC/CITY",
    characters: "OC://PUBLIC/DOSSIERS",
    studio: "OC://PUBLIC/STUDIO",
    archive: "OC://PUBLIC/ARCHIVE",
  };
  const paths = {
    issues: "/",
    city: "/city/",
    characters: "/characters/",
    studio: "/studio/",
    archive: "/archive/",
  };
  let revealTransition = null;
  if (!tabs.length || !panels.length) return;

  addEventListener("pagereveal", (event) => {
    const transition = event.viewTransition;
    if (!transition) return;
    revealTransition = transition;
    transition.finished.then(
      () => { if (revealTransition === transition) revealTransition = null; },
      () => { if (revealTransition === transition) revealTransition = null; },
    );
  });

  const activate = (name, focus = false) => {
    tabs.forEach((tab) => {
      const active = tab.dataset.homeTab === name;
      tab.setAttribute("aria-selected", String(active));
      if (active) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    });
    panels.forEach((panel) => {
      const active = panel.dataset.homePanel === name;
      panel.classList.toggle("is-active", active);
      panel.setAttribute("aria-hidden", String(!active));
    });
    if (route) route.textContent = routes[name] || routes.issues;
  };

  const render = (name, focus = false) => {
    const update = () => activate(name, focus);
    const activeTransition = revealTransition || document.activeViewTransition;
    if (activeTransition) {
      activeTransition.skipTransition();
      revealTransition = null;
      update();
    }
    else if (document.startViewTransition) {
      document.startViewTransition(update);
    }
    else update();
  };

  const navigate = (name, focus = false) => {
    render(name, focus);
    history.pushState({ homeShell: true, homeTab: name }, "", paths[name]);
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const name = tab.dataset.homeTab;
      navigate(name);
    });
    tab.addEventListener("keydown", (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      const name = tabs[next].dataset.homeTab;
      navigate(name, true);
    });
  });

  const legacyPanel = location.hash.match(/^#home-panel-([a-z]+)$/)?.[1];
  const requestedPanel = tabs.some((tab) => tab.dataset.homeTab === legacyPanel)
    ? legacyPanel
    : "issues";
  const initialPanel = requestedPanel;
  activate(initialPanel);
  history.replaceState(
    { homeShell: true, homeTab: initialPanel },
    "",
    paths[initialPanel],
  );
  addEventListener("popstate", (event) => {
    const name = event.state?.homeShell ? event.state.homeTab : "issues";
    render(tabs.some((tab) => tab.dataset.homeTab === name) ? name : "issues");
  });
})();
