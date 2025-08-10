const lenis = new Lenis({
  duration: 2,
  easing: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smoothWheel: true,
  smoothTouch: false,
});

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);
const profile = document.querySelector(".profile")

async function fetchMe() {
  try {
    const res = await fetch("/api/users/me", {
      credentials: "include",
    });
    if (!res.ok) throw new Error(res.status);

    const user = await res.json();

    const mails = Array.isArray(user.mails) ? user.mails : [];
    const newMailCount = mails.filter(
      (m) => (m.isNew || String(m.type || "").toLowerCase() === "new")
    ).length;

    function renderMailsTo(containerSelector, mailsArr) {
      const box = document.querySelector(containerSelector);
      if (!box) return;

      box.innerHTML = "";
      if (!mailsArr.length) {
        box.innerHTML = '<div class="mailList__empty">Сообщений нет</div>';
        return;
      }

      const frag = document.createDocumentFragment();
      mailsArr.forEach((m) => {
        const isNew = String(m.type || "").toLowerCase() === "new";

        const item = document.createElement("div");
        item.className = `mailList__item pointer ${isNew ? "mailList__new" : "mailList__old"}`;
        item.onclick = async () => {
          document.querySelector(".message").classList.add("open--message");
          document.getElementById("title").innerText = m.text.includes("ключ") ? `Победа в ежежневной активности` : `Сообщение от администрации`;
          document.getElementById("time").innerText = new Date(m.createdAt).toLocaleString("ru-RU");
          marked.setOptions({
            gfm: true,
            breaks: true,
            smartLists: true,
            smartypants: true,
          });

          const dirtyHtml = marked.parse(m.text);
          const cleanHtml = DOMPurify.sanitize(dirtyHtml);

          document.getElementById("text").innerHTML = cleanHtml;
          document.body.style.overflow = "hidden !important";
          mailBox.classList.toggle("open1");
          item.classList.add("mailList__old")
          item.classList.remove("mailList__new")
          await fetch(`/api/mails/${m.id}/mark-old`, {
            method: "PATCH",
            credentials: "include",
          });

          const idx = mails.findIndex((mail) => mail.id === m.id);
          if (idx !== -1) mails.splice(idx, 1);

          const newCount = mails.filter(
            (mm) => (mm.isNew || String(mm.type || "").toLowerCase() === "new")
          ).length;

          openMailLink.innerHTML = `Почта ${newCount > 0
            ? `<span style="color:red; font-weight:600;">( ${newCount} )</span>`
            : ""
            }`;
          if (document.querySelector(`.id${m.id}`)) {
            document.querySelector(`.id${m.id}`).remove()
          }
        };
        const title = document.createElement("div");
        title.className = "mailList__title";
        title.textContent = m.text.includes("ключ") ? `Победа в ежежневной активности
                        `: `Сообщение от администрации`;

        const time = document.createElement("time");
        time.className = "mailList__time";
        if (m.createdAt) {
          time.dateTime = m.createdAt;
          time.textContent = new Date(m.createdAt).toLocaleString("ru-RU");
        }

        item.append(title, time);
        frag.appendChild(item);
      });

      box.appendChild(frag);
    }
    renderMailsTo("#mailList", mails);
    profile.innerHTML = `
      <div class="profile__item">
        <button class="profile__face pointer" type="button">
            <span>${user.personaName || "Без имени"}</span>
            <img src="${user.avatar}" alt="avatar">
        </button>
        <div id="mailBox" class="mailBox"></div>
        <ul class="profile__menu">
          <li class="profile__i">
              <a class="profile__link" href="activities.html">Активности на сайте</a>
          </li>
          <li class="profile__it">
              <a class="profile__link" href="#" id="openMail">
                Почта ${newMailCount > 0
        ? `<span style="color:red; font-weight:600;">( ${newMailCount} )</span>`
        : ""
      }
              </a>
          </li>
          <li class="profile__it">
              <a class="profile__link" href="http://dev.local:1337/api/auth/logout">Выход</a>
          </li>
        </ul>
      </div>
    `;

    const mailBox = document.getElementById("mailBox");
    const item = document.querySelector(".profile__item");
    const openMailLink = document.getElementById("openMail");

    document.querySelector(".profile__face").onclick = () =>
      item.classList.toggle("open");
    if (mails.length === 0) {
      mailBox.innerHTML = '<div class="mailBox__empty">Сообщений нет</div>';
    } else {
      mails.forEach((m) => {
        const isNew = m.isNew || String(m.type || "").toLowerCase() === "new";
        if (m.type !== "new") return;
        const div = document.createElement("div");
        div.className = `mailBox__message pointer id${m.id}`;
        div.innerHTML = m.text.includes("ключ") ? `<h1>Победа в ежежневной активности</h1>
                         <h4>${new Date(m.createdAt).toLocaleString("ru-RU")}</h4>` : `<h1>Сообщение от администрации</h1>
                         <h4>${new Date(m.createdAt).toLocaleString("ru-RU")}</h4>`;
        div.onclick = async () => {
          document.querySelector(".message").classList.add("open--message");
          document.getElementById("title").innerText = m.text.includes("ключ") ? `Победа в ежежневной активности` : `Сообщение от администрации`;
          document.getElementById("time").innerText = new Date(m.createdAt).toLocaleString("ru-RU");
          marked.setOptions({
            gfm: true,
            breaks: true,
            smartLists: true,
            smartypants: true,
          });

          const dirtyHtml = marked.parse(m.text);

          const cleanHtml = DOMPurify.sanitize(dirtyHtml);

          document.getElementById("text").innerHTML = cleanHtml;
          document.body.style.overflow = "hidden !important";
          mailBox.classList.toggle("open1");

          await fetch(`/api/mails/${m.id}/mark-old`, {
            method: "PATCH",
            credentials: "include",
          });

          const idx = mails.findIndex((mail) => mail.id === m.id);
          if (idx !== -1) mails.splice(idx, 1);

          const newCount = mails.filter(
            (mm) => (mm.isNew || String(mm.type || "").toLowerCase() === "new")
          ).length;

          openMailLink.innerHTML = `Почта ${newCount > 0
            ? `<span style="color:red; font-weight:600;">( ${newCount} )</span>`
            : ""
            }`;

          div.remove();
          renderMailsTo("#mailList", mails);
        };
        mailBox.appendChild(div);
      });
    }

    const a = document.createElement("a");
    a.href = "/mails.html";
    a.innerText = "Посмотреть все письма";
    mailBox.appendChild(a);

    openMailLink.addEventListener("click", (e) => {
      e.preventDefault();
      mailBox.classList.toggle("open1");
      item.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      const isClickInside =
        mailBox.contains(e.target) || openMailLink.contains(e.target);
      if (!isClickInside && mailBox.classList.contains("open1")) {
        mailBox.classList.remove("open1");
        item.classList.remove("open");
      }
    });
  } catch (e) {
    console.log(e);
  }
}

fetchMe();

document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".header");
  const toggle = document.querySelector(".header__toggle");
  const items = gsap.utils.toArray(".header__item");
  const menu = document.querySelector(".header__menu");
  const ico = toggle.querySelector(".fa-solid")
  const made = document.querySelector(".made-by")


  const mql = window.matchMedia("(max-width: 550px)");
  let tl;
  function handleMenuByWidth(e) {
    if (e.matches) {
      menu.style.display = "none";
      if (tl) tl.kill();

      tl = gsap.timeline({ paused: true, reversed: true })
        .to(header, {
          height: "100vh",
          duration: 0.6,
          ease: "power2.out",
          onStart() {
            menu.style.display = "flex";
          }
        })
        .from(items, {
          x: () => gsap.utils.random(-window.innerWidth, window.innerWidth),
          y: () => gsap.utils.random(-window.innerHeight, window.innerHeight),
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "back.out(1.2)"
        }, "-=0.3");
    } else {
      if (tl) tl.kill();
      header.style.height = "";
      menu.style.display = "flex";
    }
  }

  mql.addListener(handleMenuByWidth);
  handleMenuByWidth(mql);

  document.querySelectorAll(".header__link").forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      if (mql.matches) {
        ico.classList.toggle("fa-xmark");
        ico.classList.toggle("fa-bars-staggered");
        made.classList.add("hidden");
        gsap.set(".header__menu", { y: "-100vh", delay: 1 })
        if (tl) tl.reversed() ? tl.play() : tl.reverse();
      }
      const href = link.getAttribute("href");
      const [path, hash] = href.split('#');

      if (path && path !== window.location.pathname) {
        window.location.href = href;
        return;
      }

      if (hash) {
        const target = document.getElementById(hash);
        if (target) {
          lenis.scrollTo(target, { offset: -200 });

          ScrollTrigger.refresh();
        }
      }
    });
  });

  toggle.addEventListener("click", () => {
    if (!mql.matches || !tl) return;
    ico.classList.toggle("fa-xmark")
    ico.classList.toggle("fa-bars-staggered")
    made.classList.toggle("hidden")

    if (tl.reversed()) {
      tl.play()
      gsap.set(".header__menu", { y: "0vh" })
    }
    else {
      gsap.set(".header__menu", { y: "-100vh", delay: 1 })
      tl.reverse();
    }
  });
});

function closeMessage() {
  document.querySelector(".message").classList.remove("open--message")
}