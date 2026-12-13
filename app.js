const tg = window.Telegram?.WebApp || {
    expand: () => {},
    showAlert: (msg) => alert(msg),
    sendData: (data) => alert("Тест отправки: " + data),
    openTelegramLink: (url) => window.open(url, "_blank"),
    openLink: (url) => window.open(url, "_blank"),
    initDataUnsafe: {}
};
tg.expand();

const urlParams = new URLSearchParams(window.location.search);
let balance = parseInt(urlParams.get('bal')) || 100;
let wins = parseInt(urlParams.get('wins')) || 0;
let savedFavs = (urlParams.get('favs') || "").split(',').filter(Boolean);

document.getElementById('ui-balance').innerText = balance;
document.getElementById('prof-bal').innerText = balance;
document.getElementById('prof-wins').innerText = wins;
if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
    document.getElementById('prof-name').innerText = tg.initDataUnsafe.user.first_name;
}

function val(id) { return document.getElementById(id).value; }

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

const topPlayers = [
    { id: "glushenkov", name: "Максим Глушенков", club: "Зенит", stats: "12 голов + 5 пасов" },
    { id: "sobolev", name: "Александр Соболев", club: "Зенит", stats: "11 голов + 4 паса" },
    { id: "tyukavin", name: "Константин Тюкавин", club: "Динамо М", stats: "8 голов + 2 паса" },
    { id: "cordoba", name: "Джон Кордоба", club: "Краснодар", stats: "7 голов + 1 пас" },
    { id: "oblyakov", name: "Иван Обляков", club: "ЦСКА", stats: "7 голов + 2 паса" },
    { id: "ugalde", name: "Манфред Угальде", club: "Спартак", stats: "6 голов" },
    { id: "batrakov", name: "Алексей Батраков", club: "Локомотив", stats: "Лидер атак" }
];

const pList = document.getElementById('players-list');
topPlayers.forEach(p => {
    const isFav = savedFavs.includes(p.id);
    pList.innerHTML += `<div class="player-row"><div><div style="font-weight:700;font-size:14px;">${p.name} <span style="color:var(--accent);font-size:12px;">(${p.club})</span></div><div style="font-size:12px;color:var(--muted);margin-top:2px;">Статистика: ${p.stats}</div></div><button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${p.id}', this)">${isFav ? '★ Слежу' : '☆ Следить'}</button></div>`;
});

function toggleFav(id, btn) {
    if (savedFavs.includes(id)) {
        savedFavs = savedFavs.filter(x => x !== id);
        btn.classList.remove('active');
        btn.innerText = '☆ Следить';
    } else {
        savedFavs.push(id);
        btn.classList.add('active');
        btn.innerText = '★ Слежу';
    }
}

function savePlayers() {
    sendAction('fav_players', { players: savedFavs });
}

function spinWheel() {
    if (balance < 50) {
        tg.showAlert("Недостаточно монет! Пополни баланс через менеджера @fwgegs.");
        return;
    }
    const prizes = [
        { text: "+150 🪙 ДЖЕКПОТ!", diff: 100 },
        { text: "+75 🪙 ВЫИГРЫШ!", diff: 25 },
        { text: "+25 🪙 УТЕШИТЕЛЬНЫЙ ПРИЗ", diff: -25 },
        { text: "VIP-СТАТУС НА 24 ЧАСА!", diff: -50 },
        { text: "+200 🪙 СУПЕРПРИЗ!", diff: 150 }
    ];
    const win = prizes[Math.floor(Math.random() * prizes.length)];
    document.getElementById('wheel-text').innerText = "КРУТИМ...";
    setTimeout(() => {
        document.getElementById('wheel-text').innerText = win.text;
        sendAction('roulette', { prize: win.text, diff: win.diff });
    }, 800);
}

function buyCoins() {
    tg.openTelegramLink("https://" + "t.me/fwgegs");
}

function openClub(domain) {
    tg.openLink("https://" + domain);
}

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
