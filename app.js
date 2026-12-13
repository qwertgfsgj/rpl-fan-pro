const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

const urlParams = new URLSearchParams(window.location.search);
let balance = parseInt(urlParams.get('bal')) || 100;
let wins = parseInt(urlParams.get('wins')) || 0;
let isVip = urlParams.get('vip') === '1';
let savedFavs = (urlParams.get('favs') || "").split(',').filter(Boolean);

function updateUI() {
    document.getElementById('ui-balance').innerText = balance;
    document.getElementById('prof-bal').innerText = balance;
    document.getElementById('prof-wins').innerText = wins;
    if (isVip) {
        document.getElementById('vip-badge').style.display = 'inline-block';
        document.getElementById('prof-status').innerText = '👑 VIP-Болельщик (x2 награды)';
        document.getElementById('prof-status').style.color = 'var(--gold)';
        document.querySelectorAll('.reward-val').forEach(el => el.innerText = '200');
        document.getElementById('tip-1').innerHTML = '🔓 <b>VIP-аналитика:</b> Обе забьют (ОЗ) • Коэф. 1.78';
        document.getElementById('tip-2').innerHTML = '🔓 <b>VIP-аналитика:</b> Тотал больше 2.5 • Коэф. 1.92';
        document.getElementById('tip-3').innerHTML = '🔓 <b>VIP-аналитика:</b> Победа Зенита Ф1 (-1.5) • Коэф. 1.85';
    }
    if (tg.initDataUnsafe?.user) {
        document.getElementById('prof-name').innerText = tg.initDataUnsafe.user.first_name;
    }
    renderFavSummary();
}

function val(id) { return document.getElementById(id).value; }

// Прошедшие матчи с полным разбором (открываются по клику как в Google)
const recentMatches = [
    {
        id: "m1", date: "06.12.2026 • 17-й тур", home: "Спартак", away: "Динамо М", score: "1 : 3", winner: "Динамо М",
        goals: "⚽ 14' Тюкавин (0:1), ⚽ 38' Угальде (1:1), ⚽ 61' Бителло (1:2), ⚽ 84' Тюкавин (1:3)",
        stats: "Владение: 54% — 46% • Удары в створ: 4 — 7 • Угловые: 6 — 4"
    },
    {
        id: "m2", date: "05.12.2026 • 17-й тур", home: "Зенит", away: "Балтика", score: "1 : 1", winner: "Ничья",
        goals: "⚽ 29' Глушенков (1:0), ⚽ 77' Лисакович (1:1)",
        stats: "Владение: 67% — 33% • Удары в створ: 8 — 3 • Угловые: 9 — 2"
    },
    {
        id: "m3", date: "05.12.2026 • 17-й тур", home: "Родина", away: "ЦСКА", score: "7 : 3", winner: "Родина",
        goals: "⚽ 11', 24', 52' Тимошенко, ⚽ 19' Обляков, ⚽ 44', 68' Гордюшенко, ⚽ 71' Мусаев, ⚽ 81' Файзуллаев",
        stats: "Владение: 48% — 52% • Удары в створ: 11 — 6 • Сенсация тура"
    },
    {
        id: "m4", date: "06.12.2026 • 17-й тур", home: "Краснодар", away: "Рубин", score: "1 : 0", winner: "Краснодар",
        goals: "⚽ 64' Кордоба (пас — Сперцян)",
        stats: "Владение: 61% — 39% • Удары в створ: 6 — 2 • Сухой матч Агкацева"
    }
];

const rList = document.getElementById('recent-matches-list');
recentMatches.forEach(m => {
    rList.innerHTML += `
        <div class="card card-clickable" onclick="openMatchModal('${m.id}')">
            <div style="display:flex; justify-content:space-between;"><span class="badge badge-done">${m.date}</span><span style="font-size:11px; color:#60a5fa;">Разбор матча ›</span></div>
            <div class="teams-row"><span>${m.home}</span><span class="score-box">${m.score}</span><span>${m.away}</span></div>
        </div>`;
});

function openMatchModal(id) {
    const m = recentMatches.find(x => x.id === id);
    document.getElementById('modal-content').innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <span class="badge badge-done">${m.date}</span>
            <button onclick="document.getElementById('detail-modal').classList.remove('open')" style="background:none; border:none; color:var(--muted); font-size:20px;">✕</button>
        </div>
        <div style="text-align:center; margin:12px 0;">
            <div style="font-size:18px; font-weight:800;">${m.home} — ${m.away}</div>
            <div style="font-size:28px; font-weight:900; color:var(--green); margin:6px 0;">${m.score}</div>
            <div style="font-size:12px; color:var(--gold);">Победитель: ${m.winner}</div>
        </div>
        <div class="card" style="background:#070b14; margin-top:12px;">
            <div style="font-size:12px; color:var(--muted); margin-bottom:6px; font-weight:700;">ХРОНОЛОГИЯ ГОЛОВ:</div>
            <div style="font-size:13px; line-height:1.5;">${m.goals}</div>
        </div>
        <div class="card" style="background:#070b14;">
            <div style="font-size:12px; color:var(--muted); margin-bottom:6px; font-weight:700;">СТАТИСТИКА МАТЧА:</div>
            <div style="font-size:13px;">${m.stats}</div>
        </div>`;
    document.getElementById('detail-modal').classList.add('open');
}

const teams = [
    { pos: 1, name: "Динамо М", g: 17, diff: "+12", pts: 36 },
    { pos: 2, name: "Зенит", g: 17, diff: "+18", pts: 35 },
    { pos: 3, name: "Краснодар", g: 17, diff: "+6", pts: 31 },
    { pos: 4, name: "Спартак", g: 17, diff: "+14", pts: 31 },
    { pos: 5, name: "ЦСКА", g: 17, diff: "-1", pts: 26 },
    { pos: 6, name: "Рубин", g: 17, diff: "0", pts: 24 },
    { pos: 7, name: "Балтика", g: 17, diff: "+5", pts: 24 },
    { pos: 8, name: "Ростов", g: 17, diff: "+2", pts: 24 },
    { pos: 9, name: "Кр. Советов", g: 17, diff: "-3", pts: 22 },
    { pos: 10, name: "Родина", g: 17, diff: "-10", pts: 18 },
    { pos: 11, name: "Локомотив", g: 17, diff: "-3", pts: 18 },
    { pos: 12, name: "Ахмат", g: 17, diff: "-3", pts: 18 },
    { pos: 13, name: "Оренбург", g: 17, diff: "-3", pts: 18 },
    { pos: 14, name: "Динамо Мх", g: 17, diff: "-11", pts: 17 },
    { pos: 15, name: "Акрон", g: 17, diff: "-13", pts: 13 },
    { pos: 16, name: "Факел", g: 17, diff: "-12", pts: 11 }
];
const tbody = document.getElementById('standings-body');
teams.forEach(t => {
    tbody.innerHTML += `<tr><td>${t.pos}</td><td><strong>${t.name}</strong></td><td class="num">${t.g}</td><td class="num">${t.diff}</td><td class="num"><strong>${t.pts}</strong></td></tr>`;
});

const squadData = [
    { id: "glushenkov", club: "Зенит", name: "М. Глушенков", full: "Максим Глушенков", age: "27 лет", pos: "ПЗ", games: 16, goals: 12, assists: 5, rating: "7.8", last: "vs Балтика (1:1) — 90 мин, 1 гол (Оценка 7.9)\nvs Кр. Советов (3:1) — 2 гола + пас (Оценка 8.8)" },
    { id: "sobolev", club: "Зенит", name: "А. Соболев", full: "Александр Соболев", age: "29 лет", pos: "НП", games: 17, goals: 11, assists: 4, rating: "7.5", last: "vs Балтика (1:1) — 78 мин, 3 удара (Оценка 7.1)\nvs Кр. Советов (3:1) — 1 гол (Оценка 7.8)" },
    { id: "wendel", club: "Зенит", name: "Вендел", full: "Маркус Вендел", age: "29 лет", pos: "ПЗ", games: 15, goals: 3, assists: 8, rating: "7.7", last: "vs Балтика (1:1) — 90 мин, ассист (Оценка 7.6)\nvs Ахмат (2:0) — 90 мин, 94% точных пасов" },
    { id: "tyukavin", club: "Динамо М", name: "К. Тюкавин", full: "Константин Тюкавин", age: "24 года", pos: "НП", games: 17, goals: 8, assists: 2, rating: "7.4", last: "vs Спартак (3:1) — 85 мин, дубль (Оценка 8.6)\nvs Факел (2:0) — 1 гол (Оценка 7.7)" },
    { id: "bitello", club: "Динамо М", name: "Бителло", full: "Жоао Бителло", age: "26 лет", pos: "ПЗ", games: 16, goals: 4, assists: 7, rating: "7.6", last: "vs Спартак (3:1) — 90 мин, 1+1 (Оценка 8.4)\nvs Факел (2:0) — 1 гол (Оценка 7.8)" },
    { id: "cordoba", club: "Краснодар", name: "Д. Кордоба", full: "Джон Кордоба", age: "33 года", pos: "НП", games: 16, goals: 7, assists: 1, rating: "7.4", last: "vs Рубин (1:0) — 90 мин, победный гол (Оценка 7.9)\nvs Локомотив (2:2) — 1 гол (Оценка 7.5)" },
    { id: "spertsyan", club: "Краснодар", name: "Э. Сперцян", full: "Эдуард Сперцян", age: "26 лет", pos: "ПЗ", games: 17, goals: 6, assists: 5, rating: "7.6", last: "vs Рубин (1:0) — 90 мин, ассист (Оценка 7.8)\nvs Локомотив (2:2) — 1 гол (Оценка 7.7)" },
    { id: "ugalde", club: "Спартак", name: "М. Угальде", full: "Манфред Угальде", age: "24 года", pos: "НП", games: 17, goals: 6, assists: 2, rating: "7.2", last: "vs Динамо М (1:3) — 90 мин, 1 гол (Оценка 7.3)\nvs Оренбург (2:0) — 1 гол (Оценка 7.6)" },
    { id: "barco", club: "Спартак", name: "Э. Барко", full: "Эсекьель Барко", age: "27 лет", pos: "ПЗ", games: 16, goals: 5, assists: 6, rating: "7.5", last: "vs Динамо М (1:3) — 90 мин, ассист (Оценка 7.4)\nvs Оренбург (2:0) — 1+1 (Оценка 8.3)" },
    { id: "oblyakov", club: "ЦСКА", name: "И. Обляков", full: "Иван Обляков", age: "28 лет", pos: "ПЗ", games: 17, goals: 7, assists: 2, rating: "7.3", last: "vs Родина (3:7) — 90 мин, 1 гол (Оценка 7.2)\nvs Ростов (1:0) — победный гол (Оценка 8.0)" },
    { id: "fayzullaev", club: "ЦСКА", name: "А. Файзуллаев", full: "Аббосбек Файзуллаев", age: "23 года", pos: "ПЗ", games: 16, goals: 3, assists: 5, rating: "7.4", last: "vs Родина (3:7) — 74 мин, 1 гол (Оценка 7.4)\nvs Ростов (1:0) — 82 мин (Оценка 7.1)" }
];

let currentClub = "Зенит";

function filterClub(clubName, btn) {
    currentClub = clubName;
    document.querySelectorAll('.c-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderSquad();
}

function renderSquad() {
    const ptbody = document.getElementById('players-tbody');
    ptbody.innerHTML = "";
    squadData.filter(p => p.club === currentClub).forEach(p => {
        const isFav = savedFavs.includes(p.id);
        ptbody.innerHTML += `
            <tr>
                <td onclick="openPlayerModal('${p.id}')" style="cursor:pointer;"><strong style="color:#60a5fa; text-decoration:underline;">${p.name}</strong></td>
                <td class="num" style="color:var(--muted);">${p.pos}</td>
                <td class="num">${p.games}</td>
                <td class="num" style="color:var(--green); font-weight:bold;">${p.goals}+${p.assists}</td>
                <td class="num"><button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${p.id}')">${isFav ? '★' : '☆'}</button></td>
            </tr>`;
    });
}

function openPlayerModal(id) {
    const p = squadData.find(x => x.id === id);
    document.getElementById('modal-content').innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <span class="badge badge-top">${p.club} • ${p.pos}</span>
            <button onclick="document.getElementById('detail-modal').classList.remove('open')" style="background:none; border:none; color:var(--muted); font-size:20px;">✕</button>
        </div>
        <div style="font-size:20px; font-weight:800;">${p.full}</div>
        <div style="font-size:13px; color:var(--muted); margin-top:2px;">Возраст: ${p.age} • Средняя оценка: <b style="color:var(--gold);">${p.rating}</b></div>
        <div class="stat-grid">
            <div class="stat-box"><div style="font-size:18px; font-weight:800;">${p.games}</div><div style="font-size:11px; color:var(--muted);">Матчей</div></div>
            <div class="stat-box"><div style="font-size:18px; font-weight:800; color:var(--green);">${p.goals}</div><div style="font-size:11px; color:var(--muted);">Голов</div></div>
            <div class="stat-box"><div style="font-size:18px; font-weight:800; color:#60a5fa;">${p.assists}</div><div style="font-size:11px; color:var(--muted);">Ассистов</div></div>
        </div>
        <div class="card" style="background:#070b14; margin-top:8px;">
            <div style="font-size:11px; color:var(--muted); margin-bottom:6px; font-weight:700;">ПОСЛЕДНИЕ ИГРЫ В СЕЗОНЕ:</div>
            <div style="font-size:13px; white-space:pre-line; line-height:1.5;">${p.last}</div>
        </div>`;
    document.getElementById('detail-modal').classList.add('open');
}

function closeModal(e) {
    if (e.target.id === 'detail-modal') {
        document.getElementById('detail-modal').classList.remove('open');
    }
}

function renderFavSummary() {
    document.getElementById('fav-count').innerText = savedFavs.length;
    const box = document.getElementById('my-favs-box');
    if (savedFavs.length === 0) {
        box.innerHTML = "Нажми на синее имя игрока в таблице для просмотра досье, или на ☆ для подписки.";
        return;
    }
    box.innerHTML = squadData.filter(p => savedFavs.includes(p.id)).map(p => `<b>${p.name}</b> (${p.club})`).join(" • ");
}

function toggleFav(id) {
    if (savedFavs.includes(id)) {
        savedFavs = savedFavs.filter(x => x !== id);
    } else {
        savedFavs.push(id);
    }
    renderSquad();
    renderFavSummary();
}

function savePlayers() { sendAction('fav_players', { players: savedFavs }); }

function spinWheel() {
    if (balance < 50) {
        tg.showAlert("Недостаточно монет! Пополни баланс через @fwgegs.");
        return;
    }
    document.getElementById('spin-btn').disabled = true;
    const prizes = [
        { text: "+150 🪙 ДЖЕКПОТ!", diff: 100 },
        { text: "+75 🪙 ВЫИГРЫШ!", diff: 25 },
        { text: "+25 🪙 ВОЗВРАТ ПОЛОВИНЫ", diff: -25 },
        { text: "+200 🪙 СУПЕРПРИЗ!", diff: 150 }
    ];
    const win = prizes[Math.floor(Math.random() * prizes.length)];
    document.getElementById('wheel-text').innerText = "КРУТИМ...";
    setTimeout(() => {
        document.getElementById('wheel-text').innerText = win.text;
        sendAction('roulette', { prize: win.text, diff: win.diff });
    }, 700);
}

function buyShopItem(item, cost) {
    if (item === 'vip' && isVip) { tg.showAlert("VIP-статус уже активен!"); return; }
    if (balance < cost) { tg.showAlert(`Нужно ${cost} 🪙!`); return; }
    sendAction('buy_shop', { item: item, cost: cost });
}

function buyCoins() { tg.openTelegramLink("https://" + "t.me/fwgegs"); }
function openClub(domain) { tg.openLink("https://" + domain); }

function switchTab(tabName, el) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('page-' + tabName).classList.add('active');
    el.classList.add('active');
}

function sendAction(type, payload) {
    if (type === 'predict' && (payload.score.startsWith(':') || payload.score.endsWith(':'))) {
        tg.showAlert("Укажи счёт обеих команд!");
        return;
    }
    tg.sendData(JSON.stringify({ action: type, ...payload }));
}

updateUI();
renderSquad();

const API_KEY = "bf962c636a3a008999f244f1f3999e74";

async function loadDynamicMatches() {
    const upBox = document.getElementById('upcoming-matches-list');
    const cacheKey = 'rpl_hub_fixtures_v3';
    const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    
    let fixtures = [];
    if (cached && (Date.now() - cached.time < 7200000)) {
        fixtures = cached.data;
    } else if (API_KEY && !API_KEY.includes("СЮДА_ВСТАВЬ")) {
        try {
            const leagues = Array(39, 140, 235);
            for (const lg of leagues) {
                const res = await fetch('https://' + 'v3.football.api-sports.io/fixtures?league=' + lg + '&next=2', {
                    headers: { 'x-apisports-key': API_KEY }
                });
                const json = await res.json();
                if (json.response) fixtures.push(...json.response);
            }
            if (fixtures.length > 0) {
                localStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), data: fixtures }));
            }
        } catch (e) { console.log("Ошибка API:", e); }
    }

    if (fixtures.length > 0) {
        upBox.innerHTML = "";
        fixtures.forEach((f, idx) => {
            const status = f.fixture.status.short;
            if (Array('FT', 'AET', 'PEN').includes(status)) return;
            
            const dateObj = new Date(f.fixture.date);
            const dateStr = dateObj.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) + ' • ' + dateObj.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
            const mName = `${f.teams.home.name} - ${f.teams.away.name}`;
            const vipText = isVip ? '🔓 <b>VIP-аналитика:</b> Высокий шанс ОЗ или ТБ 2.5' : '🔒 <b>VIP-аналитика:</b> Доступно с VIP-статусом';

            upBox.innerHTML += `
                <div class="card">
                    <div style="display:flex; justify-content:space-between;"><span class="badge badge-top">${f.league.name} • ${dateStr}</span><span style="font-size:11px; color:var(--gold);">+<span class="reward-val">${isVip ? 200 : 100}</span> 🪙</span></div>
                    <div class="teams-row"><span>${f.teams.home.name}</span><span style="color:var(--muted); font-size:13px;">VS</span><span>${f.teams.away.name}</span></div>
                    <div class="vip-tip">${vipText}</div>
                    <div class="predict-box">
                        <input type="number" id="dyn_h_${idx}" min="0" max="15" placeholder="0"><span>:</span><input type="number" id="dyn_a_${idx}" min="0" max="15" placeholder="0">
                        <button class="btn" onclick="sendAction('predict', {match: '${mName}', score: val('dyn_h_${idx}')+':'+val('dyn_a_${idx}')})">Поставить</button>
                    </div>
                </div>`;
        });
    } else {
        upBox.innerHTML = `
            <div class="card">
                <div style="display:flex; justify-content:space-between;"><span class="badge badge-top">Ла Лига • 20.12 • 20:30</span><span style="font-size:11px; color:var(--gold);">+<span class="reward-val">${isVip ? 200 : 100}</span> 🪙</span></div>
                <div class="teams-row"><span>Реал Мадрид</span><span style="color:var(--muted); font-size:13px;">VS</span><span>Севилья</span></div>
                <div class="predict-box">
                    <input type="number" id="fb_h" min="0" max="15" placeholder="0"><span>:</span><input type="number" id="fb_a" min="0" max="15" placeholder="0">
                    <button class="btn" onclick="sendAction('predict', {match: 'Реал Мадрид - Севилья', score: val('fb_h')+':'+val('fb_a')})">Поставить</button>
                </div>
            </div>`;
    }
}

loadDynamicMatches();

