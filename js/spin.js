const searchBtn = document.getElementById('searchBtn');
(async () => {
  const btn = document.getElementById('spinBtn');
  const box = document.querySelector(".spin__side img")
  const modal = document.getElementById("modal")
  async function checkStatus() {
    try {
      const res = await fetch('/api/spin/status', {
        credentials: 'include'
      });
      if (res.status === 401) {
        btn.textContent = 'Пожалуйста, войдите в систему.';
        btn.disabled = true;
        btn.onclick = () => window.location.href = "http://dev.local:1337/api/auth/steam"
        btn.disabled = false
        searchBtn.textContent = 'Пожалуйста, войдите в систему.';
        searchBtn.disabled = true;
        searchBtn.onclick = () => window.location.href = "http://dev.local:1337/api/auth/steam"
        searchBtn.disabled = false
        return;
      }
      const { canSpin } = await res.json();
      btn.disabled = !canSpin;
      btn.textContent = canSpin ? 'Крутить бесплатно' : 'Вы уже крутили сегодня';
      if (!canSpin) {
        box.src = "assets/images/giftOpen.webp"
        box.style.height = "45%"
      }


    } catch (e) {
      console.error(e);
    }
  }

  async function spin() {
    btn.disabled = true;
    try {
      const res = await fetch('/api/spin', {
        method: 'POST',
        credentials: 'include'
      });
      if (!res.ok) {
        return;
      }
      const { won, key } = await res.json();
      box.src = "assets/images/giftOpen.webp"
      box.style.height = "45%"
      modal.style.display = "flex"
      if (won) {
        modal.innerHTML = `
          <h1 class="title">Удача на вашей стороне!</h1>
          <h6>Ваш ключ:   <strong>${key}</strong></h6>
          <span>Ключ вы сможете найти у себя на почте</span>
        `
        modal.style.backgroundColor = "var(--darkred-color)"
        const div = document.createElement("div");
        div.className = `mailBox__message pointer`;
        div.innerHTML = `<h1>Победа в ежежневной активности</h1>
                         <h4>${new Date().toLocaleString("ru-RU")}</h4>`

        const newCount = document.getElementById("mailBox").childNodes.length
        const openMailLink = document.getElementById("openMail");
        openMailLink.innerHTML = `Почта ${newCount > 0
          ? `<span style="color:red; font-weight:600;">( ${newCount} )</span>`
          : ""
          }`;
        div.onclick = async () => {
          document.querySelector(".message").classList.add("open--message");
          document.getElementById("title").innerText = `Победа в ежежневной активности`
          document.getElementById("time").innerText = new Date().toLocaleString("ru-RU");
          document.getElementById("text").innerText = `<h1>Вы выиграли ключ для игры</h1><h3 style="color: red">КЛЮЧ: ${key}</h3>`;
          document.body.style.overflow = "hidden !important";
          mailBox.classList.toggle("open1");

          const newCount = document.getElementById("mailBox").childNodes.length - 1

          openMailLink.innerHTML = `Почта ${newCount > 0
            ? `<span style="color:red; font-weight:600;">( ${newCount} )</span>`
            : ""
            }`;

          div.remove();
        };
        mailBox.prepend(div);
      } else {
        modal.innerHTML = `
          <h1 class="title">Сегодня в коробке ничего нет! Заходите завтра!</h1>
        `
      }
    } catch (e) {
      console.error(e);
    }
  }

  btn.addEventListener('click', spin);
  await checkStatus();

  const API = {
    register: '/api/blackhole/register',
    status:   '/api/blackhole/status'
  };
  const widget = document.getElementById('blackhole-widget');
  let timerInterval = null;
  let statusInterval = null;

  // —————— Cookie Helpers —————————————
  function setCookie(name, value, ms) {
    const expires = new Date(Date.now() + ms).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; sameSite=lax`;
  }
  function getCookie(name) {
    return document.cookie.split('; ').reduce((r, v) => {
      const [k, ...vs] = v.split('=');
      return k === name ? decodeURIComponent(vs.join('=')) : r;
    }, '');
  }
  function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; sameSite=lax`;
  }

  // —————— Утилиты ——————————————————
  function clearTimers() {
    if (timerInterval) clearInterval(timerInterval);
    if (statusInterval) clearInterval(statusInterval);
    timerInterval = statusInterval = null;
  }
  function formatTime(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(total / 3600)).padStart(2,'0');
    const m = String(Math.floor((total % 3600)/60)).padStart(2,'0');
    const s = String(total % 60).padStart(2,'0');
    return `${h}:${m}:${s}`;
  }

  // —————— Рендер-сущности —————————————————
  function renderError(msg) {
    clearTimers();
    widget.innerHTML = `<p>${msg}</p>`;
  }
  function renderNoDraw() {
    clearTimers();
    widget.innerHTML = `<p>Розыгрышей не запланировано.</p>`;
  }
  function renderRegister() {
    clearTimers();
    widget.innerHTML = `<button id="bh-register-btn">Регистрация на розыгрыш</button>`;
    document.getElementById('bh-register-btn')
      .addEventListener('click', async () => {
        try {
          const res = await fetch(API.register, {
            method: 'POST', credentials: 'include'
          });
          if (!res.ok) throw new Error();
          const { drawTime } = await res.json();
          const ms = new Date(drawTime).getTime() - Date.now();
          setCookie('bh_drawTime', drawTime, ms);
          renderTimer(drawTime);
        } catch {
          renderError('Ошибка регистрации.');
        }
      });
  }
  function renderTimer(drawTime) {
    clearTimers();
    const endTs = new Date(drawTime).getTime();
    widget.innerHTML = `
      <h2>Вы зарегистрированы!</h2>
      <p>До закрытия розыгрыша: <span id="bh-timer"></span></p>
    `;
    const span = document.getElementById('bh-timer');
    function tick() {
      const diff = endTs - Date.now();
      if (diff <= 0) {
        clearTimers();
        deleteCookie('bh_drawTime');
        loadStatus();
        statusInterval = setInterval(loadStatus, 60_000);
      } else {
        span.textContent = formatTime(diff);
      }
    }
    tick();
    timerInterval = setInterval(tick, 1000);
  }
  function renderAwaitResult() {
    clearTimers();
    widget.innerHTML = `<h2>Ожидаем результат розыгрыша…</h2>`;
    statusInterval = setInterval(loadStatus, 60_000);
  }
  function renderWin(key) {
    clearTimers();
    setCookie('bh_result', 'won', 3 * 60 * 60 * 1000);
    setCookie('bh_key', key,   3 * 60 * 60 * 1000);
    widget.innerHTML = `
      <h1>Поздравляем!</h1>
      <p>Вы выиграли ключ:</p>
      <pre style="font-size:1.2em;">${key}</pre>
    `;
  }
  function renderLose() {
    clearTimers();
    setCookie('bh_result', 'lost', 3 * 60 * 60 * 1000);
    widget.innerHTML = `<h2>К сожалению, вы не выиграли.</h2>`;
  }
  function renderExpired() {
    clearTimers();
    widget.innerHTML = `<h2>Розыгрышей не запланировано.</h2>`;
  }

  // —————— Основная логика ——————————————————
  async function loadStatus() {
    // 1) Если уже есть результат в куке — сразу показываем
    const resCookie = getCookie('bh_result');
    if (resCookie === 'won') return renderWin(getCookie('bh_key'));
    if (resCookie === 'lost') return renderLose();

    // 2) Если есть кука с drawTime — показываем таймер
    const drawCookie = getCookie('bh_drawTime');
    if (drawCookie) return renderTimer(drawCookie);

    // 3) Запрашиваем статус у сервера
    let data;
    try {
      const res = await fetch(API.status, {
        method: 'GET', credentials: 'include'
      });
      if (!res.ok) throw new Error();
      data = await res.json();
    } catch {
      return renderError('Не удалось получить статус.');
    }

    // 4) Разбираем ответ
    if (data.active === true && data.finished === false) {
      // регистрация идёт
      return data.registered
        ? renderTimer(data.drawTime)
        : renderRegister();
    }
    if (data.active === false && data.finished === false) {
      // прошло drawTime, но результат ещё не распределён
      return renderAwaitResult();
    }
    if (data.finished === true) {
      // результаты готовы, но не старше 3ч
      return data.won
        ? renderWin(data.key)
        : renderLose();
    }
    if (data.message === 'Draw expired' || data.message === 'Срок показа результата истёк') {
      return renderExpired();
    }
    // нет розыгрышей
    return renderNoDraw();
  }

  // —————— Запускаем ——————————————————
  loadStatus();
})();

