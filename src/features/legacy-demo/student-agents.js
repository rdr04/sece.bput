(() => {
  const noMotion = { play() {}, stop() {} };
  if (
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !window.gsap
  ) {
    window.__sece_agents = noMotion;
    return;
  }

  const gsap = window.gsap;
  const selectAll = (selector, root = document) =>
    Array.from(root.querySelectorAll(selector));
  const random = (max) => Math.random() * max;
  let enabled = true;
  let booted = false;
  let ready = false;
  let dashboardChrome = false;
  let sessionId = 0;
  let activeCount = 0;
  let queue = [];
  let liveTimelines = [];
  let currentBuild = [];
  let observer = null;
  let bootTimeline = null;
  let laps = 0;
  let layer;
  let hud;
  let boot;
  let agents;
  let counter = { value: 0 };
  let idleCall = null;

  function element(tag, className, html) {
    const node = document.createElement(tag);
    node.className = className;
    if (html) node.innerHTML = html;
    return node;
  }

  function splitText(node) {
    if (node.querySelector(".sx-w") && node.__originalHtml != null) {
      node.innerHTML = node.__originalHtml;
    } else {
      node.__originalHtml = node.innerHTML;
    }

    const words = [];
    const characters = [];
    (function walk(parent) {
      Array.from(parent.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const fragment = document.createDocumentFragment();
          child.nodeValue.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              fragment.appendChild(document.createTextNode(" "));
              return;
            }
            const word = element("span", "sx-w");
            part.split("").forEach((character) => {
              const span = element("span", "sx-c");
              span.textContent = character;
              word.appendChild(span);
              characters.push(span);
            });
            fragment.appendChild(word);
            words.push(word);
          });
          parent.replaceChild(fragment, child);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    })(node);
    return { words, characters };
  }

  function add(build, selector, type, kids) {
    selectAll(selector).forEach((node) => {
      if (!node.getClientRects().length) return;
      build.push({
        element: node,
        type,
        kids: kids ? selectAll(kids, node) : null,
      });
    });
  }

  function definitions(kind) {
    const build = [];
    const addTargets = (selector, type, kids) =>
      add(build, selector, type, kids);

    if (kind === "overview" || kind === "profile") {
      if (!dashboardChrome) {
        addTargets(".dash-header .brand", "brand");
        addTargets(
          ".dash-header .dash-actions",
          "stagger",
          ".dash-icon,.dash-profile",
        );
        addTargets(".dash-sidebar", "stagger", ".dash-label,.dash-nav");
        addTargets(".dash-bottom", "fade");
        dashboardChrome = true;
      }
      if (kind === "overview") {
        const page = "#dash-overview ";
        addTargets(`${page}.dash-intro .eyebrow`, "text");
        addTargets(`${page}.dash-intro h1`, "words");
        addTargets(`${page}.dash-intro p:not(.eyebrow)`, "text");
        addTargets(`${page}.dash-demo`, "fade");
        addTargets(`${page}.dash-hero`, "box");
        addTargets(`${page}.dash-hero .eyebrow`, "text");
        addTargets(`${page}.dash-hero h2`, "words");
        addTargets(`${page}.dash-hero-copy p:not(.eyebrow)`, "text");
        addTargets(`${page}.dash-hero button`, "fade");
        addTargets(`${page}.dash-metrics`, "stagger", ".metric");
        addTargets(
          `${page}.dash-lower .dash-card`,
          "stagger",
          "h2,.dash-caption,.dash-item",
        );
      } else {
        const page = "#dash-profile ";
        addTargets(`${page}.head .eyebrow`, "text");
        addTargets(`${page}.head h1`, "words");
        addTargets(`${page}.head > div > p:last-child`, "text");
        addTargets(`${page}.preview`, "fade");
        addTargets(`${page}.cover`, "box");
        addTargets(`${page}.avatar`, "box");
        addTargets(`${page}.who h2`, "words");
        addTargets(`${page}.who > p`, "text");
        addTargets(`${page}.status`, "fade");
        addTargets(`${page}.actions`, "stagger", ".action");
        addTargets(`${page}.tabs`, "stagger", "span");
        addTargets(`${page}.details-top`, "fade");
        addTargets(`${page}.fields`, "stagger", ".field");
        addTargets(`${page}.interests`, "stagger", "h3,.chip");
        addTargets(`${page}.footnote`, "text");
      }
    } else {
      const page = "#dash-profile ";
      addTargets(`${page}.head .eyebrow`, "text");
      addTargets(`${page}.head h1`, "words");
      addTargets(`${page}.head > div > p:last-child`, "text");
      addTargets(`${page}.preview`, "fade");
    }
    return build;
  }

  function hide(item) {
    const node = item.element;
    if (item.type === "text" || item.type === "words") {
      item.split = splitText(node);
      gsap.set(item.type === "text" ? item.split.characters : item.split.words, {
        autoAlpha: 0,
      });
    } else if (item.type === "stagger") {
      gsap.set(item.kids, { autoAlpha: 0 });
    } else if (item.type === "brand") {
      item.split = splitText(node.querySelector("span"));
      item.logo = node.querySelector("img");
      gsap.set([item.logo].concat(item.split.characters), { autoAlpha: 0 });
    } else {
      gsap.set(node, { autoAlpha: 0 });
    }
  }

  function show(item) {
    item.done = true;
    gsap.set(
      [item.element]
        .concat(
          item.kids || [],
          item.split ? item.split.characters.concat(item.split.words) : [],
          item.logo || [],
        ),
      {
        clearProps: "opacity,visibility,transform,filter,clipPath",
      },
    );
  }

  function reveal(item) {
    const node = item.element;
    const timeline = gsap.timeline();
    if (item.type === "text") {
      timeline.to(item.split.characters, {
        autoAlpha: 1,
        duration: 0.02,
        stagger: Math.min(0.02, 0.9 / item.split.characters.length),
      });
    } else if (item.type === "words") {
      timeline.fromTo(
        item.split.words,
        { autoAlpha: 0, y: 26, filter: "blur(10px)" },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.1,
        },
      );
    } else if (item.type === "stagger") {
      timeline.fromTo(
        item.kids,
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.07 },
      );
    } else if (item.type === "brand") {
      timeline
        .fromTo(
          item.logo,
          { autoAlpha: 0, scale: 0.3, rotate: -120 },
          {
            autoAlpha: 1,
            scale: 1,
            rotate: 0,
            duration: 0.9,
            ease: "back.out(1.6)",
          },
        )
        .to(item.split.characters, { autoAlpha: 1, duration: 0.02, stagger: 0.04 }, "<.2");
    } else if (item.type === "fade") {
      timeline.fromTo(
        node,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" },
      );
    } else {
      timeline.fromTo(
        node,
        { autoAlpha: 1, clipPath: "inset(0 100% 0 0)" },
        { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power3.out" },
      );
    }
    timeline.eventCallback("onComplete", () => show(item));
    return timeline;
  }

  function wander(agent) {
    if (agent.busy || !enabled || !booted) return;
    agent.tween = gsap.to(agent.element, {
      x: 20 + random(innerWidth - 120),
      y: 60 + random(innerHeight - 140),
      duration: 1.6 + random(1.6),
      ease: "power2.inOut",
      onComplete() {
        agent.delay = gsap.delayedCall(random(0.8), wander, [agent]);
      },
    });
  }

  function nearestAgent(rect) {
    let best = null;
    let distance = Infinity;
    agents.forEach((agent) => {
      if (agent.busy) return;
      const nextDistance = Math.hypot(
        gsap.getProperty(agent.element, "x") - rect.left,
        gsap.getProperty(agent.element, "y") - rect.top,
      );
      if (nextDistance < distance) {
        distance = nextDistance;
        best = agent;
      }
    });
    return best;
  }

  function run(item, agent, id) {
    const rect = item.element.getBoundingClientRect();
    function end() {
      if (id !== sessionId) return;
      agent.busy = false;
      activeCount--;
      wander(agent);
      pump();
      check(id);
    }
    if (!enabled || !rect.width || !rect.height) {
      show(item);
      end();
      return;
    }

    const frame = element(
      "div",
      "sx-fr",
      `<b style="background:${agent.color};color:${agent.textColor}">${agent.name}</b><i style="left:-5px;top:-5px"></i><i style="right:-5px;top:-5px"></i><i style="left:-5px;bottom:-5px"></i><i style="right:-5px;bottom:-5px"></i>`,
    );
    frame.style.borderColor = agent.color;
    frame.style.background = `${agent.color}14`;
    layer.appendChild(frame);
    gsap.set(frame, {
      left: rect.left,
      top: rect.top,
      width: 0,
      height: 0,
      autoAlpha: 0,
    });

    const timeline = gsap.timeline({
      onComplete() {
        frame.remove();
        const index = liveTimelines.indexOf(timeline);
        if (index > -1) liveTimelines.splice(index, 1);
        end();
      },
    });
    liveTimelines.push(timeline);
    timeline
      .to(agent.element, {
        x: rect.left,
        y: rect.top,
        duration: 0.4,
        ease: "power3.inOut",
      })
      .set(frame, { autoAlpha: 1 })
      .to(agent.element, {
        x: rect.right,
        y: rect.bottom,
        duration: 0.5,
        ease: "power2.inOut",
      })
      .to(frame, { width: rect.width, height: rect.height, duration: 0.5 }, "<")
      .add(reveal(item), "-=0.3")
      .to(frame, { autoAlpha: 0, duration: 0.25 }, "<+.5");
  }

  function pump() {
    if (!booted || !enabled) return;
    let stagger = 0;
    const id = sessionId;
    while (queue.length && activeCount < 7) {
      const item = queue[0];
      const agent = nearestAgent(item.element.getBoundingClientRect());
      if (!agent) break;
      queue.shift();
      agent.busy = true;
      if (idleCall) {
        idleCall.kill();
        idleCall = null;
      }
      if (agent.tween) agent.tween.kill();
      if (agent.delay) agent.delay.kill();
      activeCount++;
      gsap.delayedCall(stagger * 0.1, () => {
        if (id === sessionId) run(item, agent, id);
      });
      stagger++;
    }
  }

  function check(id) {
    if (id !== sessionId || !booted || !enabled || queue.length || activeCount)
      return;
    if (currentBuild.every((item) => item.done)) {
      finish(id);
      return;
    }
    if (!idleCall) {
      idleCall = gsap.delayedCall(2.5, () => {
        idleCall = null;
        if (id === sessionId && booted && !queue.length && !activeCount)
          finish(id);
      });
    }
  }

  function finish(id) {
    if (id !== sessionId || !booted) return;
    booted = false;
    if (idleCall) {
      idleCall.kill();
      idleCall = null;
    }
    if (observer) observer.disconnect();
    currentBuild.forEach(show);
    currentBuild = [];
    agents.forEach((agent) => {
      if (agent.tween) agent.tween.kill();
      if (agent.delay) agent.delay.kill();
    });
    gsap.to(agents.map((agent) => agent.element), {
      scale: 0,
      autoAlpha: 0,
      duration: 0.35,
      ease: "back.in(2)",
      stagger: 0.03,
      onComplete() {
        if (id === sessionId) layer.style.display = "none";
      },
    });
    gsap.to(hud, {
      autoAlpha: 0,
      duration: 0.3,
      onComplete() {
        if (id === sessionId) hud.style.display = "none";
      },
    });
  }

  function cancel() {
    sessionId++;
    if (bootTimeline) bootTimeline.kill();
    if (observer) observer.disconnect();
    if (idleCall) {
      idleCall.kill();
      idleCall = null;
    }
    liveTimelines.forEach((timeline) => timeline.kill());
    liveTimelines = [];
    queue = [];
    activeCount = 0;
    if (layer) selectAll(".sx-fr", layer).forEach((frame) => frame.remove());
    if (agents) {
      agents.forEach((agent) => {
        agent.busy = false;
        if (agent.tween) agent.tween.kill();
        if (agent.delay) agent.delay.kill();
      });
    }
    currentBuild.forEach(show);
    currentBuild = [];
    if (boot) gsap.set(boot, { autoAlpha: 0 });
  }

  function setup() {
    if (ready) return;
    ready = true;
    layer = element("div", "");
    layer.id = "sx-agents";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    const palette = [
      ["Resistor", "#ffd60a", "#111"],
      ["Capacitor", "#30d158", "#06240f"],
      ["Diode", "#ff6bb5", "#3a0020"],
      ["Antenna", "#4c9bff", "#00183a"],
      ["Signal", "#a78bfa", "#1a0a4a"],
      ["Circuit", "#ff9f0a", "#2a1500"],
      ["Filter", "#ff5a4f", "#2a0500"],
      ["Modem", "#32d3e6", "#00262b"],
      ["Sensor", "#1d1d1f", "#fff"],
      ["Voltage", "#0071e3", "#fff"],
      ["Wafer", "#34c759", "#052b12"],
      ["Logic", "#ff2d55", "#fff"],
    ];
    agents = palette.map(([name, color, textColor]) => {
      const agent = element(
        "div",
        "sx-ag",
        `<svg viewBox="0 0 16 16"><path d="M1 1l5 13 2-5 5-2z" fill="${color}" stroke="#fff" stroke-width="1"/></svg><span style="background:${color};color:${textColor}">${name}</span>`,
      );
      layer.appendChild(agent);
      gsap.set(agent, {
        x: random(innerWidth - 80),
        y: 60 + random(innerHeight - 140),
        scale: 0,
        transformOrigin: "0 0",
      });
      return { element: agent, name, color, textColor, busy: false };
    });
    hud = element(
      "div",
      "",
      '<span class="dot"></span><span id="sx-hc">12 agents live</span><button type="button" role="switch" aria-checked="true"><i></i><span id="sx-hs">Agents on</span></button>',
    );
    hud.id = "sx-hud";
    document.body.appendChild(hud);
    boot = element(
      "div",
      "",
      '<div class="ring"></div><div>Booting agents <b id="sx-bc">00</b>/12</div>',
    );
    boot.id = "sx-boot";
    document.body.appendChild(boot);
    gsap.set(boot, { autoAlpha: 0 });

    hud.querySelector("button").addEventListener("click", function () {
      enabled = !enabled;
      this.setAttribute("aria-checked", String(enabled));
      hud.classList.toggle("off", !enabled);
      document.getElementById("sx-hs").textContent = enabled
        ? "Agents on"
        : "Agents off";
      document.getElementById("sx-hc").textContent = enabled
        ? "12 agents live"
        : "0 agents";
      layer.classList.toggle("off", !enabled);
      if (!enabled) cancel();
      else agents.forEach(wander);
    });
  }

  function play(kind) {
    if (!ready && !kind) return;
    setup();
    cancel();
    layer.style.display = "";
    layer.classList.remove("off");
    hud.style.display = "";
    gsap.killTweensOf(hud);
    gsap.set(hud, { autoAlpha: 1 });
    if (!kind || !enabled) {
      agents.forEach(wander);
      return;
    }

    const build = definitions(kind);
    if (!build.length) return;
    const id = sessionId;
    currentBuild = build;
    build.forEach(hide);
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            const item = entry.target.__sxBuild;
            if (item && id === sessionId) {
              queue.push(item);
              pump();
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px" },
      );
      build.forEach((item) => {
        item.element.__sxBuild = item;
        observer.observe(item.element);
      });
    } else {
      queue.push(...build);
    }
    booted = false;
    counter.value = 0;
    document.getElementById("sx-bc").textContent = "00";
    agents.forEach((agent) => {
      gsap.killTweensOf(agent.element);
      gsap.set(agent.element, {
        x: random(innerWidth - 80),
        y: 60 + random(innerHeight - 140),
        scale: 0,
        autoAlpha: 1,
      });
    });
    gsap.set(boot, { autoAlpha: 1 });
    const firstLap = laps++ === 0;
    bootTimeline = gsap
      .timeline({
        onComplete() {
          if (id !== sessionId) return;
          booted = true;
          agents.forEach(wander);
          pump();
          check(id);
        },
      })
      .to(counter, {
        value: 12,
        duration: firstLap ? 0.9 : 0.55,
        ease: "none",
        onUpdate() {
          document.getElementById("sx-bc").textContent = (
            "0" + Math.round(counter.value)
          ).slice(-2);
        },
      })
      .to(boot, { autoAlpha: 0, duration: 0.4 }, "+=0.08")
      .to(
        agents.map((agent) => agent.element),
        { scale: 1, duration: 0.45, ease: "back.out(2.2)", stagger: 0.07 },
      );
  }

  function stop() {
    if (!ready) return;
    cancel();
    dashboardChrome = false;
    laps = 0;
    layer.style.display = "none";
    hud.style.display = "none";
  }

  window.__sece_agents = { play, stop };
})();
