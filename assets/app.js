const {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback
} = React;
const CFG = window.villaConfig;

/* ------------------------------------------------------------------ utils */
const wa = text => `https://wa.me/${CFG.contact.whatsappIntl}?text=${encodeURIComponent(text)}`;
const tel = `tel:${CFG.contact.tel}`;
const fallbackFor = (e, url) => {
  if (e && e.currentTarget && url && e.currentTarget.src !== url) {
    e.currentTarget.src = url;
  }
};

/* add-ons: shared helpers used by the add-ons section, the booking form and the
   WhatsApp deep links, so a selection always reaches the message intact. */
const addonItems = () => CFG.addons && Array.isArray(CFG.addons.items) ? CFG.addons.items : [];
const addonNames = ids => addonItems().filter(a => ids.indexOf(a.id) > -1).map(a => a.t);
const addonPriceLabel = a => {
  if (a && a.demoPrice) return a.demoPrice;
  if (a && a.price) return a.price;
  return CFG.addons && CFG.addons.quoteLabel || "Quoted on WhatsApp";
};
const addonsWaText = (ids, opener) => {
  const names = addonNames(ids);
  const lines = [opener || "Hi, I'd like to ask about these optional add-ons at Nature Side Villa, Karjat:", ""];
  names.forEach(n => lines.push("- " + n));
  lines.push("", "Please confirm what is available for my dates and share the price.");
  lines.push("(Sent from naturesidevilla.in)");
  return wa(lines.join("\n"));
};
const amenityListFor = villa => {
  const all = Array.isArray(CFG.amenities) ? CFG.amenities : [];
  const ids = villa && Array.isArray(villa.amenityIds) ? villa.amenityIds : [];
  if (!ids.length) return all.slice(0, 8);
  const picked = all.filter(a => ids.indexOf(a.id) > -1);
  return picked.length ? picked : all.slice(0, 8);
};
function useReveal() {
  useEffect(() => {
    const SEL = '.rv, .rv-h, .wipe';
    const nodes = Array.from(document.querySelectorAll(SEL));
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(n => n.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08
    });
    nodes.forEach(n => io.observe(n));

    /* safety net: anything the observer misses (nodes mounted later, or a
       scroll that outruns the callback) is revealed once it is on screen */
    const sweep = () => {
      document.querySelectorAll(SEL).forEach(n => {
        if (n.classList.contains('in')) return;
        const r = n.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.94) n.classList.add('in');
      });
    };
    const t = setInterval(sweep, 350);
    window.addEventListener('scroll', sweep, {
      passive: true
    });
    window.addEventListener('resize', sweep);
    const stop = setTimeout(() => {
      clearInterval(t);
    }, 90000);
    return () => {
      io.disconnect();
      clearInterval(t);
      clearTimeout(stop);
      window.removeEventListener('scroll', sweep);
      window.removeEventListener('resize', sweep);
    };
  }, []);
}
function useParallax() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight;
      document.querySelectorAll('[data-parallax]').forEach(node => {
        const speed = parseFloat(node.dataset.parallax) || 0.08;
        const r = node.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) return;
        const center = r.top + r.height / 2 - vh / 2;
        node.style.transform = `translate3d(0,${(-center * speed).toFixed(2)}px,0)`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', onScroll, {
      passive: true
    });
    window.addEventListener('resize', onScroll, {
      passive: true
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}
function useScrollProgress() {
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      document.documentElement.style.setProperty('--sp', p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', onScroll, {
      passive: true
    });
    window.addEventListener('resize', onScroll, {
      passive: true
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}

/* ------------------------------------------------------------------ header */
function Header() {
  const [solid, setSolid] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [pill, setPill] = useState({
    on: false,
    left: 0,
    width: 0
  });
  const [open, setOpen] = useState(false);
  const navRef = useRef(null);
  const linkRefs = useRef({});
  const sheetRef = useRef(null);
  const toggleRef = useRef(null);
  const sheetLinkRefs = useRef([]);
  const restoreRef = useRef(null);

  /* which file this is. set by the page itself before the bundle runs,
     so the nav can mark the real current page instead of a scroll spy. */
  const page = window.__PAGE__ || 'home';

  /* four destinations, four real files. no #section hrefs in the nav. */
  const NAV = [{
    id: 'villas',
    label: 'Villas',
    href: 'villas.html'
  }, {
    id: 'offers',
    label: 'Offers',
    href: 'offers.html'
  }, {
    id: 'experiences',
    label: 'Experiences',
    href: 'experiences.html'
  }, {
    id: 'visit',
    label: 'Visit',
    href: 'visit.html'
  }];
  const activeId = NAV.some(n => n.id === page) ? page : '';
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, {
      passive: true
    });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* one pill, eased between the hovered link and the current page */
  useEffect(() => {
    const place = () => {
      const nav = navRef.current;
      const key = hovered || activeId;
      const el = key ? linkRefs.current[key] : null;
      if (!nav || !el || nav.offsetWidth === 0 || el.offsetWidth === 0) {
        setPill(p => p.on ? {
          ...p,
          on: false
        } : p);
        return;
      }
      setPill({
        on: true,
        left: el.offsetLeft,
        width: el.offsetWidth
      });
    };
    place();
    const t = setTimeout(place, 200); // webfont swap
    window.addEventListener('resize', place);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', place);
    };
  }, [hovered, activeId]);
  const closeDrawer = useCallback(() => {
    setOpen(false);
    /* the burger is the only way in, so it is always the way back out */
    const back = toggleRef.current || restoreRef.current;
    if (back && back.focus) back.focus({
      preventScroll: true
    });
  }, []);

  /* the drawer: Escape closes and returns focus to the burger, the scrim
     closes it, growing past the breakpoint closes it, Tab stays inside it,
     and the page behind is locked while it is open */
  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const prevOverflow = document.body.style.overflow;
    restoreRef.current = document.activeElement;
    const focusables = () => sheet ? Array.prototype.slice.call(sheet.querySelectorAll('a[href], button:not([disabled])')) : [];
    const onKey = e => {
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        setOpen(false);
        const back = toggleRef.current || restoreRef.current;
        if (back && back.focus) back.focus({
          preventScroll: true
        });
        return;
      }
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    document.body.classList.add('nav-open');
    document.addEventListener('keydown', onKey);
    const mq = window.matchMedia('(min-width: 900px)');
    const onMq = ev => {
      if (ev.matches) setOpen(false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onMq);

    /* focus moves in on the first frame the drawer is on screen; the retries
       only exist for the frame where the sheet is still being un-hidden */
    let tries = 0;
    let raf = 0;
    const grab = () => {
      const f = focusables();
      if (f.length && !sheet.contains(document.activeElement)) {
        f[0].focus({
          preventScroll: true
        });
      }
      if (tries++ < 6 && !sheet.contains(document.activeElement)) {
        raf = requestAnimationFrame(grab);
      }
    };
    raf = requestAnimationFrame(grab);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      document.body.classList.remove('nav-open');
      if (mq.removeEventListener) mq.removeEventListener('change', onMq);
    };
  }, [open]);

  /* the drawer must never come back already open: leaving a page while the
     menu is out parks the open state in the back-forward cache, so hitting
     "back" used to restore a page showing a close X over a drawer that was
     no longer on screen. force it shut on restore and on hash changes. */
  useEffect(() => {
    const shut = () => setOpen(false);
    window.addEventListener('pageshow', shut);
    window.addEventListener('hashchange', shut);
    return () => {
      window.removeEventListener('pageshow', shut);
      window.removeEventListener('hashchange', shut);
    };
  }, []);
  return /*#__PURE__*/React.createElement("header", {
    className: `site-head text-ink ${solid ? 'solid' : ''}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap flex items-center justify-between gap-2 sm:gap-3",
    style: {
      height: 'var(--nav-h)'
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "index.html",
    "aria-label": "Nature Side Resort, home",
    className: "flex items-center gap-2.5 group text-left shrink-0"
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/logo-mark.png",
    alt: "Nature Side Resort logo",
    width: "180",
    height: "96",
    decoding: "async",
    className: "brand-logo shrink-0"
  }), /*#__PURE__*/React.createElement("span", {
    className: "leading-tight"
  }, /*#__PURE__*/React.createElement("span", {
    className: "block brand-word text-[.78rem] sm:text-[.86rem] tracking-[.2em] uppercase"
  }, "Nature Side"), /*#__PURE__*/React.createElement("span", {
    className: "block brand-sub text-[.55rem] tracking-[.28em] uppercase text-ink/55"
  }, "Villa \xB7 Karjat"))), /*#__PURE__*/React.createElement("nav", {
    ref: navRef,
    onMouseLeave: () => setHovered(null),
    className: "nav-desktop nav-palette",
    "aria-label": "Pages"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    className: `nav-pill ${pill.on ? 'on' : ''}`,
    style: {
      width: pill.width + 'px',
      transform: `translate3d(${pill.left}px,0,0)`
    }
  }), NAV.map(n => /*#__PURE__*/React.createElement("a", {
    key: n.id,
    ref: el => {
      linkRefs.current[n.id] = el;
    },
    href: n.href,
    onMouseEnter: () => setHovered(n.id),
    onFocus: () => setHovered(n.id),
    onBlur: () => setHovered(null),
    "aria-current": activeId === n.id ? 'page' : undefined,
    className: `head-link ${activeId === n.id ? 'is-active' : ''}`
  }, n.label))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 shrink-0"
  }, /*#__PURE__*/React.createElement("a", {
    href: tel,
    className: "inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-[.68rem] sm:text-[.72rem] tracking-[.16em] uppercase bg-ink text-ivory hover:bg-inksoft transition-colors duration-500"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "13",
    height: "13",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.1",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"
  })), /*#__PURE__*/React.createElement("span", {
    className: "hidden sm:inline"
  }, "Call Owner"), /*#__PURE__*/React.createElement("span", {
    className: "sm:hidden"
  }, "Call")), /*#__PURE__*/React.createElement("button", {
    ref: toggleRef,
    type: "button",
    className: "nav-toggle",
    "aria-label": open ? 'Close navigation menu' : 'Open navigation menu',
    "aria-expanded": open ? 'true' : 'false',
    "aria-controls": "site-nav-sheet",
    onClick: () => setOpen(o => !o)
  }, /*#__PURE__*/React.createElement("span", {
    className: "bars",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null), /*#__PURE__*/React.createElement("span", null))))), /*#__PURE__*/React.createElement("div", {
    className: "nav-scrim",
    "data-open": open ? 'true' : 'false',
    "aria-hidden": "true",
    onClick: closeDrawer
  }), /*#__PURE__*/React.createElement("div", {
    ref: sheetRef,
    id: "site-nav-sheet",
    className: "nav-sheet",
    "data-open": open ? 'true' : 'false',
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "Site navigation",
    "aria-hidden": open ? 'false' : 'true'
  }, /*#__PURE__*/React.createElement("div", {
    className: "nav-sheet-top"
  }, /*#__PURE__*/React.createElement("span", {
    className: "flex items-center gap-2.5"
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/logo-mark.png",
    alt: "",
    width: "180",
    height: "96",
    decoding: "async",
    className: "brand-logo brand-logo-sheet shrink-0"
  }), /*#__PURE__*/React.createElement("span", {
    className: "leading-tight"
  }, /*#__PURE__*/React.createElement("span", {
    className: "block text-[.74rem] tracking-[.2em] uppercase"
  }, "Nature Side"), /*#__PURE__*/React.createElement("span", {
    className: "block text-[.52rem] tracking-[.26em] uppercase text-ink/55"
  }, "Villa \xB7 Karjat"))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: closeDrawer,
    "aria-label": "Close navigation menu",
    className: "grid place-items-center w-9 h-9 rounded-full border border-ink/20 text-ink hover:bg-white/70 transition-colors"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "13",
    height: "13",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M5 5l14 14M19 5L5 19"
  })))), /*#__PURE__*/React.createElement("nav", {
    "aria-label": "Pages"
  }, /*#__PURE__*/React.createElement("ul", {
    className: "nav-sheet-list"
  }, NAV.map((n, i) => /*#__PURE__*/React.createElement("li", {
    key: n.id
  }, /*#__PURE__*/React.createElement("a", {
    ref: el => {
      sheetLinkRefs.current[i] = el;
    },
    href: n.href,
    onClick: () => setOpen(false),
    "aria-current": activeId === n.id ? 'page' : undefined,
    className: `nav-sheet-link ${activeId === n.id ? 'is-active' : ''}`
  }, /*#__PURE__*/React.createElement("span", null, n.label), /*#__PURE__*/React.createElement("span", {
    className: "idx",
    "aria-hidden": "true"
  }, String(i + 1).padStart(2, '0'))))))), /*#__PURE__*/React.createElement("div", {
    className: "nav-sheet-foot"
  }, /*#__PURE__*/React.createElement("a", {
    href: wa('Hi, I would like to check availability at Nature Side Villa, Karjat.'),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[.7rem] tracking-[.16em] uppercase bg-ink text-ivory hover:bg-inksoft transition-colors duration-500"
  }, "WhatsApp the owner"), /*#__PURE__*/React.createElement("a", {
    href: tel,
    className: "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[.7rem] tracking-[.16em] uppercase border border-ink/20 text-ink hover:bg-white/60 transition-colors duration-500"
  }, "Call ", CFG.contact.display || 'the owner'))));
}

/* ------------------------------------------------------------------ hero
   No video here. The wordmark sits on a layer BEHIND the villa frame and
   rises out from behind it as you scroll, so the image stays the hero and
   the type becomes the thing that moves. Everything is driven by --p, a
   0-1 scroll progress value set on .hero-stage, so it is one rAF per frame
   and no library involved. */
function Hero() {
  const stageRef = useRef(null);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      el.style.setProperty('--p', Math.min(1, Math.max(0, -rect.top / total)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', onScroll, {
      passive: true
    });
    window.addEventListener('resize', onScroll, {
      passive: true
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return /*#__PURE__*/React.createElement("section", {
    ref: stageRef,
    className: "hero-stage grain",
    "aria-label": "Nature Side Villa, Karjat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-sticky"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-glow"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pedestal"
  }), /*#__PURE__*/React.createElement("div", {
    className: "pedestal-ring"
  }), /*#__PURE__*/React.createElement("div", {
    className: "hero-type"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-type-inner"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-ink/55 mb-3 sm:mb-5"
  }, CFG.brand.kicker), /*#__PURE__*/React.createElement("h1", {
    className: "serif hero-wordmark text-ink"
  }, /*#__PURE__*/React.createElement("span", {
    className: "italic font-light"
  }, "Nature Side"), /*#__PURE__*/React.createElement("span", {
    className: "font-medium"
  }, "Villa")), /*#__PURE__*/React.createElement("p", {
    className: "hero-sub mt-3 sm:mt-4 text-[.58rem] sm:text-[.7rem] tracking-[.42em] uppercase text-ink/55 relative z-[2]"
  }, "Savele Village \xB7 Karjat"))), /*#__PURE__*/React.createElement("div", {
    className: "hero-frame"
  }, /*#__PURE__*/React.createElement("img", {
    src: CFG.hero.posterUrl,
    alt: "A private villa pool in the hills near Karjat",
    className: "hero-layer",
    style: {
      transform: 'scale(calc(1 + var(--p) * .09))'
    },
    onError: e => fallbackFor(e, CFG.hero.posterFallback)
  }), /*#__PURE__*/React.createElement("span", {
    className: "hero-chip",
    style: {
      left: 'clamp(.7rem,2.4vw,1.3rem)',
      top: 'clamp(.7rem,2.4vw,1.3rem)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-[#b48a4a]"
  }), " 6 private villas"), /*#__PURE__*/React.createElement("span", {
    className: "hero-chip",
    style: {
      right: 'clamp(.7rem,2.4vw,1.3rem)',
      top: 'clamp(.7rem,2.4vw,1.3rem)'
    }
  }, "Pool \xB7 Jacuzzi \xB7 Bonfire"), /*#__PURE__*/React.createElement("figcaption", {
    className: "hero-cap"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-2 rounded-full bg-black/25 backdrop-blur-md px-3.5 py-1.5 text-[.6rem] tracking-[.22em] uppercase border border-white/20"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-[#d9c39c] animate-pulse"
  }), CFG.hero.captionLine))), /*#__PURE__*/React.createElement("div", {
    className: "hero-hud"
  }, /*#__PURE__*/React.createElement("span", {
    className: "scroll-cue"
  }, /*#__PURE__*/React.createElement("span", {
    className: "scroll-line"
  }), "Scroll", /*#__PURE__*/React.createElement("span", {
    className: "scroll-line"
  })))));
}

/* ------------------------------------------------------------------ marquee */
function Marquee() {
  const words = CFG.hero.stats.concat(["Karjat", "No broker race", "Zero shared leads"]);
  const row = words.map((w, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: "inline-flex items-center gap-6 sm:gap-10 px-6 sm:px-10 serif text-[1.15rem] sm:text-[1.9rem] text-ink/70 whitespace-nowrap"
  }, w, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-gold/70"
  })));
  return /*#__PURE__*/React.createElement("div", {
    className: "relative overflow-hidden border-y border-ink/10 py-4 sm:py-6 bg-sand/50"
  }, /*#__PURE__*/React.createElement("div", {
    className: "marquee"
  }, row, row));
}

/* ---------------------------------------------------------------- estate */
function Estate() {
  return /*#__PURE__*/React.createElement("section", {
    id: "estate",
    className: "relative py-[clamp(4.5rem,11vw,9rem)] bg-ivory overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap grid lg:grid-cols-12 gap-[clamp(2rem,5vw,4.5rem)] items-start"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-5 lg:sticky lg:top-24"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-5 rv"
  }, CFG.story.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2.1rem,5.2vw,4rem)] leading-[1.02] rv-h",
    "data-d": "1"
  }, CFG.story.heading), /*#__PURE__*/React.createElement("div", {
    className: "mt-7 space-y-5 text-[.95rem] sm:text-[1rem] leading-relaxed text-ink/72 max-w-[46ch] rv",
    "data-d": "2"
  }, CFG.story.paragraphs.map((p, i) => /*#__PURE__*/React.createElement("p", {
    key: i
  }, p))), /*#__PURE__*/React.createElement("div", {
    className: "mt-9 grid grid-cols-3 gap-3 rv",
    "data-d": "3"
  }, CFG.story.stats.map((s, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "border-t border-ink/15 pt-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "serif text-[clamp(1.4rem,3.4vw,2rem)] leading-none"
  }, s.k), /*#__PURE__*/React.createElement("div", {
    className: "mt-1.5 text-[.62rem] tracking-[.14em] uppercase text-moss"
  }, s.v))))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-5"
  }, /*#__PURE__*/React.createElement("figure", {
    className: "rv wipe col-span-2 overflow-hidden rounded-[18px] relative group"
  }, /*#__PURE__*/React.createElement("img", {
    src: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1400&q=72",
    alt: "Infinity pool looking out over the hills at Nature Side Villa",
    loading: "lazy",
    className: "img-zoom w-full h-[clamp(220px,40vw,420px)] object-cover",
    onError: e => fallbackFor(e, CFG.villaFallback)
  })), /*#__PURE__*/React.createElement("figure", {
    className: "rv wipe overflow-hidden rounded-[18px] mt-0 sm:mt-8",
    "data-d": "1"
  }, /*#__PURE__*/React.createElement("img", {
    src: "https://images.unsplash.com/photo-1615880484746-a134be9a6ecf?auto=format&fit=crop&w=1000&q=70",
    alt: "Wooden veranda with seating at golden hour",
    loading: "lazy",
    className: "w-full h-[clamp(180px,26vw,300px)] object-cover",
    onError: e => fallbackFor(e, CFG.villaFallback)
  })), /*#__PURE__*/React.createElement("figure", {
    className: "rv wipe overflow-hidden rounded-[18px] sm:-mt-8",
    "data-d": "2"
  }, /*#__PURE__*/React.createElement("img", {
    src: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1000&q=70",
    alt: "Bedroom opening onto a deck with a view of the hills",
    loading: "lazy",
    className: "w-full h-[clamp(180px,26vw,300px)] object-cover",
    onError: e => fallbackFor(e, CFG.villaFallback)
  })), /*#__PURE__*/React.createElement("div", {
    className: "rv col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink/12 pt-5 text-[.6rem] tracking-[.18em] uppercase text-moss",
    "data-d": "3"
  }, /*#__PURE__*/React.createElement("span", null, "Pool in every villa"), /*#__PURE__*/React.createElement("span", {
    className: "w-1 h-1 rounded-full bg-gold/60"
  }), /*#__PURE__*/React.createElement("span", null, "Owners living on site"), /*#__PURE__*/React.createElement("span", {
    className: "w-1 h-1 rounded-full bg-gold/60"
  }), /*#__PURE__*/React.createElement("span", null, "Savele Village \xB7 Karjat 410201")))));
}

/* ------------------------------------------------------- what's included
   Section #3 of the page and the first big moment after the estate. One 3D
   carousel, three categories, each card leads with a photo. Wording comes
   from CFG.amenities (single source of truth); CFG.included only decides
   which amenity ids sit in which category. Autoplays, stops while you hover
   or touch it, picks straight back up when you leave. */
const cmod = (n, m) => (n % m + m) % m;
function carouselPos(diff) {
  if (diff === 0) return {
    x: 0,
    z: 0,
    ry: 0,
    s: 1,
    o: 1,
    zIndex: 40
  };
  if (diff === 1) return {
    x: 72,
    z: -110,
    ry: -27,
    s: .84,
    o: .68,
    zIndex: 30
  };
  if (diff === -1) return {
    x: -72,
    z: -110,
    ry: 27,
    s: .84,
    o: .68,
    zIndex: 30
  };
  if (diff === 2) return {
    x: 128,
    z: -260,
    ry: -40,
    s: .7,
    o: .3,
    zIndex: 20
  };
  if (diff === -2) return {
    x: -128,
    z: -260,
    ry: 40,
    s: .7,
    o: .3,
    zIndex: 20
  };
  return {
    x: diff > 0 ? 170 : -170,
    z: -340,
    ry: 0,
    s: .64,
    o: 0,
    zIndex: 10
  };
}
function Included() {
  const D = CFG.included;
  const groups = D.groups.map(g => ({
    ...g,
    items: g.ids.map(id => CFG.amenities.find(a => a.id === id)).filter(Boolean)
  }));
  const n = groups.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || paused || n < 2) return;
    const id = setInterval(() => setI(v => cmod(v + 1, n)), 5200);
    return () => clearInterval(id);
  }, [n, paused]);
  const go = k => setI(cmod(k, n));
  return /*#__PURE__*/React.createElement("section", {
    id: "included",
    className: "py-[clamp(3.8rem,9vw,7rem)] bg-ink text-ivory relative overflow-hidden",
    "aria-roledescription": "carousel",
    "aria-label": "What's included"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 opacity-50 pointer-events-none",
    style: {
      backgroundImage: 'radial-gradient(58% 48% at 78% 0%, #3c4f43 0%, transparent 68%), radial-gradient(46% 40% at 8% 100%, #2c3b33 0%, transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end justify-between gap-5 mb-8 sm:mb-12"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-[30ch]"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-goldsoft mb-4 rv"
  }, D.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2rem,4.8vw,3.5rem)] leading-[1.03] rv-h",
    "data-d": "1"
  }, D.headingLine1 && /*#__PURE__*/React.createElement("span", {
    className: "block italic font-light"
  }, D.headingLine1), /*#__PURE__*/React.createElement("span", {
    className: "block font-medium"
  }, D.headingLine2))), /*#__PURE__*/React.createElement("p", {
    className: "max-w-[36ch] text-[.9rem] leading-relaxed text-ivory/60 rv",
    "data-d": "2"
  }, D.intro)), /*#__PURE__*/React.createElement("div", {
    className: "cstage rv",
    style: {
      height: 'clamp(430px, 88vw, 470px)'
    },
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onTouchStart: () => setPaused(true),
    onTouchEnd: () => setPaused(false),
    onTouchCancel: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false)
  }, groups.map((g, idx) => {
    const p = carouselPos(cmod(idx - i, n));
    return /*#__PURE__*/React.createElement("article", {
      key: g.id,
      className: "i3d",
      "aria-hidden": idx !== i,
      style: {
        transform: `translateX(${p.x}px) translateZ(${p.z}px) rotateY(${p.ry}deg) scale(${p.s})`,
        opacity: p.o,
        zIndex: p.zIndex,
        pointerEvents: idx === i ? 'auto' : 'none'
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "inc-card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "inc-media"
    }, /*#__PURE__*/React.createElement("img", {
      src: g.img,
      alt: g.t,
      loading: "lazy",
      onError: e => fallbackFor(e, CFG.villaFallback)
    }), /*#__PURE__*/React.createElement("span", {
      className: "inc-num"
    }, "0", idx + 1, " / 0", n)), /*#__PURE__*/React.createElement("div", {
      className: "inc-body"
    }, /*#__PURE__*/React.createElement("h3", {
      className: "serif text-[clamp(1.35rem,3.4vw,1.9rem)] leading-tight text-ivory"
    }, g.t), /*#__PURE__*/React.createElement("p", {
      className: "mt-2 text-[.82rem] leading-relaxed text-ivory/60"
    }, g.d), /*#__PURE__*/React.createElement("ul", {
      className: "mt-4 space-y-1.5"
    }, g.items.map(a => /*#__PURE__*/React.createElement("li", {
      key: a.id,
      className: "inc-chip"
    }, /*#__PURE__*/React.createElement("i", null, "\u25C6"), /*#__PURE__*/React.createElement("span", null, a.t)))))));
  })), /*#__PURE__*/React.createElement("div", {
    className: "mt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 text-goldsoft"
  }, groups.map((g, idx) => /*#__PURE__*/React.createElement("button", {
    key: g.id,
    type: "button",
    onClick: () => go(idx),
    "aria-label": `Show ${g.t}`,
    "aria-pressed": idx === i,
    className: `cdot ${idx === i ? 'on' : ''}`
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => go(i - 1),
    "aria-label": "Previous category",
    className: "grid place-items-center w-8 h-8 rounded-full border border-ivory/25 text-ivory/70 hover:border-goldsoft hover:text-goldsoft transition-colors duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "11",
    height: "11",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M15 5l-7 7 7 7"
  }))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: () => go(i + 1),
    "aria-label": "Next category",
    className: "grid place-items-center w-8 h-8 rounded-full border border-ivory/25 text-ivory/70 hover:border-goldsoft hover:text-goldsoft transition-colors duration-300"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "11",
    height: "11",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M9 5l7 7-7 7"
  }))))), /*#__PURE__*/React.createElement("a", {
    href: D.fixturesHref,
    className: "group inline-flex items-center gap-2.5 self-start rounded-full border border-ivory/25 px-5 py-2.5 text-[.62rem] tracking-[.16em] uppercase text-ivory/80 hover:bg-ivory hover:text-ink hover:border-ivory transition-colors duration-400"
  }, /*#__PURE__*/React.createElement("span", null, D.fixturesCta), /*#__PURE__*/React.createElement("svg", {
    className: "transition-transform duration-400 group-hover:translate-x-1",
    width: "11",
    height: "11",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M5 12h13M12 5l7 7-7 7"
  })))), /*#__PURE__*/React.createElement("p", {
    className: "mt-5 text-[.68rem] leading-relaxed text-ivory/40 max-w-[62ch]"
  }, D.note)));
}

/* -------------------------------------------------------------- fixtures */
function Fixtures() {
  const F = CFG.fixtures;
  if (!F || !Array.isArray(F.groups) || !F.groups.length) return null;
  return /*#__PURE__*/React.createElement("section", {
    id: "fixtures",
    className: "relative py-[clamp(3.5rem,9vw,7rem)] bg-gradient-to-b from-ivory via-sand/45 to-ivory overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end justify-between gap-5 mb-9 sm:mb-12"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-[34ch]"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-4 rv"
  }, F.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(1.9rem,4.6vw,3.4rem)] leading-[1.04] rv-h",
    "data-d": "1"
  }, F.heading)), /*#__PURE__*/React.createElement("div", {
    className: "max-w-[40ch] rv",
    "data-d": "2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[.9rem] leading-relaxed text-ink/62"
  }, F.intro), /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap gap-2 mt-4"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#fixtures",
    className: "rounded-full border border-ink/20 px-3.5 py-1.5 text-[.58rem] tracking-[.16em] uppercase text-ink/70 hover:bg-ink hover:text-ivory hover:border-ink transition-colors duration-300"
  }, "Villa fixtures"), /*#__PURE__*/React.createElement("a", {
    href: "#addons",
    className: "rounded-full border border-ink/20 px-3.5 py-1.5 text-[.58rem] tracking-[.16em] uppercase text-ink/70 hover:bg-ink hover:text-ivory hover:border-ink transition-colors duration-300"
  }, "Optional add-ons"), /*#__PURE__*/React.createElement("a", {
    href: "#villas",
    className: "rounded-full border border-ink/20 px-3.5 py-1.5 text-[.58rem] tracking-[.16em] uppercase text-ink/70 hover:bg-ink hover:text-ivory hover:border-ink transition-colors duration-300"
  }, "Back to the villas")))), /*#__PURE__*/React.createElement("div", {
    className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
  }, F.groups.map((g, i) => /*#__PURE__*/React.createElement("div", {
    key: g.id || i,
    className: "rv rounded-2xl bg-white/75 backdrop-blur-sm border border-ink/10 p-5 sm:p-6 hover:border-gold/45 hover:bg-white transition-colors duration-500",
    "data-d": String(i % 3 + 1)
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2.5 mb-4"
  }, /*#__PURE__*/React.createElement("span", {
    className: "grid place-items-center w-8 h-8 rounded-full bg-ink text-ivory serif text-[.92rem] leading-none shrink-0"
  }, g.icon), /*#__PURE__*/React.createElement("h3", {
    className: "text-[.7rem] tracking-[.16em] uppercase leading-tight"
  }, g.t)), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-[.4rem]"
  }, (g.items || []).map((it, j) => /*#__PURE__*/React.createElement("li", {
    key: j,
    className: "flex gap-2 text-[.81rem] leading-snug text-ink/70"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gold shrink-0 text-[.55rem] mt-[.28rem]"
  }, "\u25C6"), /*#__PURE__*/React.createElement("span", {
    className: "min-w-0"
  }, it))))))), /*#__PURE__*/React.createElement("div", {
    className: "mt-7 sm:mt-9 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-ink/12 pt-5 rv"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[.8rem] leading-relaxed text-ink/60 max-w-[52ch]"
  }, F.footnote), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'm checking whether a specific fixture is available at Nature Side Villa, Karjat:"),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "shrink-0 inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-2.5 text-[.64rem] tracking-[.16em] uppercase hover:bg-ink hover:text-ivory transition-colors duration-400"
  }, "Ask about a fixture \u2192")), F.demoNote ? /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-[.68rem] leading-relaxed text-ink/40 max-w-[64ch]"
  }, F.demoNote) : null));
}

/* --------------------------------------------------------------- add-ons */
function Addons({
  selected,
  onToggle,
  onClear
}) {
  const A = CFG.addons;
  if (!A || !Array.isArray(A.items) || !A.items.length) return null;
  const count = selected.length;
  return /*#__PURE__*/React.createElement("section", {
    id: "addons",
    className: "relative py-[clamp(3.5rem,9vw,7rem)] bg-sand/45 border-y border-ink/10 overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 opacity-[.5] pointer-events-none",
    style: {
      backgroundImage: 'radial-gradient(55% 45% at 85% 0%, rgba(217,195,156,.55) 0%, transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end justify-between gap-5 mb-8 sm:mb-11"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-[36ch]"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-4 rv"
  }, A.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(1.9rem,4.6vw,3.4rem)] leading-[1.04] rv-h",
    "data-d": "1"
  }, A.heading)), /*#__PURE__*/React.createElement("p", {
    className: "max-w-[40ch] text-[.9rem] leading-relaxed text-ink/62 rv",
    "data-d": "2"
  }, A.intro)), /*#__PURE__*/React.createElement("div", {
    className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
  }, A.items.map((a, i) => {
    const on = selected.indexOf(a.id) > -1;
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      key: a.id,
      onClick: () => onToggle(a.id),
      "aria-pressed": on,
      className: `text-left rounded-2xl border p-4 sm:p-5 transition-all duration-400 rv
                        ${on ? 'border-gold bg-white shadow-[0_26px_50px_-38px_rgba(169,127,63,.95)]' : 'border-ink/12 bg-white/60 hover:border-ink/30 hover:bg-white'}`,
      "data-d": String(i % 3 + 1)
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-start justify-between gap-3"
    }, /*#__PURE__*/React.createElement("span", {
      className: `text-[.56rem] tracking-[.18em] uppercase ${on ? 'text-gold' : 'text-moss'}`
    }, a.tag), /*#__PURE__*/React.createElement("span", {
      className: `grid place-items-center w-6 h-6 rounded-full border shrink-0 text-[.6rem] transition-colors duration-300
                    ${on ? 'bg-gold border-gold text-white' : 'border-ink/22 text-transparent'}`
    }, "\u2713")), /*#__PURE__*/React.createElement("h3", {
      className: "serif text-[1.13rem] leading-tight mt-2.5"
    }, a.t), /*#__PURE__*/React.createElement("p", {
      className: "mt-1.5 text-[.79rem] leading-relaxed text-ink/62"
    }, a.d), /*#__PURE__*/React.createElement("div", {
      className: "mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[.76rem] tracking-wide"
    }, addonPriceLabel(a)), !a.quoteOnly && a.demoPrice ? /*#__PURE__*/React.createElement("span", {
      className: "text-[.56rem] tracking-[.16em] uppercase text-ink/38 border border-ink/15 rounded-full px-2 py-[.15rem]"
    }, A.demoPriceLabel) : /*#__PURE__*/React.createElement("span", {
      className: "text-[.56rem] tracking-[.16em] uppercase text-ink/38"
    }, "request quote")));
  })), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 sm:mt-8 rounded-2xl border border-ink/12 bg-white/70 backdrop-blur p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-w-0"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[.86rem] leading-snug"
  }, count ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "serif text-[1.15rem]"
  }, count), " ", /*#__PURE__*/React.createElement("span", {
    className: "text-ink/60"
  }, A.selectedLabel, ": "), /*#__PURE__*/React.createElement("span", {
    className: "text-ink/85"
  }, addonNames(selected).join(", "))) : /*#__PURE__*/React.createElement("span", {
    className: "text-ink/55"
  }, A.emptyHint)), A.demoNote ? /*#__PURE__*/React.createElement("p", {
    className: "mt-1.5 text-[.66rem] leading-relaxed text-ink/42 max-w-[62ch]"
  }, A.demoNote) : null), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2 shrink-0 self-start sm:self-auto"
  }, count > 0 && /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClear,
    className: "rounded-full border border-ink/20 px-4 py-2.5 text-[.62rem] tracking-[.16em] uppercase text-ink/60 hover:border-ink hover:text-ink transition-colors duration-300"
  }, A.clearLabel), /*#__PURE__*/React.createElement("a", {
    href: count ? addonsWaText(selected) : wa("Hi, I'd like to ask about the optional add-ons at Nature Side Villa, Karjat."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: `rounded-full px-5 py-2.5 text-[.62rem] tracking-[.16em] uppercase inline-flex items-center gap-2 transition-colors duration-300
                 ${count ? 'bg-[#25D366] text-white hover:brightness-105' : 'border border-ink/20 text-ink/70 hover:border-ink hover:text-ink'}`
  }, /*#__PURE__*/React.createElement("svg", {
    width: "13",
    height: "13",
    viewBox: "0 0 24 24",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a11 11 0 0 1-4-2.4 11 11 0 0 1-2.3-3.3c-.2-.6-.3-1.2 0-1.7.2-.4.8-1.2 1.1-1.3.3-.1.7-.1.9 0 .2.1.5.1.7.6l.7 1.5c.1.3 0 .5-.1.7l-.5.6c-.1.2-.3.3-.1.6a8 8 0 0 0 3.5 2.9c.3.1.5.1.7-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.5.3.1.3.1.6 0 1Z"
  })), A.ctaLabel)))));
}

/* -------------------------------------------------------------- villa grid */
function VillaCard({
  v,
  onOpen,
  delay
}) {
  const R = CFG.rates || {};
  const L = CFG.listing || {};
  const [liked, setLiked] = useState(false);
  useEffect(() => {
    try {
      if (localStorage.getItem('ns-fav-' + v.id) === '1') setLiked(true);
    } catch (e) {}
  }, [v.id]);
  const toggleLike = e => {
    if (e && e.stopPropagation) e.stopPropagation();
    setLiked(l => {
      try {
        localStorage.setItem('ns-fav-' + v.id, l ? '0' : '1');
      } catch (err) {}
      return !l;
    });
  };
  const hasRate = v.rate !== "" && v.rate !== null && typeof v.rate !== 'undefined';
  const askHref = wa(`Hi, I'd like the rate for ${v.name} at Nature Side Villa, Karjat. My dates are `);
  return /*#__PURE__*/React.createElement("article", {
    className: "villa-card group cursor-pointer rv",
    "data-d": String(delay),
    onClick: () => onOpen(v.id)
  }, /*#__PURE__*/React.createElement("div", {
    className: "villa-surface"
  }, /*#__PURE__*/React.createElement("div", {
    className: "villa-figure bg-sand"
  }, /*#__PURE__*/React.createElement("img", {
    src: v.image,
    alt: `${v.name} at Nature Side Villa, Karjat`,
    loading: "lazy",
    className: "img-zoom w-full h-[clamp(210px,30vw,300px)] object-cover",
    onError: e => fallbackFor(e, CFG.villaFallback)
  }), /*#__PURE__*/React.createElement("span", {
    className: "absolute top-3 left-3 rounded-full bg-ink/92 text-ivory backdrop-blur px-3 py-1.5 text-[.54rem] tracking-[.18em] uppercase"
  }, v.tag), /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: toggleLike,
    "aria-pressed": liked,
    "aria-label": liked ? `Remove ${v.name} from saved villas` : `Save ${v.name}`,
    className: `heart absolute top-2.5 right-2.5 grid place-items-center w-9 h-9 rounded-full bg-ivory/95 backdrop-blur shadow-[0_8px_20px_-12px_rgba(22,33,28,.6)] ${liked ? 'on' : 'text-ink/55 hover:text-ink'}`
  }, /*#__PURE__*/React.createElement("svg", {
    width: "15",
    height: "15",
    viewBox: "0 0 24 24",
    fill: liked ? 'currentColor' : 'none',
    stroke: "currentColor",
    strokeWidth: "1.7",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 20.4S3.6 15.5 3.6 9.6A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.4 3.1c0 5.9-8.4 10.8-8.4 10.8Z"
  }))), /*#__PURE__*/React.createElement("span", {
    className: "absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ivory/95 backdrop-blur px-2.5 py-1 text-[.56rem] tracking-[.06em] text-ink/85 ring-1 ring-ink/5 shadow-[0_6px_16px_-10px_rgba(22,33,28,.75)]"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "10",
    height: "10",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "10",
    r: "2.6"
  })), CFG.location.addressLine1, L.locationSuffix ? ", " + L.locationSuffix : "")), /*#__PURE__*/React.createElement("div", {
    className: "villa-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-start justify-between gap-3"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "serif text-[clamp(1.25rem,2.4vw,1.6rem)] leading-snug"
  }, v.name), R.showRating && v.rating ? /*#__PURE__*/React.createElement("span", {
    className: "shrink-0 mt-1 inline-flex items-center gap-1 text-[.74rem] text-ink/80"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gold"
  }, "\u2605"), /*#__PURE__*/React.createElement("span", null, v.rating)) : null), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-[.85rem] leading-relaxed text-ink/62 max-w-[42ch]"
  }, v.blurb), /*#__PURE__*/React.createElement("div", {
    className: "mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[.6rem] tracking-[.14em] uppercase text-moss"
  }, /*#__PURE__*/React.createElement("span", null, v.bedrooms, " bedrooms"), /*#__PURE__*/React.createElement("span", {
    className: "w-1 h-1 rounded-full bg-gold/70"
  }), /*#__PURE__*/React.createElement("span", null, "up to ", v.capacity, " guests"), /*#__PURE__*/React.createElement("span", {
    className: "w-1 h-1 rounded-full bg-gold/70"
  }), /*#__PURE__*/React.createElement("span", null, v.pool)), /*#__PURE__*/React.createElement("div", {
    className: "mt-auto pt-4"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pt-3.5 border-t border-ink/12 flex items-end justify-between gap-3"
  }, /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 pb-1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "vrate truncate"
  }, hasRate ? /*#__PURE__*/React.createElement(React.Fragment, null, R.currency || "₹", v.rate, /*#__PURE__*/React.createElement("span", {
    className: "ml-1.5 font-sans text-[.62rem] tracking-[.1em] uppercase text-ink/45"
  }, R.suffix || "/ night")) : /*#__PURE__*/React.createElement("span", {
    className: "text-[1.05rem] sm:text-[1.18rem]"
  }, R.onRequestLabel || "Rate on request")), /*#__PURE__*/React.createElement("div", {
    className: "mt-1.5 text-[.56rem] tracking-[.16em] uppercase text-gold"
  }, R.negotiableLabel || "Negotiable on WhatsApp")), /*#__PURE__*/React.createElement("span", {
    className: "rate-wrap shrink-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "rate-halo"
  }), /*#__PURE__*/React.createElement("a", {
    className: "rate-cta",
    href: askHref,
    target: "_blank",
    rel: "noopener noreferrer",
    onClick: e => e.stopPropagation(),
    "aria-label": `Ask for the rate for ${v.name} on WhatsApp`
  }, /*#__PURE__*/React.createElement("span", null, L.cardCta || "Ask for rate"), /*#__PURE__*/React.createElement("span", {
    className: "arw"
  }, "\u2192")))), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 flex items-center justify-between gap-3 text-[.58rem] tracking-[.16em] uppercase text-ink/45"
  }, /*#__PURE__*/React.createElement("span", null, "Details & photos"), /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-1.5 text-ink/60 group-hover:text-ink transition-colors"
  }, L.detailCta || "View villa", /*#__PURE__*/React.createElement("span", {
    className: "transition-transform duration-500 group-hover:translate-x-1"
  }, "\u2192")))))));
}
function Villas({
  onOpen
}) {
  const L = CFG.listing || {};
  return /*#__PURE__*/React.createElement("section", {
    id: "villas",
    className: "py-[clamp(4rem,10vw,8rem)] bg-ivory"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end justify-between gap-5 mb-9 sm:mb-12"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-4 rv"
  }, L.eyebrow || "Top 6 Villas in Karjat"), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2.1rem,5vw,3.8rem)] leading-[1.02] rv-h",
    "data-d": "1"
  }, L.headingLine1 || "Featured", " ", /*#__PURE__*/React.createElement("span", {
    className: "italic text-gold"
  }, L.headingLine2 || "Stays"))), /*#__PURE__*/React.createElement("p", {
    className: "max-w-[38ch] text-[.92rem] leading-relaxed text-ink/65 rv",
    "data-d": "2"
  }, L.intro)), /*#__PURE__*/React.createElement("div", {
    className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 sm:gap-y-12"
  }, CFG.villas.map((v, i) => /*#__PURE__*/React.createElement(VillaCard, {
    key: v.id,
    v: v,
    onOpen: onOpen,
    delay: i % 3 + 1
  })))));
}

/* -------------------------------------------------- auto 3d carousel */
function Gallery3D() {
  const imgs = CFG.gallery;
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = imgs.length;
  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const id = setInterval(() => setIdx(i => (i + 1) % n), 2600);
    return () => clearInterval(id);
  }, [paused, n]);
  const items = useMemo(() => imgs.map((src, i) => {
    let d = i - idx;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return {
      src,
      i,
      d
    };
  }), [idx, n, imgs]);
  return /*#__PURE__*/React.createElement("section", {
    id: "gallery",
    className: "relative py-[clamp(3.5rem,9vw,7rem)] bg-ink text-ivory overflow-hidden",
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false)
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 opacity-[.13] pointer-events-none",
    style: {
      backgroundImage: 'radial-gradient(58% 50% at 50% 0%, #d9c39c 0%, transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap relative flex items-end justify-between gap-4 mb-6 sm:mb-9"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-goldsoft mb-4 rv"
  }, "Gallery in motion"), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(1.9rem,4.4vw,3.2rem)] leading-[1.05] rv-h",
    "data-d": "1"
  }, "See the ", /*#__PURE__*/React.createElement("em", {
    className: "italic text-goldsoft"
  }, "stay"), " before you arrive")), /*#__PURE__*/React.createElement("div", {
    className: "hidden sm:flex gap-2"
  }, /*#__PURE__*/React.createElement("button", {
    "aria-label": "Previous image",
    onClick: () => setIdx(i => (i - 1 + n) % n),
    className: "grid place-items-center w-11 h-11 rounded-full border border-ivory/25 hover:bg-ivory hover:text-ink transition-colors duration-400"
  }, "\u2190"), /*#__PURE__*/React.createElement("button", {
    "aria-label": "Next image",
    onClick: () => setIdx(i => (i + 1) % n),
    className: "grid place-items-center w-11 h-11 rounded-full border border-ivory/25 hover:bg-ivory hover:text-ink transition-colors duration-400"
  }, "\u2192"))), /*#__PURE__*/React.createElement("div", {
    className: "stage3d relative h-[clamp(240px,46vw,520px)] select-none",
    onTouchStart: () => setPaused(true),
    onTouchEnd: () => setPaused(false)
  }, items.map(({
    src,
    i,
    d
  }) => {
    const abs = Math.abs(d);
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "c3d",
      style: {
        transform: `translateX(calc(var(--sx) * ${d})) translateZ(${-abs * 170}px) rotateY(${d * -24}deg) scale(${1 - abs * 0.05})`,
        opacity: abs > 3 ? 0 : 1,
        zIndex: 100 - abs,
        pointerEvents: d === 0 ? 'auto' : 'none'
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: src,
      alt: "Nature Side Villa gallery",
      loading: "lazy",
      className: "w-full h-full object-cover rounded-[16px] shadow-[0_40px_80px_-40px_rgba(22,33,28,.6)]",
      style: {
        filter: `brightness(${1 - abs * 0.14})`
      },
      onError: e => fallbackFor(e, CFG.galleryFallback)
    }));
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex justify-center gap-1.5 mt-5"
  }, imgs.map((_, i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    "aria-label": `Go to image ${i + 1}`,
    onClick: () => setIdx(i),
    className: `h-1 rounded-full transition-all duration-500 ${i === idx ? 'w-7 bg-goldsoft' : 'w-1.5 bg-ivory/30'}`
  }))), /*#__PURE__*/React.createElement("p", {
    className: "wrap mt-5 text-center text-[.56rem] tracking-[.22em] uppercase text-ivory/45"
  }, "Auto-rotating gallery"));
}

/* ------------------------------------------------------ offers + direct */
function Offers() {
  const O = CFG.offers;
  if (!O) return null;
  const items = Array.isArray(O.items) ? O.items : [];
  const D = O.direct || {};
  const stats = Array.isArray(D.stats) ? D.stats : [];
  /* offers rotate on their own; hovering or touching holds the current card
     still so it can be read, and leaving lets the rotation carry on. */
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || paused || items.length < 2) return;
    const t = setInterval(() => setIdx(v => cmod(v + 1, items.length)), 3200);
    return () => clearInterval(t);
  }, [paused, items.length]);
  const icons = {
    home: /*#__PURE__*/React.createElement("path", {
      d: "M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z"
    }),
    shield: /*#__PURE__*/React.createElement("path", {
      d: "M12 21s7-3.2 7-9V5.5L12 3 5 5.5V12c0 5.8 7 9 7 9Z"
    }),
    chat: /*#__PURE__*/React.createElement("path", {
      d: "M21 12a8 8 0 0 1-8 8H7l-4 2 1.2-4.4A8 8 0 1 1 21 12Z"
    }),
    phone: /*#__PURE__*/React.createElement("path", {
      d: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"
    })
  };
  return /*#__PURE__*/React.createElement("section", {
    id: "offers",
    className: "relative py-[clamp(3.5rem,9vw,7rem)] bg-gradient-to-b from-ivory via-sand/35 to-ivory overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end justify-between gap-6 mb-9 sm:mb-12"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-[24ch]"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-[#8a6a33] mb-4 rv"
  }, O.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] rv-h",
    "data-d": "1"
  }, O.headingLine1, " ", /*#__PURE__*/React.createElement("em", {
    className: "italic text-moss"
  }, O.headingLine2))), /*#__PURE__*/React.createElement("p", {
    className: "max-w-[42ch] text-[.9rem] leading-relaxed text-ink/62 rv",
    "data-d": "2"
  }, O.intro)), /*#__PURE__*/React.createElement("div", {
    className: "cstage rv",
    "data-d": "2",
    style: {
      height: 'clamp(360px, 82vw, 440px)'
    },
    "aria-roledescription": "carousel",
    "aria-label": "Limited time offers",
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onTouchStart: () => setPaused(true),
    onTouchEnd: () => setPaused(false),
    onTouchCancel: () => setPaused(false)
  }, items.map((it, i) => {
    const p = carouselPos(cmod(i - idx, items.length));
    return /*#__PURE__*/React.createElement("article", {
      key: it.id || i,
      className: "i3d",
      "aria-hidden": i !== idx,
      style: {
        transform: `translateX(${p.x}px) translateZ(${p.z}px) rotateY(${p.ry}deg) scale(${p.s})`,
        opacity: p.o,
        zIndex: p.zIndex,
        pointerEvents: i === idx ? 'auto' : 'none'
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "offer-card of-card flex flex-col"
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center justify-between gap-2 mb-4"
    }, /*#__PURE__*/React.createElement("span", {
      className: "text-[.6rem] tracking-[.18em] uppercase text-[#8a6a33]"
    }, it.tag), /*#__PURE__*/React.createElement("span", {
      className: `text-[.55rem] tracking-[.14em] uppercase px-2 py-1 rounded-full border ${it.terms ? 'border-[#1d8a4f]/45 text-[#14663a] bg-[#1d8a4f]/10' : 'border-ink/20 text-ink/55'}`
    }, it.terms ? O.confirmedLabel : O.quoteOnlyLabel)), /*#__PURE__*/React.createElement("h3", {
      className: "serif text-[1.28rem] leading-tight max-w-[20ch]"
    }, it.title), /*#__PURE__*/React.createElement("p", {
      className: "mt-2.5 text-[.82rem] leading-relaxed text-ink/65 grow"
    }, it.desc), it.terms ? /*#__PURE__*/React.createElement("p", {
      className: "mt-3 rounded-xl bg-white/85 border border-[#1d8a4f]/25 px-3 py-2 text-[.76rem] leading-snug text-ink/75"
    }, it.terms) : null, /*#__PURE__*/React.createElement("div", {
      className: "mt-3 flex flex-wrap gap-1.5"
    }, (it.chips || []).map((c, j) => /*#__PURE__*/React.createElement("span", {
      key: j,
      className: "offer-chip"
    }, c))), /*#__PURE__*/React.createElement("a", {
      href: wa(`Hi, I saw the "${it.tag}" block on your site. My dates are ____. Please share the owner-confirmed rate for: ${it.title}.`),
      target: "_blank",
      rel: "noopener noreferrer",
      className: "mt-4 inline-flex items-center justify-between gap-2 rounded-full bg-ink text-ivory px-4 py-2.5 text-[.62rem] tracking-[.14em] uppercase hover:bg-inksoft transition-colors duration-400"
    }, /*#__PURE__*/React.createElement("span", null, it.cta || O.cta), /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "\u2192"))));
  })), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 flex items-center justify-center gap-2"
  }, items.map((it, i) => /*#__PURE__*/React.createElement("button", {
    key: it.id || i,
    type: "button",
    onClick: () => setIdx(i),
    "aria-label": `Show offer ${i + 1}`,
    "aria-pressed": i === idx,
    className: `cdot on-light ${i === idx ? 'on' : ''}`
  }))), /*#__PURE__*/React.createElement("p", {
    className: "mt-6 text-[.7rem] leading-relaxed text-ink/60 max-w-[70ch] rv"
  }, O.disclaimer), /*#__PURE__*/React.createElement("div", {
    className: "direct-band mt-10 sm:mt-14 rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "direct-band-glow",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "direct-band-grid",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "relative grid lg:grid-cols-[1.04fr_.96fr]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col p-6 sm:p-9 lg:p-10"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-goldsoft mb-5 inline-flex items-center gap-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-block h-px w-7 bg-goldsoft/55",
    "aria-hidden": "true"
  }), D.eyebrow || "Why guests book direct"), /*#__PURE__*/React.createElement("h3", {
    className: "serif rv-h text-[clamp(1.7rem,3.5vw,2.7rem)] leading-[1.02] text-ivory"
  }, "One owner. One number.", /*#__PURE__*/React.createElement("span", {
    className: "block italic font-light text-goldsoft/85"
  }, "Nothing in between.")), D.note ? /*#__PURE__*/React.createElement("p", {
    className: "mt-4 max-w-[46ch] text-[.84rem] leading-relaxed text-ivory/60"
  }, D.note) : null, /*#__PURE__*/React.createElement("ol", {
    className: "mt-7 border-t border-ivory/12"
  }, ["You message the owner's own WhatsApp.", "You send dates, headcount and the villa you like.", "The owner replies with one written rate for those dates.", "You confirm directly. No platform sits on the booking."].map((step, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    className: "direct-step flex items-start gap-3.5 border-b border-ivory/10 py-3 last:border-b-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "direct-step-n serif text-goldsoft/80",
    "aria-hidden": "true"
  }, String(i + 1).padStart(2, '0')), /*#__PURE__*/React.createElement("span", {
    className: "pt-1 text-[.8rem] leading-snug text-ivory/75"
  }, step)))), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'd like to book directly with the owner at Nature Side Villa, Karjat."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "mt-7 inline-flex w-fit items-center gap-2.5 rounded-full bg-ivory px-5 py-3 text-[.62rem] tracking-[.16em] uppercase text-ink transition-colors duration-400 hover:bg-goldsoft"
  }, "Message the owner directly", /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2192"))), /*#__PURE__*/React.createElement("div", {
    className: "relative flex flex-col border-t border-ivory/12 p-6 sm:p-9 lg:border-l lg:border-t-0 lg:p-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-1 flex-col justify-center divide-y divide-ivory/10"
  }, stats.map((s, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "direct-stat flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "stat-k direct-k shrink-0 text-goldsoft"
  }, s.k), /*#__PURE__*/React.createElement("div", {
    className: "min-w-0 flex-1 text-[.74rem] leading-snug text-ivory/72"
  }, s.v), /*#__PURE__*/React.createElement("span", {
    className: "grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ivory/8 text-ivory/60"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "13",
    height: "13",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.7",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, icons[s.icon] || icons.home))))), /*#__PURE__*/React.createElement("p", {
    className: "mt-7 border-t border-ivory/12 pt-5 text-[.58rem] tracking-[.2em] uppercase text-ivory/35"
  }, "Direct line \xB7 Savele Village, Karjat"))))));
}

/* ---------------------------------------------------------- villa films */
function Films() {
  const F = CFG.films || {};
  const items = Array.isArray(F.items) ? F.items : [];
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [active]);
  if (!items.length) return null;
  const cur = items[Math.min(active, items.length - 1)];
  return /*#__PURE__*/React.createElement("section", {
    id: "films",
    className: "relative py-[clamp(3.5rem,9vw,7rem)] bg-ink text-ivory overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute inset-0 opacity-[.14] pointer-events-none",
    style: {
      backgroundImage: 'radial-gradient(60% 55% at 12% 8%, #d9c39c 0%, transparent 70%)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap relative"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-[64ch] mb-8 sm:mb-11"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-goldsoft mb-4 rv"
  }, F.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] rv",
    "data-d": "1"
  }, F.headingLine1, " ", /*#__PURE__*/React.createElement("em", {
    className: "italic text-goldsoft"
  }, F.headingLine2)), /*#__PURE__*/React.createElement("p", {
    className: "mt-4 text-[.9rem] leading-relaxed text-ivory/65 rv",
    "data-d": "2"
  }, F.intro)), /*#__PURE__*/React.createElement("div", {
    className: "grid lg:grid-cols-[1.55fr_1fr] gap-4 sm:gap-6 items-start"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rv",
    "data-d": "1"
  }, /*#__PURE__*/React.createElement("div", {
    className: "film-frame",
    style: {
      aspectRatio: '16 / 9'
    }
  }, cur.illustrative ? /*#__PURE__*/React.createElement("span", {
    className: "film-badge"
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u25B6"), F.previewLabel) : null, failed ? /*#__PURE__*/React.createElement("img", {
    src: cur.poster,
    alt: cur.title,
    onError: e => fallbackFor(e, CFG.galleryFallback)
  }) : /*#__PURE__*/React.createElement("video", {
    key: cur.id || active,
    src: cur.src,
    poster: cur.poster,
    autoPlay: true,
    muted: true,
    loop: true,
    playsInline: true,
    preload: "metadata",
    onError: () => setFailed(true),
    "aria-label": cur.title + " preview"
  })), /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-[.62rem] leading-relaxed text-ivory/45 max-w-[80ch]"
  }, failed ? F.fallbackNote : F.disclaimer)), /*#__PURE__*/React.createElement("div", {
    className: "rv",
    "data-d": "2"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[.58rem] tracking-[.2em] uppercase text-ivory/45 mb-3"
  }, F.hint), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gap: '.7rem'
    }
  }, items.map((it, i) => /*#__PURE__*/React.createElement("button", {
    key: it.id || i,
    onClick: () => setActive(i),
    "aria-pressed": i === active,
    className: `film-thumb flex items-center gap-3 p-2 bg-white/10 ${i === active ? 'on' : ''}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "block w-[74px] h-[52px] sm:w-[92px] sm:h-[64px] rounded-[10px] overflow-hidden shrink-0 bg-ink"
  }, /*#__PURE__*/React.createElement("img", {
    src: it.poster,
    alt: "",
    loading: "lazy",
    className: "w-full h-full object-cover",
    onError: e => fallbackFor(e, CFG.galleryFallback)
  })), /*#__PURE__*/React.createElement("span", {
    className: "min-w-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "block serif text-[.98rem] leading-tight text-ivory truncate"
  }, it.title), /*#__PURE__*/React.createElement("span", {
    className: "block mt-1 text-[.66rem] text-ivory/70 truncate"
  }, it.meta))))), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'd like to see the video of " + cur.title + " at Nature Side Villa before booking."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "mt-4 inline-flex items-center gap-2 rounded-full border border-ivory/25 px-4 py-2.5 text-[.62rem] tracking-[.16em] uppercase hover:bg-ivory hover:text-ink transition-colors duration-400"
  }, "Ask for the villa video")))));
}

/* ------------------------------------------------------- experiences list */
function Experiences() {
  const E = CFG.experiences;
  if (!E || !Array.isArray(E.items) || !E.items.length) return null;
  return /*#__PURE__*/React.createElement("section", {
    id: "experiences",
    className: "relative py-[clamp(3.5rem,9vw,7rem)] bg-ivory overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end justify-between gap-5 mb-6 sm:mb-9"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-[26ch]"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-4 rv"
  }, E.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2rem,5vw,3.5rem)] leading-[1.02] rv-h",
    "data-d": "1"
  }, E.headingLine1, " ", /*#__PURE__*/React.createElement("em", {
    className: "italic text-moss"
  }, E.headingLine2))), /*#__PURE__*/React.createElement("a", {
    href: "villas.html#included",
    className: "rounded-full border border-ink/25 px-5 py-3 text-[.62rem] tracking-[.16em] uppercase hover:bg-ink hover:text-ivory transition-colors duration-400 rv",
    "data-d": "2"
  }, E.cta, " ", /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2193"))), /*#__PURE__*/React.createElement("div", {
    className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 rv",
    "data-d": "2"
  }, E.items.map((it, i) => /*#__PURE__*/React.createElement("article", {
    key: i,
    className: "exp-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "exp-media"
  }, /*#__PURE__*/React.createElement("img", {
    src: it.img,
    alt: `${it.t} at Nature Side Villa, Karjat`,
    loading: "lazy",
    onError: e => fallbackFor(e, CFG.villaFallback)
  }), /*#__PURE__*/React.createElement("span", {
    className: "exp-idx"
  }, String(i + 1).padStart(2, '0')), /*#__PURE__*/React.createElement("span", {
    className: "exp-meta"
  }, it.meta)), /*#__PURE__*/React.createElement("div", {
    className: "exp-copy"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "serif text-[clamp(1.2rem,2.6vw,1.55rem)] leading-tight"
  }, it.t), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-[.82rem] leading-relaxed text-ink/62"
  }, it.d))))), /*#__PURE__*/React.createElement("p", {
    className: "mt-5 text-[.7rem] leading-relaxed text-ink/45 max-w-[70ch]"
  }, E.note)));
}

/* -------------------------------------------------------------- reviews */
function Reviews() {
  const R = CFG.reviews;
  if (!R) return null;
  const hasGoogle = typeof R.googleUrl === 'string' && /^https?:\/\/\S+/.test(R.googleUrl.trim());
  const notes = Array.isArray(R.guestNotes) ? R.guestNotes : [];
  const rating = (R.googleRating || "").toString().trim();
  const count = (R.googleCount || "").toString().trim();
  return /*#__PURE__*/React.createElement("section", {
    id: "reviews",
    className: "relative py-[clamp(3.5rem,9vw,7rem)] bg-gradient-to-b from-ivory via-sand/40 to-ivory overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-end justify-between gap-5 mb-8 sm:mb-11"
  }, /*#__PURE__*/React.createElement("div", {
    className: "max-w-[24ch]"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-4 rv"
  }, R.eyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2rem,5vw,3.5rem)] leading-[1.02] rv-h",
    "data-d": "1"
  }, R.headingLine1, " ", /*#__PURE__*/React.createElement("em", {
    className: "italic text-moss"
  }, R.headingLine2))), /*#__PURE__*/React.createElement("p", {
    className: "max-w-[44ch] text-[.88rem] leading-relaxed text-ink/60 rv",
    "data-d": "2"
  }, R.intro)), hasGoogle ? /*#__PURE__*/React.createElement("div", {
    className: "rev-real p-6 sm:p-8 max-w-3xl rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-6 gap-y-3"
  }, rating ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "stat-k text-ink"
  }, rating), /*#__PURE__*/React.createElement("div", {
    className: "stars text-[.9rem] mt-1",
    "aria-hidden": "true"
  }, "\u2605\u2605\u2605\u2605\u2605"), /*#__PURE__*/React.createElement("div", {
    className: "text-[.62rem] tracking-[.12em] uppercase text-ink/45 mt-1"
  }, count ? count + " Google reviews" : "Google rating")) : null, /*#__PURE__*/React.createElement("div", {
    className: "flex-1 min-w-[200px]"
  }, /*#__PURE__*/React.createElement("p", {
    className: "text-[.84rem] leading-relaxed text-ink/65"
  }, "Verified reviews live on the property's Google Business profile. The button opens that feed directly, so nothing is edited or excerpted here."), /*#__PURE__*/React.createElement("a", {
    href: R.googleUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "mt-4 inline-flex items-center gap-2 rounded-full bg-ink text-ivory px-5 py-3 text-[.62rem] tracking-[.16em] uppercase hover:bg-inksoft transition-colors duration-400"
  }, R.googleLabel, " ", /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2197"))))) : /*#__PURE__*/React.createElement("div", {
    className: "rev-shell p-6 sm:p-8 max-w-3xl rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-2 rounded-full border border-ink/25 px-3 py-1.5 text-[.55rem] tracking-[.2em] uppercase text-ink/60"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-ink/35"
  }), R.placeholderHint), /*#__PURE__*/React.createElement("h3", {
    className: "serif text-[1.35rem] leading-tight mt-4"
  }, R.placeholderTitle), /*#__PURE__*/React.createElement("p", {
    className: "mt-2.5 text-[.84rem] leading-relaxed text-ink/62 max-w-[62ch]"
  }, R.placeholderBody), /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-[.7rem] leading-relaxed text-ink/45"
  }, "Until that link is confirmed, no star rating and no quote appears on this page. Made-up testimonials are worse than none."), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, could you share the Google review link for Nature Side Villa? I'd like to read guest reviews before booking."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "mt-5 inline-flex items-center gap-2 rounded-full border border-ink/25 px-5 py-3 text-[.62rem] tracking-[.16em] uppercase hover:bg-ink hover:text-ivory transition-colors duration-400"
  }, R.placeholderAction, " ", /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, "\u2192"))), notes.length ? /*#__PURE__*/React.createElement("div", {
    className: "mt-8"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-[.6rem] tracking-[.2em] uppercase text-ink/50 mb-3"
  }, R.guestNotesTitle), /*#__PURE__*/React.createElement("div", {
    className: "grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
  }, notes.map((n, i) => /*#__PURE__*/React.createElement("blockquote", {
    key: i,
    className: "rev-real p-5"
  }, /*#__PURE__*/React.createElement("p", {
    className: "serif text-[1.02rem] leading-relaxed text-ink/80"
  }, "\u201C", n.quote, "\u201D"), /*#__PURE__*/React.createElement("footer", {
    className: "mt-3 text-[.62rem] tracking-[.12em] uppercase text-ink/45"
  }, n.name, n.when ? " · " + n.when : "", n.source ? " · " + n.source : "")))), /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-[.68rem] text-ink/40 max-w-[70ch]"
  }, R.guestNotesHint)) : null));
}

/* ------------------------------------------------------------- also like */
function AlsoLike({
  currentId,
  onOpen
}) {
  const A = CFG.alsoLike || {};
  const others = (CFG.villas || []).filter(v => v.id !== currentId).slice(0, 5);
  if (!others.length) return null;
  return /*#__PURE__*/React.createElement("section", {
    className: "wrap pt-4 pb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-end justify-between gap-3 mb-4"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(1.4rem,3.4vw,2.2rem)] leading-tight"
  }, A.heading || "More villas you may like"), /*#__PURE__*/React.createElement("span", {
    className: "text-[.56rem] tracking-[.16em] uppercase text-ink/40"
  }, A.hint)), /*#__PURE__*/React.createElement("div", {
    className: "rail rail-fade",
    "aria-label": A.heading || "More villas you may like"
  }, others.map(v => /*#__PURE__*/React.createElement("button", {
    key: v.id,
    onClick: () => onOpen(v.id),
    className: "w-[min(72vw,268px)] text-left group"
  }, /*#__PURE__*/React.createElement("span", {
    className: "block relative overflow-hidden rounded-2xl bg-sand aspect-[4/3]"
  }, /*#__PURE__*/React.createElement("img", {
    src: v.image,
    alt: v.name,
    loading: "lazy",
    className: "w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]",
    onError: e => fallbackFor(e, CFG.villaFallback)
  }), /*#__PURE__*/React.createElement("span", {
    className: "absolute left-2.5 top-2.5 rounded-full bg-ivory/85 backdrop-blur px-2 py-1 text-[.52rem] tracking-[.14em] uppercase text-ink/70"
  }, v.tag)), /*#__PURE__*/React.createElement("span", {
    className: "block mt-2.5 serif text-[1.05rem] leading-tight"
  }, v.name), /*#__PURE__*/React.createElement("span", {
    className: "block mt-1 text-[.7rem] text-ink/55"
  }, v.bedrooms, " bedrooms \xB7 sleeps ", v.capacity)))));
}

/* ------------------------------------------------------------- map/visit */
function Visit() {
  return /*#__PURE__*/React.createElement("section", {
    id: "visit",
    className: "py-[clamp(4rem,10vw,8rem)]",
    style: {
      background: 'linear-gradient(180deg, #faf7f1 0%, #f8f4ec 62%, #f1ecf9 100%)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap grid lg:grid-cols-2 gap-[clamp(2rem,5vw,4rem)] items-center"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-4 rv"
  }, "Find us"), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(2rem,4.6vw,3.4rem)] leading-[1.04] rv-h",
    "data-d": "1"
  }, "Savele Village,", /*#__PURE__*/React.createElement("br", null), " Karjat-Murbad Road"), /*#__PURE__*/React.createElement("a", {
    href: CFG.location.mapUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-label": "Open the Nature Side Villa address in Google Maps",
    className: "foot-addr group mt-6 block w-fit"
  }, /*#__PURE__*/React.createElement("address", {
    className: "not-italic text-[.95rem] leading-relaxed text-ink/72 rv group-hover:text-moss transition-colors duration-400",
    "data-d": "2"
  }, CFG.location.addressLine1, /*#__PURE__*/React.createElement("br", null), CFG.location.addressLine2, /*#__PURE__*/React.createElement("br", null), CFG.location.addressLine3)), /*#__PURE__*/React.createElement("figure", {
    className: "rv wipe relative mt-7 overflow-hidden rounded-[16px] border border-ink/10 shadow-[0_24px_54px_-38px_rgba(22,33,28,.45)]",
    "data-d": "3"
  }, /*#__PURE__*/React.createElement("img", {
    src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=72",
    alt: "Hill road above the valley on the Karjat side",
    loading: "lazy",
    className: "block h-[clamp(150px,23vw,205px)] w-full object-cover"
  }), /*#__PURE__*/React.createElement("span", {
    className: "tag-illustrative tag-tr"
  }, "Illustrative"), /*#__PURE__*/React.createElement("figcaption", {
    className: "absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/35 to-transparent px-3.5 pb-3 pt-9 text-[.6rem] tracking-[.13em] uppercase text-ivory/90"
  }, "The Karjat-Murbad road, 2 hr from Mumbai")), /*#__PURE__*/React.createElement("div", {
    className: "mt-7 grid grid-cols-3 gap-3 max-w-md rv",
    "data-d": "4"
  }, CFG.location.distanceNotes.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "card-depth rounded-xl border border-ink/12 px-3 py-2.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[.6rem] tracking-[.16em] uppercase text-moss"
  }, d.from), /*#__PURE__*/React.createElement("div", {
    className: "mt-0.5 text-[.82rem]"
  }, d.value)))), /*#__PURE__*/React.createElement("div", {
    className: "mt-8 flex flex-wrap gap-3 rv",
    "data-d": "5"
  }, /*#__PURE__*/React.createElement("a", {
    href: CFG.location.directionsUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "rounded-full bg-ink text-ivory px-6 py-3 text-[.68rem] tracking-[.16em] uppercase hover:bg-inksoft transition-colors duration-400"
  }, "Get directions"), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'd like directions to Nature Side Villa, Savele Village Karjat."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "rounded-full border border-ink/20 px-6 py-3 text-[.68rem] tracking-[.16em] uppercase hover:border-ink transition-colors duration-400"
  }, "Ask on WhatsApp"))), /*#__PURE__*/React.createElement("div", {
    className: "rv overflow-hidden rounded-[18px] border border-ink/10 shadow-[0_30px_70px_-45px_rgba(22,33,28,.5)]",
    "data-d": "2"
  }, /*#__PURE__*/React.createElement("iframe", {
    title: "Map of Nature Side Villa, Savele Village Karjat",
    src: CFG.location.mapEmbedUrl,
    width: "100%",
    height: "420",
    style: {
      border: 0,
      display: 'block',
      minHeight: 'clamp(260px,42vw,420px)'
    },
    loading: "lazy",
    referrerPolicy: "no-referrer-when-downgrade",
    allowFullScreen: true,
    className: "map-frame"
  }))));
}

/* ---------------------------------------------------------- booking form */
function BookingForm({
  villa,
  selectedAddons,
  onToggleAddon
}) {
  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  const plus = days => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return iso(d);
  };
  const addons = Array.isArray(selectedAddons) ? selectedAddons : [];
  const [form, setForm] = useState({
    checkin: plus(7),
    checkinTime: "13:00",
    checkout: plus(9),
    checkoutTime: "11:00",
    guests: 6,
    occasion: CFG.occasions[0],
    food: CFG.foodTypes[2],
    name: "",
    phone: ""
  });
  const [sent, setSent] = useState(false);
  const set = k => e => setForm(f => ({
    ...f,
    [k]: e.target.value
  }));
  const submit = e => {
    e.preventDefault();
    const v = CFG.villas.find(x => x.id === villa.id);
    const picked = addonNames(addons);
    const lines = ["New enquiry for Nature Side Villa, Karjat", "", "Villa: " + (v ? v.name : villa.name), "Check-in: " + form.checkin + " at " + form.checkinTime, "Check-out: " + form.checkout + " at " + form.checkoutTime, "Guests: " + form.guests, "Occasion: " + form.occasion, "Food preference: " + form.food, "Add-ons requested: " + (picked.length ? picked.join(", ") : "None"), "Name: " + form.name, "WhatsApp: " + form.phone, "", picked.length ? "Please quote the rate for the villa plus these add-ons, and tell me which ones are available." : "Please share your best direct rate.", "I found you on naturesidevilla.in"];
    const url = wa(lines.join("\n"));
    if (CFG.googleSheetWebhookUrl && CFG.googleSheetWebhookUrl.trim()) {
      try {
        fetch(CFG.googleSheetWebhookUrl.trim(), {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(Object.assign({
            villa: v ? v.name : villa.name,
            addons: picked,
            submittedAt: new Date().toISOString()
          }, form))
        }).catch(() => {});
      } catch (err) {/* non-blocking by design */}
    }
    const win = window.open(url, "_blank", "noopener");
    if (!win) window.location.href = url;
    setSent(true);
  };
  return /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    className: "rounded-[18px] border border-ink/12 bg-white/70 backdrop-blur p-5 sm:p-7 shadow-[0_30px_70px_-50px_rgba(22,33,28,.5)]"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "serif text-[clamp(1.4rem,3vw,1.9rem)] leading-tight"
  }, "Check availability"), /*#__PURE__*/React.createElement("p", {
    className: "mt-1.5 text-[.78rem] text-ink/55"
  }, "Straight to the owner's WhatsApp. No forms lost in an inbox."), /*#__PURE__*/React.createElement("div", {
    className: "mt-5 grid grid-cols-2 gap-3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "ci"
  }, "Check-in"), /*#__PURE__*/React.createElement("input", {
    id: "ci",
    type: "date",
    required: true,
    min: iso(today),
    value: form.checkin,
    onChange: set('checkin'),
    className: "fld"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "cit"
  }, "Arrival time"), /*#__PURE__*/React.createElement("input", {
    id: "cit",
    type: "time",
    required: true,
    value: form.checkinTime,
    onChange: set('checkinTime'),
    className: "fld"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "co"
  }, "Check-out"), /*#__PURE__*/React.createElement("input", {
    id: "co",
    type: "date",
    required: true,
    min: form.checkin,
    value: form.checkout,
    onChange: set('checkout'),
    className: "fld"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "cot"
  }, "Departure time"), /*#__PURE__*/React.createElement("input", {
    id: "cot",
    type: "time",
    required: true,
    value: form.checkoutTime,
    onChange: set('checkoutTime'),
    className: "fld"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 grid grid-cols-2 gap-3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "g"
  }, "Headcount"), /*#__PURE__*/React.createElement("input", {
    id: "g",
    type: "number",
    min: "1",
    max: "40",
    required: true,
    value: form.guests,
    onChange: set('guests'),
    className: "fld"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "o"
  }, "Occasion"), /*#__PURE__*/React.createElement("select", {
    id: "o",
    value: form.occasion,
    onChange: set('occasion'),
    className: "fld"
  }, CFG.occasions.map(o => /*#__PURE__*/React.createElement("option", {
    key: o,
    value: o
  }, o))))), /*#__PURE__*/React.createElement("div", {
    className: "mt-3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lbl"
  }, "Food preference"), /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-3 gap-2"
  }, CFG.foodTypes.map(f => /*#__PURE__*/React.createElement("button", {
    type: "button",
    key: f,
    onClick: () => setForm(s => ({
      ...s,
      food: f
    })),
    className: `rounded-xl border px-2 py-2.5 text-[.7rem] leading-tight transition-all duration-300
                      ${form.food === f ? 'border-gold bg-gold/12 text-ink' : 'border-ink/14 text-ink/70 hover:border-ink/35'}`
  }, f)))), addonItems().length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "mt-4 rounded-xl border border-ink/12 bg-sand/40 p-3.5"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-baseline justify-between gap-2"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lbl",
    style: {
      marginBottom: 0
    }
  }, CFG.addons.eyebrow || "Optional add-ons"), /*#__PURE__*/React.createElement("span", {
    className: "text-[.62rem] text-ink/45"
  }, addons.length ? addons.length + " " + (CFG.addons && CFG.addons.selectedLabel || "selected") : "none picked")), /*#__PURE__*/React.createElement("div", {
    className: "mt-2 flex flex-wrap gap-1.5"
  }, addonItems().map(a => {
    const on = addons.indexOf(a.id) > -1;
    return /*#__PURE__*/React.createElement("button", {
      type: "button",
      key: a.id,
      onClick: () => onToggleAddon && onToggleAddon(a.id),
      "aria-pressed": on,
      className: `rounded-full border px-2.5 py-1.5 text-[.68rem] leading-none transition-all duration-300
                          ${on ? 'border-gold bg-gold/15 text-ink' : 'border-ink/16 text-ink/65 hover:border-ink/35'}`
    }, on ? "✓ " : "", a.t);
  })), /*#__PURE__*/React.createElement("p", {
    className: "mt-2 text-[.62rem] leading-relaxed text-ink/45"
  }, "Optional, nothing is added to the rate here. Whatever you pick is listed in your WhatsApp message and the owner quotes it.")), /*#__PURE__*/React.createElement("div", {
    className: "mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "n"
  }, "Your name"), /*#__PURE__*/React.createElement("input", {
    id: "n",
    type: "text",
    required: true,
    placeholder: "Full name",
    value: form.name,
    onChange: set('name'),
    className: "fld"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    className: "lbl",
    htmlFor: "p"
  }, "WhatsApp number"), /*#__PURE__*/React.createElement("input", {
    id: "p",
    type: "tel",
    required: true,
    inputMode: "tel",
    placeholder: "+91",
    value: form.phone,
    onChange: set('phone'),
    className: "fld"
  }))), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "btn-gold mt-5 w-full rounded-full py-3.5 text-[.72rem] tracking-[.2em] uppercase inline-flex items-center justify-center gap-2.5"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "15",
    height: "15",
    viewBox: "0 0 24 24",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a11 11 0 0 1-4-2.4 11 11 0 0 1-2.3-3.3c-.2-.6-.3-1.2 0-1.7.2-.4.8-1.2 1.1-1.3.3-.1.7-.1.9 0 .2.1.5.1.7.6l.7 1.5c.1.3 0 .5-.1.7l-.5.6c-.1.2-.3.3-.1.6a8 8 0 0 0 3.5 2.9c.3.1.5.1.7-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.5.3.1.3.1.6 0 1Z"
  })), "Send on WhatsApp"), /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-[.66rem] leading-relaxed text-ink/45 text-center"
  }, "Opens WhatsApp with your details pre-filled. Nothing is charged here."), sent && /*#__PURE__*/React.createElement("p", {
    className: "mt-3 rounded-lg bg-gold/12 border border-gold/30 px-3 py-2 text-[.72rem] text-ink/75"
  }, "WhatsApp should be open. If it isn't, tap the number at the top of the page."));
}

/* ----------------------------------------------------------- detail view */
function DetailCarousel({
  images,
  name
}) {
  const trackRef = useRef(null);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      const mid = track.scrollLeft + track.clientWidth / 2;
      Array.from(track.children).forEach(fig => {
        const c = fig.offsetLeft + fig.offsetWidth / 2;
        const d = (c - mid) / track.clientWidth;
        fig.style.setProperty('--d', Math.max(-1.4, Math.min(1.4, d)).toFixed(3));
        fig.style.setProperty('--ad', Math.min(1, Math.abs(d)).toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    track.addEventListener('scroll', onScroll, {
      passive: true
    });
    window.addEventListener('resize', onScroll, {
      passive: true
    });
    return () => {
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [images]);
  return /*#__PURE__*/React.createElement("div", {
    className: "track3d",
    ref: trackRef
  }, images.map((src, i) => /*#__PURE__*/React.createElement("figure", {
    key: i
  }, /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: `${name} photo ${i + 1}`,
    loading: i < 2 ? 'eager' : 'lazy',
    onError: e => fallbackFor(e, CFG.villaFallback)
  }), /*#__PURE__*/React.createElement("figcaption", {
    className: "absolute bottom-3 left-3 rounded-full bg-black/30 backdrop-blur px-2.5 py-1 text-[.55rem] tracking-[.2em] uppercase text-white"
  }, String(i + 1).padStart(2, '0')))));
}
function VillaDetail({
  villa,
  onBack,
  onOpen,
  selectedAddons,
  onToggleAddon
}) {
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'auto'
    });
  }, [villa.id]);
  const D = (() => {
    const base = {
      aboutTitle: "About this villa",
      aboutEyebrow: "The villa",
      amenitiesTitle: "Amenities",
      amenitiesEyebrow: "What's inside",
      metaLabels: {
        bedrooms: "Bedrooms",
        capacity: "Capacity",
        food: "Food",
        timing: "Check-in / out"
      },
      foodValue: "Veg / Non-Veg",
      bookDirect: {
        eyebrow: "Book direct",
        title: "Book direct. Pay less.",
        points: [],
        note: ""
      },
      addonHint: "",
      fixturesLink: "See the full fixtures list",
      carouselHint: "Swipe to explore the villa"
    };
    const c = CFG.detail || {};
    return Object.assign({}, base, c, {
      metaLabels: Object.assign({}, base.metaLabels, c.metaLabels || {}),
      bookDirect: Object.assign({}, base.bookDirect, c.bookDirect || {})
    });
  })();
  return /*#__PURE__*/React.createElement("div", {
    className: "pt-[var(--nav-h)]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap pt-6"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: onBack,
    className: "inline-flex items-center gap-2 text-[.68rem] tracking-[.18em] uppercase text-ink/60 hover:text-ink transition-colors duration-300"
  }, "\u2190 Back to Featured Villas")), /*#__PURE__*/React.createElement("section", {
    className: "pt-5 pb-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-2 rounded-full border border-gold/45 bg-gold/10 px-3 py-1.5 text-[.55rem] tracking-[.2em] uppercase text-moss"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1 h-1 rounded-full bg-gold"
  }), villa.tag), /*#__PURE__*/React.createElement("h1", {
    className: "serif mt-4 text-[clamp(2rem,6vw,4.2rem)] leading-[.98] max-w-[20ch]"
  }, villa.name), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[.72rem] text-ink/60"
  }, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "11",
    height: "11",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "10",
    r: "2.6"
  })), CFG.location.addressLine1, ", ", CFG.listing && CFG.listing.locationSuffix || "Karjat"), CFG.rates && CFG.rates.showRating && villa.rating ? /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gold"
  }, "\u2605"), villa.rating) : null, /*#__PURE__*/React.createElement("span", {
    className: "inline-flex items-center gap-1.5"
  }, villa.bedrooms, " bedrooms \xB7 sleeps ", villa.capacity)))), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 overflow-x-hidden"
  }, /*#__PURE__*/React.createElement(DetailCarousel, {
    images: villa.images,
    name: villa.name
  }), /*#__PURE__*/React.createElement("p", {
    className: "text-center text-[.56rem] tracking-[.22em] uppercase text-ink/40 mt-1 px-4"
  }, CFG.detail && CFG.detail.carouselHint || "Swipe to explore the villa")), /*#__PURE__*/React.createElement("section", {
    className: "wrap pt-8 sm:pt-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3"
  }, [{
    k: D.metaLabels.bedrooms,
    val: villa.bedrooms + " rooms",
    icon: /*#__PURE__*/React.createElement("path", {
      d: "M3 18v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5M3 18h18M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"
    })
  }, {
    k: D.metaLabels.capacity,
    val: "up to " + villa.capacity,
    icon: /*#__PURE__*/React.createElement("path", {
      d: "M16 19v-2a4 4 0 0 0-8 0v2M12 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
    })
  }, {
    k: D.metaLabels.food,
    val: D.foodValue,
    icon: /*#__PURE__*/React.createElement("path", {
      d: "M6 3v18M6 9c2.2 0 3.4-1.4 3.4-3.4V3M18 21V3c-2.6 1.2-3.8 3.6-3.8 6.2 0 2.4 1.2 3.4 3.8 3.8"
    })
  }, {
    k: D.metaLabels.timing,
    val: CFG.timings.checkIn + " / " + CFG.timings.checkOut,
    icon: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "9"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 7.5V12l3 2"
    }))
  }].map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "rounded-2xl border border-ink/10 bg-white/60 backdrop-blur px-3.5 py-3.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "grid place-items-center w-8 h-8 rounded-full bg-gold/12 text-gold"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "15",
    height: "15",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.7",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, t.icon)), /*#__PURE__*/React.createElement("div", {
    className: "mt-2.5 text-[.55rem] tracking-[.16em] uppercase text-moss"
  }, t.k), /*#__PURE__*/React.createElement("div", {
    className: "mt-1 text-[.84rem] leading-snug"
  }, t.val)))), villa.highlights && villa.highlights.length ? /*#__PURE__*/React.createElement("div", {
    className: "mt-3 rounded-2xl border border-ink/10 bg-sand/40 px-4 py-3.5 flex flex-wrap items-center gap-x-5 gap-y-2"
  }, villa.highlights.map((h, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    className: "inline-flex items-center gap-2 text-[.75rem] text-ink/68"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-gold text-[.7rem]"
  }, "\u25C6"), h))) : null), /*#__PURE__*/React.createElement("section", {
    className: "wrap pt-10 sm:pt-14 pb-8 grid lg:grid-cols-12 gap-[clamp(2rem,5vw,4rem)] items-start"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-7"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-3"
  }, D.aboutEyebrow), /*#__PURE__*/React.createElement("h2", {
    className: "serif text-[clamp(1.5rem,3.4vw,2.2rem)] leading-tight"
  }, D.aboutTitle), /*#__PURE__*/React.createElement("p", {
    className: "mt-4 text-[.94rem] leading-[1.75] text-ink/70"
  }, villa.blurb), /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-[.94rem] leading-[1.75] text-ink/70"
  }, villa.pool, ", ", villa.lawn.toLowerCase(), ", ", villa.bedrooms, " air-conditioned bedrooms for ", villa.capacity, " guests. Everything is inside the same gated property, so the quiet is real and the drive from Mumbai is one road."), /*#__PURE__*/React.createElement("div", {
    className: "mt-8 flex items-end justify-between gap-4"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold mb-2.5"
  }, D.amenitiesEyebrow), /*#__PURE__*/React.createElement("h3", {
    className: "serif text-[clamp(1.35rem,3vw,1.85rem)] leading-tight"
  }, D.amenitiesTitle)), /*#__PURE__*/React.createElement("a", {
    href: "villas.html#fixtures",
    className: "hidden sm:inline-block shrink-0 text-[.6rem] tracking-[.16em] uppercase text-ink/55 border-b border-ink/25 pb-0.5 hover:text-ink hover:border-ink transition-colors"
  }, D.fixturesLink)), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2"
  }, amenityListFor(villa).map(a => /*#__PURE__*/React.createElement("div", {
    key: a.id,
    title: a.d,
    className: "group rounded-xl border border-ink/10 bg-white/55 px-2.5 py-3 text-center transition-colors duration-400 hover:border-gold/50"
  }, /*#__PURE__*/React.createElement("div", {
    className: "serif text-[1.35rem] leading-none text-gold/85"
  }, a.icon), /*#__PURE__*/React.createElement("div", {
    className: "mt-1.5 text-[.6rem] leading-tight text-ink/72"
  }, a.t)))), /*#__PURE__*/React.createElement("a", {
    href: "villas.html#fixtures",
    className: "mt-3 inline-block sm:hidden text-[.6rem] tracking-[.16em] uppercase text-ink/55 border-b border-ink/25 pb-0.5"
  }, D.fixturesLink), /*#__PURE__*/React.createElement("div", {
    className: "mt-8 book-direct p-5 sm:p-7"
  }, /*#__PURE__*/React.createElement("div", {
    className: "absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gold/12 blur-2xl pointer-events-none"
  }), /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-goldsoft mb-3"
  }, D.bookDirect.eyebrow), /*#__PURE__*/React.createElement("h3", {
    className: "serif text-[clamp(1.35rem,3.2vw,1.95rem)] leading-tight text-ivory"
  }, D.bookDirect.title), /*#__PURE__*/React.createElement("ul", {
    className: "mt-4 space-y-2.5"
  }, D.bookDirect.points.map((p, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    className: "flex gap-2.5 text-[.83rem] leading-relaxed text-ivory/78"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-goldsoft mt-[3px]"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "11",
    height: "11",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "3",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "m4 12.5 5 5L20 6.5"
  }))), /*#__PURE__*/React.createElement("span", null, p)))), /*#__PURE__*/React.createElement("p", {
    className: "mt-4 pt-4 border-t border-ivory/15 text-[.76rem] leading-relaxed text-ivory/55"
  }, D.bookDirect.note), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'm interested in the " + villa.name + " at Nature Side Villa, Karjat. Please share your best direct rate."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "mt-4 inline-flex items-center gap-2 rounded-full bg-ivory text-ink px-5 py-3 text-[.64rem] tracking-[.18em] uppercase hover:bg-white transition-colors"
  }, CFG.concierge.escalateLabel, /*#__PURE__*/React.createElement("span", null, "\u2192")))), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-5 lg:sticky lg:top-24"
  }, /*#__PURE__*/React.createElement(BookingForm, {
    villa: villa,
    selectedAddons: selectedAddons,
    onToggleAddon: onToggleAddon
  }), /*#__PURE__*/React.createElement("p", {
    className: "mt-3 text-center text-[.64rem] leading-relaxed text-ink/45 px-2"
  }, D.addonHint))), /*#__PURE__*/React.createElement(AlsoLike, {
    currentId: villa.id,
    onOpen: onOpen
  }), /*#__PURE__*/React.createElement("section", {
    className: "bg-ink text-ivory py-11 sm:py-14"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap grid sm:grid-cols-3 gap-7 items-center"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-goldsoft mb-2"
  }, "Or simply call"), /*#__PURE__*/React.createElement("a", {
    href: tel,
    className: "serif text-[clamp(1.5rem,4vw,2.2rem)] hover:text-goldsoft transition-colors"
  }, CFG.contact.display)), /*#__PURE__*/React.createElement("p", {
    className: "text-[.85rem] leading-relaxed text-ivory/65"
  }, "One owner, 24\xD77. No call centre, no shared lead, no broker calling you twice."), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'd like to know more about " + villa.name + " at Nature Side Villa."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "justify-self-start sm:justify-self-end rounded-full bg-ivory text-ink px-6 py-3.5 text-[.66rem] tracking-[.18em] uppercase hover:bg-white transition-colors"
  }, "WhatsApp now"))));
}

/* ------------------------------------------------------------- concierge */
function Concierge() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{
    who: 'bot',
    text: CFG.concierge.greeting
  }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const boxRef = useRef(null);
  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [msgs, typing, open]);
  const answer = useCallback(q => {
    const text = q.toLowerCase();
    if (/owner|call|talk|whatsapp|contact|human|book|booking/.test(text)) return null;
    const rule = CFG.concierge.rules.find(r => r.k.some(k => text.includes(k)));
    return rule ? rule.a : CFG.concierge.fallback;
  }, []);
  const ask = q => {
    if (!q.trim()) return;
    setMsgs(m => m.concat({
      who: 'user',
      text: q
    }));
    setTyping(true);
    setInput("");
    setTimeout(() => {
      const a = answer(q);
      setTyping(false);
      setMsgs(m => m.concat(a ? {
        who: 'bot',
        text: a
      } : {
        who: 'escalate',
        text: "Taking you straight to the owner on WhatsApp."
      }));
      if (!a) setTimeout(() => window.open(wa("Hi, " + q), "_blank", "noopener"), 400);
    }, 520);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "cw"
  }, open && /*#__PURE__*/React.createElement("div", {
    className: "cw-panel mb-3 rounded-[18px] bg-ivory shadow-[0_40px_90px_-30px_rgba(22,33,28,.55)] border border-ink/12 overflow-hidden flex flex-col cw-bubble"
  }, /*#__PURE__*/React.createElement("div", {
    className: "bg-ink text-ivory px-4 py-3.5 flex items-center justify-between shrink-0"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-2.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-7 h-7 rounded-full bg-goldsoft/20 grid place-items-center text-[.6rem] tracking-wider"
  }, "NS"), /*#__PURE__*/React.createElement("div", {
    className: "leading-tight"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-[.78rem] tracking-[.1em]"
  }, "Villa concierge"), /*#__PURE__*/React.createElement("div", {
    className: "text-[.58rem] text-ivory/55 flex items-center gap-1.5"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-1.5 h-1.5 rounded-full bg-[#8fd28a]"
  }), " Online 24\xD77"))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setOpen(false),
    "aria-label": "Close concierge",
    className: "w-8 h-8 grid place-items-center rounded-full hover:bg-white/10 transition-colors"
  }, "\u2715")), /*#__PURE__*/React.createElement("div", {
    ref: boxRef,
    className: "px-3.5 py-4 space-y-2.5 overflow-y-auto grow",
    style: {
      WebkitOverflowScrolling: 'touch'
    }
  }, msgs.map((m, i) => m.who === 'user' ? /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-ink text-ivory px-3.5 py-2.5 text-[.82rem] leading-relaxed"
  }, m.text) : m.who === 'escalate' ? /*#__PURE__*/React.createElement("a", {
    key: i,
    href: wa("Hi, I'd like to ask about Nature Side Villa, Karjat."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "block rounded-2xl rounded-bl-sm bg-gold/15 border border-gold/35 px-3.5 py-3 text-[.82rem] text-ink hover:bg-gold/25 transition-colors"
  }, m.text, " ", /*#__PURE__*/React.createElement("span", {
    className: "underline"
  }, "Open chat \u2192")) : /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "mr-auto max-w-[88%] rounded-2xl rounded-bl-sm bg-white border border-ink/10 px-3.5 py-2.5 text-[.82rem] leading-relaxed text-ink/80"
  }, m.text)), typing && /*#__PURE__*/React.createElement("div", {
    className: "mr-auto rounded-2xl rounded-bl-sm bg-white border border-ink/10 px-3.5 py-3 flex gap-1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot w-1.5 h-1.5 rounded-full bg-ink/50"
  }), /*#__PURE__*/React.createElement("span", {
    className: "dot w-1.5 h-1.5 rounded-full bg-ink/50"
  }), /*#__PURE__*/React.createElement("span", {
    className: "dot w-1.5 h-1.5 rounded-full bg-ink/50"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "px-3 pb-2 flex flex-wrap gap-1.5 shrink-0"
  }, CFG.concierge.quickReplies.map(q => /*#__PURE__*/React.createElement("button", {
    key: q,
    onClick: () => ask(q),
    className: "rounded-full border border-ink/18 px-2.5 py-1.5 text-[.66rem] text-ink/70 hover:border-ink hover:text-ink transition-colors"
  }, q))), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      ask(input);
    },
    className: "p-2.5 pt-1 flex gap-2 border-t border-ink/10 shrink-0"
  }, /*#__PURE__*/React.createElement("input", {
    value: input,
    onChange: e => setInput(e.target.value),
    placeholder: "Type your question\u2026",
    className: "flex-1 rounded-full bg-white border border-ink/12 px-3.5 py-2 text-[.82rem] focus:outline-none focus:border-gold"
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    "aria-label": "Send",
    className: "w-9 h-9 shrink-0 grid place-items-center rounded-full bg-ink text-ivory hover:bg-inksoft transition-colors"
  }, "\u2192"))), /*#__PURE__*/React.createElement("div", {
    className: "flex items-center justify-end gap-2"
  }, !open && /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'd like to book a stay at Nature Side Villa, Karjat."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "hidden xs:inline-flex sm:inline-flex items-center gap-2 rounded-full bg-[#25D366] text-white pl-3.5 pr-4 py-2.5 text-[.68rem] tracking-[.12em] uppercase shadow-[0_18px_40px_-18px_rgba(37,211,102,.9)] hover:brightness-105 transition"
  }, "WhatsApp"), /*#__PURE__*/React.createElement("button", {
    onClick: () => setOpen(o => !o),
    "aria-label": "Open villa concierge",
    className: "fab relative w-14 h-14 rounded-full bg-ink text-ivory shadow-[0_22px_50px_-18px_rgba(22,33,28,.9)] grid place-items-center"
  }, open ? /*#__PURE__*/React.createElement("span", {
    className: "text-lg"
  }, "\u2715") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "22",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.5",
    strokeLinecap: "round"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M21 11.5a8.4 8.4 0 0 1-8.5 8.4 8.9 8.9 0 0 1-3.8-.8L3 21l1.9-5.5A8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5Z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.6",
    cy: "11.4",
    r: ".9",
    fill: "currentColor",
    stroke: "none"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12.4",
    cy: "11.4",
    r: ".9",
    fill: "currentColor",
    stroke: "none"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "16.2",
    cy: "11.4",
    r: ".9",
    fill: "currentColor",
    stroke: "none"
  })), /*#__PURE__*/React.createElement("span", {
    className: "absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-gold border-2 border-ink"
  })))));
}

/* ---------------------------------------------------------------- footer */
/* ------------------------------------------------------------- page shell */
function PageIntro({
  eyebrow,
  title,
  lead
}) {
  return /*#__PURE__*/React.createElement("section", {
    className: "page-intro relative bg-ivory overflow-hidden"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("p", {
    className: "eyebrow text-gold"
  }, eyebrow), /*#__PURE__*/React.createElement("h1", {
    id: "page-title",
    className: "serif mt-2.5 text-[clamp(2.05rem,5.4vw,3.5rem)] leading-[1.03]"
  }, title), /*#__PURE__*/React.createElement("p", {
    className: "mt-3.5 max-w-[54ch] text-[.94rem] leading-relaxed text-ink/70"
  }, lead)));
}

/* the four doors, so the home page sends people to the real pages */
function HomeDoors() {
  const DOORS = [{
    k: 'Stay',
    t: 'Villas',
    d: 'Six private pool villas, each with its own water, its own deck and its own rate.',
    href: 'villas.html'
  }, {
    k: 'Rates',
    t: 'Offers',
    d: 'Weekday pricing, season notes and what the optional extras actually cost.',
    href: 'offers.html'
  }, {
    k: 'Inside',
    t: 'Experiences',
    d: 'Food from the kitchen, bonfires, films from the estate and what guests said.',
    href: 'experiences.html'
  }, {
    k: 'Getting here',
    t: 'Visit',
    d: 'Savele Village, the drive from Mumbai or Pune, and the owner on the phone.',
    href: 'visit.html'
  }];
  return /*#__PURE__*/React.createElement("section", {
    className: "relative bg-ivory pb-[clamp(3rem,8vw,5.5rem)]",
    "aria-labelledby": "doors-title"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("h2", {
    id: "doors-title",
    className: "sr-only"
  }, "Explore the property"), /*#__PURE__*/React.createElement("div", {
    className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
  }, DOORS.map(d => /*#__PURE__*/React.createElement("a", {
    key: d.t,
    href: d.href,
    className: "door-card card-depth group block rounded-2xl border border-ink/12 bg-white/55 px-5 py-6"
  }, /*#__PURE__*/React.createElement("span", {
    className: "block text-[.54rem] tracking-[.24em] uppercase text-moss/80"
  }, d.k), /*#__PURE__*/React.createElement("span", {
    className: "mt-3 block serif text-[clamp(1.35rem,3vw,1.7rem)] leading-none"
  }, d.t), /*#__PURE__*/React.createElement("span", {
    className: "mt-3 block text-[.8rem] leading-relaxed text-ink/65"
  }, d.d), /*#__PURE__*/React.createElement("span", {
    className: "mt-4 inline-flex items-center gap-1.5 text-[.58rem] tracking-[.18em] uppercase text-ink/45 group-hover:text-moss"
  }, "Open", /*#__PURE__*/React.createElement("svg", {
    width: "10",
    height: "10",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M7 17 17 7M9 7h8v8"
  }))))))));
}

/* a slim hand-off strip so every page leads into the next one */
function NextStep({
  items
}) {
  return /*#__PURE__*/React.createElement("section", {
    className: "relative bg-ivory py-[clamp(2.2rem,5vw,3.4rem)]",
    "aria-label": "Keep exploring"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ink/12 pt-6"
  }, /*#__PURE__*/React.createElement("span", {
    className: "text-[.56rem] tracking-[.26em] uppercase text-ink/40"
  }, "Keep going"), items.map(it => /*#__PURE__*/React.createElement("a", {
    key: it.href + it.label,
    href: it.href,
    className: "foot-link inline-flex items-center gap-1.5 text-[.68rem] tracking-[.16em] uppercase text-ink/65 hover:text-moss"
  }, it.label, /*#__PURE__*/React.createElement("svg", {
    width: "9",
    height: "9",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.4",
    strokeLinecap: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M5 12h14M13 6l6 6-6 6"
  })))))));
}
function Footer() {
  return /*#__PURE__*/React.createElement("footer", {
    className: "foot-lav"
  }, /*#__PURE__*/React.createElement("div", {
    className: "foot-lav-glow",
    "aria-hidden": "true"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap relative pt-[clamp(2.1rem,4.6vw,3.3rem)]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex flex-col items-center text-center gap-4 pb-5"
  }, /*#__PURE__*/React.createElement("a", {
    href: "index.html",
    className: "group text-center",
    "aria-label": "Nature Side Resort, home"
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/logo-nature-side.png",
    alt: "Nature Side Resort, Savele Village, Karjat",
    width: "422",
    height: "437",
    decoding: "async",
    className: "foot-logo"
  }), /*#__PURE__*/React.createElement("span", {
    className: "mt-3 block text-[.52rem] tracking-[.32em] uppercase text-ink/45"
  }, "Savele Village \xB7 Karjat")), /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'd like to book a stay at Nature Side Villa, Karjat."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "inline-flex items-center gap-2 rounded-full border border-ink/25 px-4 py-2 text-[.58rem] tracking-[.16em] uppercase text-ink/70 hover:border-ink/60 hover:text-ink transition-colors duration-400"
  }, /*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "12",
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1a11 11 0 0 1-4-2.4 11 11 0 0 1-2.3-3.3c-.2-.6-.3-1.2 0-1.7.2-.4.8-1.2 1.1-1.3.3-.1.7-.1.9 0 .2.1.5.1.7.6l.7 1.5c.1.3 0 .5-.1.7l-.5.6c-.1.2-.3.3-.1.6a8 8 0 0 0 3.5 2.9c.3.1.5.1.7-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.2.1.4.2.5.3.1.3.1.6 0 1Z"
  })), "WhatsApp the owner"))), /*#__PURE__*/React.createElement("div", {
    className: "foot-hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "foot-frame"
  }, /*#__PURE__*/React.createElement("img", {
    src: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=72",
    alt: "A Nature Side villa in Karjat seen through the garden",
    loading: "lazy"
  }), /*#__PURE__*/React.createElement("span", {
    className: "foot-frametype"
  }, "Nature Side")), /*#__PURE__*/React.createElement("div", {
    className: "foot-plinth2",
    "aria-hidden": "true"
  })), /*#__PURE__*/React.createElement("div", {
    className: "wrap relative pt-[clamp(1.5rem,4vw,2.75rem)]"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pb-8 border-b border-ink/12"
  }, /*#__PURE__*/React.createElement("p", {
    className: "max-w-[34ch] text-[.7rem] leading-relaxed text-ink/50"
  }, "Six private pool villas in Savele Village. Booked direct, owner to guest.")), /*#__PURE__*/React.createElement("div", {
    className: "grid sm:grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-9 py-10"
  }, /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-4"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-[.56rem] tracking-[.26em] uppercase text-ink/45 mb-3.5"
  }, "Visit"), /*#__PURE__*/React.createElement("a", {
    href: CFG.location.mapUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    "aria-label": "Open the Nature Side Villa address in Google Maps",
    className: "foot-addr group block"
  }, /*#__PURE__*/React.createElement("address", {
    className: "not-italic serif text-[clamp(1.2rem,2.6vw,1.55rem)] leading-[1.35] group-hover:text-moss transition-colors duration-400"
  }, CFG.location.addressLine1, /*#__PURE__*/React.createElement("br", null), CFG.location.addressLine2, /*#__PURE__*/React.createElement("br", null), /*#__PURE__*/React.createElement("span", {
    className: "text-[.92rem] font-sans not-italic text-ink/62 tracking-normal",
    style: {
      fontFamily: "'Inter', sans-serif",
      letterSpacing: 0,
      fontSize: '.86rem'
    }
  }, CFG.location.addressLine3)), /*#__PURE__*/React.createElement("span", {
    className: "mt-2 inline-flex items-center gap-1.5 text-[.58rem] tracking-[.18em] uppercase text-ink/45 group-hover:text-moss transition-colors duration-400"
  }, "Open in Google Maps", /*#__PURE__*/React.createElement("svg", {
    width: "10",
    height: "10",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M7 17 17 7M9 7h8v8"
  })))), /*#__PURE__*/React.createElement("a", {
    href: CFG.location.directionsUrl,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "mt-4 inline-flex items-center gap-1.5 text-[.62rem] tracking-[.18em] uppercase text-moss foot-link"
  }, "Directions")), /*#__PURE__*/React.createElement("div", {
    className: "lg:col-span-4"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "text-[.56rem] tracking-[.26em] uppercase text-ink/45 mb-3.5"
  }, "Talk to the owner"), /*#__PURE__*/React.createElement("a", {
    href: tel,
    className: "foot-phone serif text-[clamp(1.5rem,3.6vw,2.15rem)] leading-none hover:text-moss transition-colors"
  }, CFG.contact.display), /*#__PURE__*/React.createElement("p", {
    className: "mt-4 text-[.8rem] leading-relaxed text-ink/62 max-w-[30ch]"
  }, "The owner's own number, answered 24\xD77. No call centre, no shared lead, no broker in between."), /*#__PURE__*/React.createElement("div", {
    className: "mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[.66rem] text-ink/55"
  }, /*#__PURE__*/React.createElement("span", null, "Check-in ", CFG.timings.checkIn), /*#__PURE__*/React.createElement("span", {
    className: "text-ink/25"
  }, "\xB7"), /*#__PURE__*/React.createElement("span", null, "Check-out ", CFG.timings.checkOut), /*#__PURE__*/React.createElement("span", {
    className: "text-ink/25"
  }, "\xB7"), /*#__PURE__*/React.createElement("span", null, "Open all year"))), /*#__PURE__*/React.createElement("div", {
    className: "sm:col-span-2 lg:col-span-4 grid grid-cols-2 gap-x-6 sm:gap-x-8"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "text-[.56rem] tracking-[.26em] uppercase text-ink/45 mb-3.5"
  }, "Explore"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2 text-[.86rem] text-ink/70"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "villas.html#villas",
    className: "foot-link"
  }, "Featured Stays")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "index.html#estate",
    className: "foot-link"
  }, "The Estate")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "villas.html#included",
    className: "foot-link"
  }, "What's included")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "villas.html#fixtures",
    className: "foot-link"
  }, "Villa fixtures")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "villas.html#addons",
    className: "foot-link"
  }, "Optional add-ons")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "experiences.html#gallery",
    className: "foot-link"
  }, "Gallery")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "experiences.html#reviews",
    className: "foot-link"
  }, "Guest reviews")))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", {
    className: "text-[.56rem] tracking-[.26em] uppercase text-ink/45 mb-3.5"
  }, "Book"), /*#__PURE__*/React.createElement("ul", {
    className: "space-y-2 text-[.86rem] text-ink/70"
  }, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: wa("Hi, I'd like to know the rates for Nature Side Villa, Karjat."),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "foot-link"
  }, "Rates")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "offers.html",
    className: "foot-link"
  }, "Offers")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "villas.html#villas",
    className: "foot-link"
  }, "All 6 villas")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "visit.html#visit",
    className: "foot-link"
  }, "Map & directions")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: tel,
    className: "foot-link"
  }, "Call the owner")))))), /*#__PURE__*/React.createElement("div", {
    className: "mt-6 pb-28 sm:pb-8 border-t border-ink/15 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-[.66rem] text-ink/50"
  }, /*#__PURE__*/React.createElement("p", null, "\xA9 ", new Date().getFullYear(), " Nature Side Villa, Savele Village, Karjat 410201, Maharashtra, India."), /*#__PURE__*/React.createElement("p", {
    className: "pr-14 sm:pr-0"
  }, "Site crafted by Ajet Solutions."))));
}
function App() {
  const PAGE = window.__PAGE__ || 'home';
  const [activeVilla, setActiveVilla] = useState(null);
  const [addons, setAddons] = useState([]);
  useReveal();
  useParallax();
  useScrollProgress();
  const toggleAddon = useCallback(id => {
    setAddons(prev => prev.indexOf(id) > -1 ? prev.filter(x => x !== id) : prev.concat([id]));
  }, []);
  const clearAddons = useCallback(() => setAddons([]), []);
  const open = useCallback(id => {
    setActiveVilla(id);
    if (history.replaceState) history.replaceState(null, '', '#villa-' + id);
    window.scrollTo({
      top: 0,
      behavior: 'auto'
    });
  }, []);
  const back = useCallback(() => {
    setActiveVilla(null);
    if (history.replaceState) history.replaceState(null, '', '#villas');
    setTimeout(() => {
      const el = document.getElementById('villas');
      if (el) window.scrollTo({
        top: el.offsetTop - 70,
        behavior: 'auto'
      });
    }, 30);
  }, []);

  /* villa details only exist on the villas page, so a reload or a shared
     link to villas.html#villa-x still opens the right villa */
  useEffect(() => {
    if (PAGE !== 'villas') {
      setActiveVilla(null);
      return;
    }
    const sync = () => {
      const hash = window.location.hash || '';
      const id = hash.replace('#villa-', '');
      if (hash.startsWith('#villa-') && CFG.villas.some(v => v.id === id)) {
        setActiveVilla(id);
        window.scrollTo({
          top: 0,
          behavior: 'auto'
        });
      } else {
        setActiveVilla(null);
        /* leaving a villa detail for a section on the same page: the native
           jump happened while the section was not rendered yet */
        const target = hash.slice(1);
        if (target) {
          let tries = 0;
          const go = () => {
            const el = document.getElementById(target);
            if (el) {
              const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 64;
              window.scrollTo({
                top: el.getBoundingClientRect().top + window.scrollY - navH - 14,
                behavior: 'auto'
              });
            } else if (tries++ < 40) requestAnimationFrame(go);
          };
          requestAnimationFrame(go);
        }
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [PAGE]);

  /* a link that arrives as villas.html#fixtures (or index.html#estate) has to
     wait for React to paint, so the native jump is retried for a moment */
  useEffect(() => {
    const hash = window.location.hash || '';
    if (!hash || hash.indexOf('#villa-') === 0) return;
    const id = hash.slice(1);
    let tries = 0;
    let raf = 0;
    const go = () => {
      const el = document.getElementById(id);
      if (el) {
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 64;
        window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - navH - 14,
          behavior: 'auto'
        });
        return;
      }
      if (tries++ < 50) raf = requestAnimationFrame(go);
    };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [PAGE]);
  const villa = PAGE === 'villas' && activeVilla ? CFG.villas.find(v => v.id === activeVilla) : null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "scroll-progress",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("span", null)), /*#__PURE__*/React.createElement(Header, null), villa ? /*#__PURE__*/React.createElement(VillaDetail, {
    villa: villa,
    onBack: back,
    onOpen: open,
    selectedAddons: addons,
    onToggleAddon: toggleAddon
  }) : /*#__PURE__*/React.createElement("main", null, PAGE === 'home' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Hero, null), /*#__PURE__*/React.createElement(Marquee, null), /*#__PURE__*/React.createElement(Estate, null), /*#__PURE__*/React.createElement(HomeDoors, null)), PAGE === 'villas' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageIntro, {
    eyebrow: "Stay",
    title: "Six villas, one owner, one honest rate",
    lead: "Pick the villa that fits the group, then read what comes with the stay, the fixtures inside each villa and the optional extras before you message the owner."
  }), /*#__PURE__*/React.createElement(Villas, {
    onOpen: open
  }), /*#__PURE__*/React.createElement(NextStep, {
    items: [{
      href: 'villas.html#included',
      label: "What's included"
    }, {
      href: 'villas.html#fixtures',
      label: 'Villa fixtures'
    }, {
      href: 'villas.html#addons',
      label: 'Add-ons'
    }, {
      href: 'offers.html',
      label: 'Offers'
    }]
  }), /*#__PURE__*/React.createElement(Included, null), /*#__PURE__*/React.createElement(Fixtures, null), /*#__PURE__*/React.createElement(Addons, {
    selected: addons,
    onToggle: toggleAddon,
    onClear: clearAddons
  }), /*#__PURE__*/React.createElement(NextStep, {
    items: [{
      href: 'offers.html',
      label: 'Offers & rates'
    }, {
      href: 'experiences.html',
      label: 'Experiences'
    }, {
      href: 'visit.html',
      label: 'How to get here'
    }]
  })), PAGE === 'offers' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageIntro, {
    eyebrow: "Offers",
    title: "Rates without the broker markup",
    lead: "The owner prices every stay himself, so weekday drops and long-stay pricing are a real conversation, not a banner code. Anything marked on request is quoted for your dates."
  }), /*#__PURE__*/React.createElement(Offers, null), /*#__PURE__*/React.createElement(NextStep, {
    items: [{
      href: 'villas.html',
      label: 'Pick a villa'
    }, {
      href: 'villas.html#addons',
      label: 'Add-ons'
    }, {
      href: 'visit.html',
      label: 'Plan the drive'
    }]
  })), PAGE === 'experiences' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageIntro, {
    eyebrow: "Experiences",
    title: "What the weekend actually feels like",
    lead: "Food from the in-house kitchen, bonfires after dark, films and photographs from the property, and what guests wrote after they left."
  }), /*#__PURE__*/React.createElement(Films, null), /*#__PURE__*/React.createElement(Gallery3D, null), /*#__PURE__*/React.createElement(Experiences, null), /*#__PURE__*/React.createElement(Reviews, null), /*#__PURE__*/React.createElement(NextStep, {
    items: [{
      href: 'villas.html',
      label: 'Villas'
    }, {
      href: 'villas.html#addons',
      label: 'Add-ons'
    }, {
      href: 'visit.html',
      label: 'Visit'
    }]
  })), PAGE === 'visit' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageIntro, {
    eyebrow: "Visit",
    title: "Savele Village, off the Karjat-Murbad road",
    lead: "The map opens straight into Google Maps, the drive from Mumbai, Pune and Navi Mumbai is below, and the owner answers his own phone."
  }), /*#__PURE__*/React.createElement(Visit, null), /*#__PURE__*/React.createElement(NextStep, {
    items: [{
      href: 'villas.html',
      label: 'Villas'
    }, {
      href: 'offers.html',
      label: 'Offers'
    }, {
      href: 'experiences.html',
      label: 'Experiences'
    }]
  })), /*#__PURE__*/React.createElement(Footer, null)), /*#__PURE__*/React.createElement(Concierge, null));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));