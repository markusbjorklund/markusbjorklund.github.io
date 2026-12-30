// ---------- Greeting ----------

(function () {
  const showTime = 2000; // how long each language is shown (ms)
  const fadeTime = 400;  // should match the transition time on the h1 (ms)
  // Greetings by the visitor's local time: Swedish, Finnish, English (the last one stays)
  const morning = ["God morgon, jag är Markus.", "Huomenta, olen Markus.", "Good morning, I'm Markus."];
  const day = ["Hej, jag är Markus.", "Moi, olen Markus.", "Hello, I'm Markus."];
  const evening = ["God kväll, jag är Markus.", "Hyvää iltaa, olen Markus.", "Good evening, I'm Markus."];
  const night = ["Vaken än? Jag är Markus.", "Vielä hereillä? Olen Markus.", "Still up? I'm Markus."];

  const hour = new Date().getHours();
  let greetings = night;                            // 23-05
  if (hour >= 5 && hour < 10) greetings = morning;  // 05-10
  else if (hour >= 10 && hour < 17) greetings = day; // 10-17
  else if (hour >= 17 && hour < 23) greetings = evening; // 17-23

  const languages = ["sv", "fi", "en"];
  const heading = document.getElementById("greeting");
  let current = 0;

  function show() {
    heading.lang = languages[current];
    heading.textContent = greetings[current];
    heading.style.opacity = 1;
    if (current < greetings.length - 1) {
      setTimeout(next, showTime);
    }
  }

  function next() {
    heading.style.opacity = 0;
    current++;
    setTimeout(show, fadeTime);
  }

  show();
})();

// ---------- Age and year ----------

(function () {
  const today = new Date();
  const born = new Date(1978, 0, 13); // months start at 0
  let age = today.getFullYear() - born.getFullYear();
  const hadBirthday = today.getMonth() > born.getMonth() ||
    (today.getMonth() === born.getMonth() && today.getDate() >= born.getDate());
  if (!hadBirthday) age--;
  document.getElementById("age").textContent = age;
  document.getElementById("year").textContent = today.getFullYear();
})();

// ---------- Drawings ----------

// Show the next drawing on every visit, and let the dots switch between them:
// cabin, music, home automation, film, workout, code
(function () {
  const names = ["Cabin", "Music", "Home automation", "Film", "Workout", "Code"];
  const scenes = document.querySelectorAll(".scene");
  const dots = document.querySelector(".dots");

  function show(index) {
    scenes.forEach(function (scene, i) { scene.toggleAttribute("hidden", i !== index); });
    [...dots.children].forEach(function (dot, i) {
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    try { localStorage.setItem("scene", index); } catch (e) { /* storage is blocked */ }
  }

  names.forEach(function (name, i) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", name);
    dot.addEventListener("click", function () { show(i); });
    // With a mouse it is enough to point at a dot
    dot.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") show(i); });
    dots.append(dot);
  });

  let current = 0;
  try {
    const last = parseInt(localStorage.getItem("scene"), 10);
    if (last >= 0) current = (last + 1) % scenes.length;
  } catch (e) { /* storage is blocked, keep the cabin */ }
  show(current);
})();

// Easter egg: the clock in the workout drawing shows the visitor's own time
(function () {
  // Each digit is drawn with the segments of a digital display, 6 wide and 12 high
  const segments = { a: "0 0h6", b: "6 0v6", c: "6 6v6", d: "0 12h6", e: "0 6v6", f: "0 0v6", g: "0 6h6" };
  const digits = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
  const positions = [474, 483, 499, 508];
  const clock = document.getElementById("clock");

  function draw() {
    const now = new Date();
    const time = String(now.getHours()).padStart(2, "0") + String(now.getMinutes()).padStart(2, "0");
    let path = "M494 50v.5M494 56v.5"; // the colon
    for (let i = 0; i < 4; i++) {
      for (const name of digits[time[i]]) {
        path += "M" + positions[i] + " 47m" + segments[name];
      }
    }
    clock.setAttribute("d", path);
  }

  draw();
  setInterval(draw, 1000);
})();

// ---------- Light switch ----------

// Easter egg: click the profile picture to switch the lights on and off.
// Five quick clicks blow the fuse.
(function () {
  const avatar = document.querySelector(".avatar");
  const fuse = document.getElementById("fuse");
  let dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  let clicks = 0;
  let timer;

  function setLights(isDark) {
    dark = isDark;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }

  function blowFuse() {
    fuse.textContent = "";
    fuse.hidden = false;
    setTimeout(function () { fuse.textContent = "Oops. You blew a fuse."; }, 700);
    setTimeout(function () { fuse.textContent = "Rebooting the house…"; }, 2700);
    setTimeout(function () { fuse.hidden = true; setLights(dark); }, 4500);
  }

  avatar.addEventListener("click", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { clicks = 0; }, 1000);
    clicks++;
    if (clicks === 5) {
      clicks = 0;
      blowFuse();
    } else {
      setLights(!dark);
    }
  });
})();

// ---------- The page from 2007 ----------

// Easter egg: click the year in the footer to travel back to 2007
(function () {
  const year = document.getElementById("year");
  const page = document.getElementById("page2007");
  const thisYear = new Date().getFullYear();
  const countdown = document.getElementById("countdown");
  const touch = window.matchMedia("(pointer: coarse)");
  let travelling = false;

  year.addEventListener("click", function () {
    if (travelling) return;
    travelling = true;
    let shown = thisYear;

    // On touch screens the finger covers the small year, so count on the whole screen
    countdown.hidden = !touch.matches;

    (function tick() {
      year.textContent = shown;
      countdown.textContent = shown;
      if (shown > 2007) {
        shown--;
        setTimeout(tick, touch.matches ? 70 : 45);
      } else {
        setTimeout(arrive, touch.matches ? 600 : 350);
      }
    })();
  });

  function arrive() {
    page.showModal();
    page.focus();
    page.scrollTop = 0;
    countdown.hidden = true;
    // Show the first text by itself, so it is clear that the words can be tapped
    if (touch.matches) setTimeout(function () { if (page.open && !current) showAtWord(words[0]); }, 700);
  }

  document.getElementById("back").addEventListener("click", function () { page.close(); });

  // Also runs when the page is closed with Esc
  page.addEventListener("close", function () {
    hideTip();
    year.textContent = thisYear;
    travelling = false;
  });

  // The words show a text that follows the mouse. On touch screens, tap a word:
  // the text then sits above it, where the finger does not cover it.
  const tip = document.getElementById("tip");
  const bar = page.querySelector(".time-bar");
  const words = page.querySelectorAll("[data-tip]");
  let current = null;

  function openTip(word) {
    if (current) current.classList.remove("active");
    current = word;
    word.classList.add("active");
    tip.textContent = word.dataset.tip;
    tip.style.width = word.dataset.width ? word.dataset.width + "px" : "";
    tip.hidden = false;
  }

  function placeTip(left, above, below, preferAbove) {
    const top = bar.getBoundingClientRect().bottom + 5;
    const topIfAbove = above - tip.offsetHeight;
    const fitsAbove = topIfAbove >= top;
    const fitsBelow = below + tip.offsetHeight <= window.innerHeight - 5;
    const useAbove = preferAbove ? fitsAbove : fitsAbove && !fitsBelow;
    tip.style.left = Math.max(5, Math.min(left, window.innerWidth - tip.offsetWidth - 5)) + "px";
    tip.style.top = (useAbove ? topIfAbove : below) + "px";
  }

  function hideTip() {
    tip.hidden = true;
    if (current) current.classList.remove("active");
    current = null;
  }

  function showAtWord(word) {
    const box = word.getClientRects()[0];
    openTip(word);
    placeTip(box.left, box.top - 6, box.bottom + 6, true);
  }

  words.forEach(function (word) {
    word.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      openTip(word);
      placeTip(e.clientX - 60, e.clientY - 20, e.clientY + 20, false);
    });
    word.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hideTip(); });
    word.addEventListener("focus", function () { if (word.matches(":focus-visible")) showAtWord(word); });
    word.addEventListener("blur", hideTip);
  });

  page.addEventListener("click", function (e) {
    const word = e.target.closest("[data-tip]");
    if (!word) return hideTip();
    e.preventDefault();
    if (touch.matches) showAtWord(word);
  });
  page.addEventListener("scroll", hideTip);
})();

// ---------- Tab title ----------

// The title shrugs while the visitor is on another tab
(function () {
  const title = document.title;
  document.addEventListener("visibilitychange", function () {
    document.title = document.hidden ? "¯\\_(ツ)_/¯" : title;
  });
})();
