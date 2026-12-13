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
        document.getElementById('tip-1').innerHTML = '🔓 <b>VIP-прогноз:</b> Обе забьют (ОЗ) • Коэф. 1.78';
        document.getElementById('tip-2').innerHTML = '🔓 <b>VIP-прогноз:</b> Тотал больше 2.5 • Коэф. 1.92';
        document.getElementById('tip-3').innerHTML = '🔓 <b>VIP-прогноз:</b> Победа Зенита Ф1 (-1.5) • Коэф. 1.85';
    }
    if (tg.initDataUnsafe?.user) {
        document.getElementById('prof-name').innerText = tg.initDataUnsafe.user.first_name;
    }
    renderFavSummary();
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

const squadData = [
    { id: "glushenkov", club: "Зенит", name: "М. Глушенков", pos: "ПЗ", games: 16, gp: "12+5" },
    { id: "sobolev", club: "Зенит", name: "А. Соболев", pos: "НП", games: 17, gp: "11+4" },
    { id: "wendel", club: "Зенит", name: "Вендел", pos: "ПЗ", games: 15, gp: "3+8" },
    { id: "cassierra", club: "Зенит", name: "М. Кассьерра", pos: "НП", games: 16, gp: "7+2" },
    { id: "latyshonok", club: "Зенит", name: "Е. Латышонок", pos: "ВР", games: 17, gp: "9 сух." },
    { id: "tyukavin", club: "Динамо М", name: "К. Тюкавин", pos: "НП", games: 17, gp: "8+2" },
    { id: "bitello", club: "Динамо М", name: "Бителло", pos: "ПЗ", games: 16, gp: "4+7" },
    { id: "ngamaleu", club: "Динамо М", name: "М. Нгамалё", pos: "НП", games: 15, gp: "5+3" },
    { id: "chavez", club: "Динамо М", name: "Л. Чавес", pos: "ПЗ", games: 16, gp: "3+2" },
    { id: "cordoba", club: "Краснодар", name: "Д. Кордоба", pos: "НП", games: 16, gp: "7+1" },
    { id: "spertsyan", club: "Краснодар", name: "Э. Сперцян", pos: "ПЗ", games: 17, gp: "6+5" },
    { id: "batxi", club: "Краснодар", name: "Ж. Батчи", pos: "ПЗ", games: 17, gp: "4+4" },
    { id: "agkatsev", club: "Краснодар", name: "С. Агкацев", pos: "ВР", games: 17, gp: "8 сух." },
    { id: "ugalde", club: "Спартак", name: "М. Угальде", pos: "НП", games: 17, gp: "6+2" },
    { id: "barco", club: "Спартак", name: "Э. Барко", pos: "ПЗ", games: 16, gp: "5+6" },
    { id: "bongonda", club: "Спартак", name: "Т. Бонгонда", pos: "ПЗ", games: 15, gp: "4+2" },
    { id: "umyarov", club: "Спартак", name: "Н. Умяров", pos: "ПЗ", games: 16, gp: "1+2" },
    { id: "oblyakov", club: "ЦСКА", name: "И. Обляков", pos: "ПЗ", games: 17, gp: "7+2" },
    { id: "fayzullaev", club: "ЦСКА", name: "А. Файзуллаев", pos: "ПЗ", games: 16, gp: "3+5" },
    { id: "musaev", club: "ЦСКА", name: "Т. Мусаев", pos: "НП", games: 17, gp: "6+1" },
    { id: "akinfeev", club: "ЦСКА", name: "И. Акинфеев", pos: "ВР", games: 16, gp: "6 сух." }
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
        ptbody.innerHTML += `<tr><td><strong>${p.name}</strong></td><td class="num" style="color:var(--muted);">${p.pos}</td><td class="num">${p.games}</td><td class="num" style="color:var(--green);font-weight:bold;">${p.gp}</td><td class="num"><button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav('${p.id}')">${isFav ? '★' : '☆'}</button></td></tr>`;
    });
}

function renderFavSummary() {
    document.getElementById('fav-count').innerText = savedFavs.length;
    const box = document.getElementById('my-favs-box');
    if (savedFavs.length === 0) {
        box.innerHTML = "Нажми ☆ напротив любого игрока в таблице ниже, чтобы добавить его в трекер.";
        return;
    }
    const names = squadData.filter(p => savedFavs.includes(p.id)).map(p => `<b>${p.name}</b> (${p.club}: ${p.gp})`);
    box.innerHTML = names.join(" • ");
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

function savePlayers() {
    sendAction('fav_players', { players: savedFavs });
}

function spinWheel() {
    if (balance < 50) {
        tg.showAlert("Недостаточно монет! Пополни баланс через менеджера @fwgegs.");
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
        balance += win.diff;
        updateUI();
        sendAction('roulette', { prize: win.text, diff: win.diff });
    }, 800);
}

function buyShopItem(item, cost) {
    if (item === 'vip' && isVip) {
        tg.showAlert("У тебя уже активирован VIP-статус!");
        return;
    }
    if (balance < cost) {
        tg.showAlert(`Не хватает монет! Нужно ${cost} 🪙. Пополни баланс у @fwgegs.`);
        return;
    }
    sendAction('buy_shop', { item: item, cost: cost });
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

updateUI();
renderSquad();
