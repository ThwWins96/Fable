(function(){const modules={"./model":function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.edgeNames = exports.edgeColors = exports.initial = exports.isHidden = exports.demoMap = exports.block = exports.fieldTemplates = exports.statuses = exports.icons = exports.kinds = exports.uid = void 0;
exports.entity = entity;
exports.emptyWorld = emptyWorld;
exports.demoWorld = demoWorld;
exports.markdown = markdown;
const uid = () => { var _a, _b; return ((_b = (_a = globalThis.crypto) === null || _a === void 0 ? void 0 : _a.randomUUID) === null || _b === void 0 ? void 0 : _b.call(_a)) || Math.random().toString(36).slice(2) + Date.now().toString(36); };
exports.uid = uid;
exports.kinds = ['Персонаж', 'Квест', 'Локация', 'Фракция', 'Предмет', 'Сессия', 'Событие', 'Заметка'];
exports.icons = { 'Персонаж': 'user', 'Квест': 'scroll', 'Локация': 'map-pin', 'Фракция': 'flag', 'Предмет': 'gem', 'Сессия': 'book-open', 'Событие': 'calendar', 'Заметка': 'file-text' };
exports.statuses = { 'Персонаж': ['Жив', 'Мёртв', 'Пропал', 'Союзник', 'Антагонист'], 'Квест': ['Доступен', 'Активен', 'Завершён', 'Провален'], 'Локация': ['Известна', 'Не исследована', 'Опасна'], 'Фракция': ['Нейтральна', 'Союзник', 'Враждебна'], 'Предмет': ['Известен', 'Утрачен', 'Найден'], 'Сессия': ['Запланирована', 'Завершена'], 'Событие': ['Запланировано', 'Произошло'], 'Заметка': ['Черновик', 'Готово'] };
exports.fieldTemplates = { 'Персонаж': ['Титул', 'Фракция', 'Мотивация', 'КД', 'ХП', 'Сила', 'Ловкость', 'Телосложение', 'Интеллект', 'Мудрость', 'Харизма', 'X', 'Y', 'Z', 'Лут', 'Команды'], 'Квест': ['Квестодатель', 'Локация', 'Награды', 'Последствия'], 'Локация': ['Тип', 'Опасность', 'X', 'Y', 'Z', 'Атмосфера'], 'Фракция': ['Лидер', 'Идеология', 'Репутация'], 'Предмет': ['Редкость', 'Свойства', 'Владелец'], 'Сессия': ['Участники', 'Итоги'], 'Событие': ['Последствия'], 'Заметка': [] };
const block = (type = 'text', text = '') => ({ id: (0, exports.uid)(), type, text });
exports.block = block;
function entity(kind, name, folder = '', id = (0, exports.uid)()) { return { id, kind, name, status: exports.statuses[kind][0], priority: kind === 'Квест' ? 'Побочный' : '', folder, tags: '', summary: '', blocks: [(0, exports.block)()], fields: Object.fromEntries(exports.fieldTemplates[kind].map(k => [k, k === 'Репутация' ? '0' : ''])), tasks: [], secret: false, date: '', arc: '', image: '', refs: [], x: 120, y: 100 }; }
function emptyWorld(name = 'Новый мир') { return { id: (0, exports.uid)(), name, description: '', demo: false, entities: [], edges: [], folders: [], map: '', day: 1, turn: 1, rolls: [], notes: '' }; }
const mapSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 650"><defs><pattern id="waves" width="46" height="32" patternUnits="userSpaceOnUse"><path d="M4 18q8 -5 16 0t16 0" stroke="#c9d7e4" fill="none" opacity=".65"/></pattern><pattern id="land" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" fill="#a9a18b" opacity=".22"/></pattern></defs><rect width="1000" height="650" fill="#e9eff5"/><rect width="1000" height="650" fill="url(#waves)"/><path d="M101 148 168 100 239 115 307 64 390 91 453 76 525 112 614 78 685 110 770 102 850 166 880 223 849 291 914 353 850 425 769 444 737 516 650 543 565 580 489 534 408 570 350 510 262 515 231 445 162 413 185 344 115 300 141 245Z" fill="#e7e3d2" stroke="#b0b5aa" stroke-width="3"/><path d="M101 148 168 100 239 115 307 64 390 91 453 76 525 112 614 78 685 110 770 102 850 166 880 223 849 291 914 353 850 425 769 444 737 516 650 543 565 580 489 534 408 570 350 510 262 515 231 445 162 413 185 344 115 300 141 245Z" fill="url(#land)"/><path d="M245 170Q390 110 440 245T635 330L710 480 640 510Q530 410 420 420T245 170" fill="#cbd6bc" opacity=".85"/><path d="M490 100 532 172 501 245 570 300 541 360 608 425 586 550" fill="none" stroke="#b494ac" stroke-width="21" opacity=".45"/><path d="M490 100 532 172 501 245 570 300 541 360 608 425 586 550" fill="none" stroke="#94748f" stroke-width="3" stroke-dasharray="5 7"/><path d="M280 365Q450 450 690 250" fill="none" stroke="#b59d77" stroke-width="3" stroke-dasharray="6 8"/>${Array.from({ length: 17 }, (_, i) => { let x = 210 + (i % 6) * 32, y = 180 + Math.floor(i / 6) * 25; return `<path d="M${x} ${y + 18}l10 -19 10 19z" fill="#91a88c" stroke="#728e79"/>`; }).join('')}${Array.from({ length: 9 }, (_, i) => { let x = 620 + (i % 5) * 32, y = 153 + Math.floor(i / 5) * 32; return `<path d="M${x} ${y + 24}l15 -28 15 28z" fill="#b7b0ad" stroke="#918a8b"/><path d="M${x + 9} ${y + 7}l6 -11 6 11z" fill="#f7f3e9"/>`; }).join('')}<g fill="#74756e" font-family="Georgia" font-size="15" letter-spacing="4"><text x="228" y="145">ТИХОЛЕСЬЕ</text><text x="600" y="140">СЕВЕРНЫЙ ХРЕБЕТ</text><text x="440" y="600">ПЕПЕЛЬНОЕ МОРЕ</text></g><g transform="translate(875 105)" stroke="#8e879c" fill="none"><circle r="27"/><path d="M0 -37V37M-37 0H37M0 -30 7 0 0 30 -7 0Z" fill="#a59bb4"/><text x="-5" y="-42" fill="#8e879c" stroke="none" font-size="12">С</text></g></svg>`;
exports.demoMap = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mapSvg);
function demoWorld() {
    const w = emptyWorld('Хроники Пепельного Разлома');
    w.demo = true;
    w.description = 'Тёмное фэнтези · сюжетная кампания';
    w.map = exports.demoMap;
    w.folders = [{ id: 'f1', name: 'Мир и история', parent: '' }, { id: 'f2', name: 'Сюжетные линии', parent: '' }, { id: 'f3', name: 'Действующие лица', parent: '' }, { id: 'f4', name: 'География', parent: 'f1' }];
    const add = (id, kind, name, folder, summary, fields, blocks, extra = {}) => { const e = { ...entity(kind, name, folder, id), summary, blocks, ...extra }; e.fields = { ...e.fields, ...fields }; w.entities.push(e); return e; };
    add('intro', 'Заметка', 'Пепельный Разлом', 'f1', 'Путеводитель по миру, который помнит то, что забыли люди.', {}, [(0, exports.block)('h2', 'Мир на грани тишины'), (0, exports.block)('text', 'Триста лет назад над континентом раскололось небо. Из разлома посыпался пепел, а вместе с ним пришли странные эхо-воспоминания. Последние города держатся благодаря древним маякам, но их свет постепенно угасает.'), (0, exports.block)('read', 'На горизонте виднеется тонкая фиолетовая линия. Ветер несёт пепел, а под ногами тихо звенят осколки старого мира.'), (0, exports.block)('text', 'Начните приключение в [[Меридиане|Меридиан]]. Здесь [[Элира Вейн]] просит помочь восстановить [[Угасающий маяк]]. Следы приведут в [[Тихолесье]] и к [[Крепость Грань|Крепость Грань]].'), (0, exports.block)('secret', 'Маяки не сдерживают Разлом, а удерживают память о первоначальном мире. [[Каэль Морн]] знает часть правды.'), (0, exports.block)('h2', 'Темы кампании'), (0, exports.block)('text', 'Память и выбор · цена обещаний · доверие между фракциями.')], { tags: 'мир, введение', status: 'Готово', x: 20, y: 20 });
    add('elira', 'Персонаж', 'Элира Вейн', 'f3', 'Хранительница маяка, которая не готова потерять ещё один город.', { 'Титул': 'Хранительница света', 'Фракция': 'Орден Пепла', 'Мотивация': 'Защитить жителей Меридиана', 'КД': '14', 'ХП': '28', 'Мудрость': '16' }, [(0, exports.block)('text', 'Элира ведёт архив исчезающих имён. Она доверяет [[Тарен Роу]], но считает [[Каэль Морн]] опасным союзником.'), (0, exports.block)('secret', 'В журнале Элиры записано её собственное имя, хотя она не помнит, когда его внесла.')], { status: 'Союзник', tags: 'маяк, союзник', x: 40, y: 350 });
    add('kael', 'Персонаж', 'Каэль Морн', 'f3', 'Бывший исследователь Разлома; ищет источник эхо-памяти.', { 'Титул': 'Странник', 'Мотивация': 'Найти причину исчезновения памяти', 'КД': '12', 'ХП': '22', 'Интеллект': '17' }, [(0, exports.block)('text', 'Каэль оставил [[Крепость Грань]] после спора с [[Мира Соль]]. Его дневник содержит схему старых маяков.'), (0, exports.block)('secret', 'Он спрятал резонатор в корнях Тихолесья.')], { tags: 'исследователь', x: 320, y: 350 });
    add('taren', 'Персонаж', 'Тарен Роу', 'f3', 'Проводник торговых караванов, знающий безопасные тропы.', { 'Титул': 'Следопыт', 'Мотивация': 'Вернуть пропавший караван', 'КД': '15', 'ХП': '34', 'Ловкость': '16' }, [(0, exports.block)('text', 'Тарен знаком с [[Элира Вейн]] и ведёт группу к [[Тихолесье]]. Он всегда оставляет меловые метки на развилках.')], { status: 'Союзник', tags: 'проводник', x: 600, y: 350 });
    add('mira', 'Персонаж', 'Мира Соль', 'f3', 'Командир крепости, выбирающая порядок вместо доверия.', { 'Титул': 'Комендант', 'Фракция': 'Орден Пепла', 'Мотивация': 'Не допустить нового раскола', 'КД': '17', 'ХП': '42' }, [(0, exports.block)('text', 'Мира требует объяснений от [[Каэль Морн]]. Она отправляет патрули из [[Крепость Грань]] в сторону Меридиана.')], { status: 'Антагонист', tags: 'орден', x: 880, y: 350 });
    add('city', 'Локация', 'Меридиан', 'f4', 'Город-маяк, последняя пристань путников.', { 'Тип': 'Город', 'Опасность': 'Низкая', 'X': '1240', 'Y': '64', 'Z': '-890', 'Атмосфера': 'Тёплый свет фонарей, звон колокольчиков и запах мокрого камня.' }, [(0, exports.block)('read', 'У ворот города горят сотни ламп. Над крышами мерцает бледный маяк.'), (0, exports.block)('text', 'Здесь живёт [[Элира Вейн]]. Начало квеста [[Угасающий маяк]].')], { pin: { x: .29, y: .56 }, tags: 'город', x: 40, y: 570 });
    add('forest', 'Локация', 'Тихолесье', 'f4', 'Лес, где звук приходит раньше источника.', { 'Тип': 'Биом', 'Опасность': 'Средняя', 'X': '-320', 'Y': '72', 'Z': '560', 'Атмосфера': 'Серебристые листья и туман между корнями.' }, [(0, exports.block)('text', 'По тропам ведёт [[Тарен Роу]]. Здесь можно отыскать [[Эхо в корнях]].')], { pin: { x: .37, y: .34 }, tags: 'лес', x: 320, y: 570 });
    add('fort', 'Локация', 'Крепость Грань', 'f4', 'Каменная крепость на краю разлома.', { 'Тип': 'Крепость', 'Опасность': 'Высокая', 'X': '2050', 'Y': '112', 'Z': '-1440', 'Атмосфера': 'Ветер поёт в бойницах; над стенами висит фиолетовая дымка.' }, [(0, exports.block)('text', 'Гарнизоном управляет [[Мира Соль]]. Здесь решается [[Цена света]].')], { pin: { x: .70, y: .39 }, tags: 'крепость', x: 600, y: 570 });
    add('q1', 'Квест', 'Угасающий маяк', 'f2', 'Выяснить, почему свет маяка слабеет.', { 'Квестодатель': 'Элира Вейн', 'Локация': 'Меридиан', 'Награды': 'Доверие Ордена, 80 золотых', 'Последствия': 'Открывает путь к лесу или крепости' }, [(0, exports.block)('read', 'Элира протягивает вам тёплый осколок: «Его свет исчезает. Поможете?»'), (0, exports.block)('text', 'Поговорите с [[Элира Вейн]] и решите, идти ли за резонатором в [[Эхо в корнях]] или обратиться к Ордену.')], { status: 'Активен', priority: 'Основной', tags: 'глава 1, маяк', date: '0001-01-01', arc: 'I · Угасание', x: 40, y: 100, tasks: ['Поговорить с Элирой', 'Осмотреть маяк', 'Выбрать путь'].map((text, i) => ({ id: (0, exports.uid)(), text, done: i === 0 })) });
    add('q2', 'Квест', 'Эхо в корнях', 'f2', 'Найти источник необычного сигнала в лесу.', { 'Квестодатель': 'Тарен Роу', 'Локация': 'Тихолесье', 'Награды': 'Резонатор', 'Последствия': 'Открывает альтернативный финал' }, [(0, exports.block)('text', '[[Тарен Роу]] проведёт героев через [[Тихолесье]]. Следы ведут к старому резонатору.')], { priority: 'Побочный', date: '0001-01-02', arc: 'I · Угасание', x: 320, y: 25, tasks: [{ id: (0, exports.uid)(), text: 'Найти резонатор', done: false }] });
    add('q3', 'Квест', 'Цена света', 'f2', 'Договориться с гарнизоном или найти иной способ.', { 'Квестодатель': 'Мира Соль', 'Локация': 'Крепость Грань', 'Награды': 'Доступ к архиву', 'Последствия': 'Отношение Ордена меняется' }, [(0, exports.block)('text', '[[Мира Соль]] предложит помощь в обмен на возвращение архивных записей.')], { priority: 'Основной', date: '0001-01-03', arc: 'II · Выбор', x: 600, y: 100 });
    add('q4', 'Квест', 'Память мира', 'f2', 'Открыть первоначальное назначение маяков.', { 'Квестодатель': 'Каэль Морн', 'Локация': 'Тихолесье', 'Награды': 'Истина о Разломе', 'Последствия': 'Новый финал' }, [(0, exports.block)('secret', 'Сопоставьте записи [[Каэль Морн]] с журналом Элиры. Герои могут выбрать, какие воспоминания сохранить.')], { priority: 'Секретный', secret: true, date: '0001-01-04', arc: 'II · Выбор', x: 880, y: 25 });
    w.edges = [['q1', 'q2', 'Исследовать лес', 'normal'], ['q1', 'q3', 'Просить Орден', 'choice'], ['q2', 'q3', 'Вернуть резонатор', 'normal'], ['q2', 'q4', 'Расшифровать эхо', 'secret'], ['q3', 'q4', 'Открыть архив', 'secret'], ['elira', 'q1', 'Квестодатель', 'normal'], ['taren', 'forest', 'Проводник', 'normal'], ['mira', 'fort', 'Командир', 'normal']].map(([source, target, label, type]) => ({ id: (0, exports.uid)(), source, target, label, type }));
    return w;
}
const isHidden = (e) => e.secret || (e.kind === 'Квест' && e.priority === 'Секретный');
exports.isHidden = isHidden;
const initial = () => { const w = demoWorld(); return { worlds: [w], active: w.id, selected: 'intro' }; };
exports.initial = initial;
function markdown(e, safe = false) { return '# ' + e.name + '\n\n' + e.summary + '\n\n' + e.blocks.filter(b => !safe || b.type !== 'secret').map(b => ({ h1: '# ', h2: '## ', h3: '### ', quote: '> ', read: '> Для игроков: ', secret: '> Секрет мастера: ', check: '- [ ] ', table: '', text: '' }[b.type] || '') + b.text).join('\n\n') + '\n\n' + e.tasks.map(t => `- [${t.done ? 'x' : ' '}] ${t.text}`).join('\n'); }
exports.edgeColors = { normal: "#8b5cf6", choice: "#f97316", secret: "#8b5cf6", cause: "#318c73", effect: "#318c73", belongs: "#4089be", conflict: "#c44d6a", dependency: "#a47b32",ally:"#268566",enemy:"#d35469",family:"#a26ac7",member:"#4279aa",mentor:"#bd8735",friendship:"#3c9b97" };
exports.edgeNames = { normal: "Связь", choice: "Выбор", secret: "Скрытая", cause: "Причина", effect: "Последствие", belongs: "Принадлежность", conflict: "Конфликт", dependency: "Зависимость",ally:"Союз",enemy:"Вражда",family:"Родство",member:"Членство",mentor:"Наставничество",friendship:"Дружба" };

},"./store":function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.change = exports.storageError = exports.store = void 0;
const vanilla_1 = require("zustand/vanilla");
const model_1 = require("./model");
const KEY = 'fable-workspace-v1';
let load,loadFailed=false;
try {
    const raw = localStorage.getItem(KEY);
    load = raw ? JSON.parse(raw) : (0, model_1.initial)();
    if (!Array.isArray(load.worlds) || !load.worlds.length || !load.worlds.every(w=>w&&Array.isArray(w.entities)&&Array.isArray(w.edges)))throw Error('Invalid workspace');
}
catch {
    loadFailed=true;load = (0, model_1.initial)();
}
const bridge=window.FableTarrus;
if(bridge&&!loadFailed&&!load.worlds.some(w=>w.id==='tarrus-canon-v1')){
 const w=bridge.updateWorld(window.TarrusAtlas.migrate(bridge.build(model_1),model_1),bridge.read());const old=load.worlds.find(x=>x.id===load.active);
 // Preserve every existing world, even modified demonstrations. Fresh install shows Tarrus alone.
 const worlds=localStorage.getItem(KEY)?[...load.worlds,w]:[w];
 load={...load,worlds,active:!old||old.demo?w.id:load.active,selected:!old||old.demo?w.entities[0]?.id||'':load.selected};
}
if(bridge&&bridge.repairMap&&!loadFailed)load={...load,worlds:load.worlds.map(w=>bridge.approvedMap?bridge.approvedMap(bridge.repairMap(w)):bridge.repairMap(w))};
if(bridge&&!loadFailed)load={...load,worlds:load.worlds.map(w=>window.TarrusAtlas.migrate(w,model_1))};
exports.store = (0, vanilla_1.createStore)(() => load);
let error = loadFailed?'Исходные данные не читаются. Скачайте файл восстановления через «Данные».':'';
const storageError = () => error;
exports.storageError = storageError;
exports.store.subscribe(data => { try {
    if(loadFailed){error='Исходное хранилище повреждено: скачайте данные восстановления. Новые изменения не записаны.';return;}localStorage.setItem(KEY, JSON.stringify(data));
    error = '';
}
catch {
    error = 'Хранилище переполнено или недоступно. Экспортируйте мир в JSON.';
} });
try {
    if(!loadFailed)localStorage.setItem(KEY, JSON.stringify(load));
}
catch {
    error = 'Локальное хранилище недоступно.';
}
const change = (fn,skipPreview=false) => {const prev=exports.store.getState();let next=fn(prev);
 const a=prev.worlds.find(w=>w.id==='tarrus-canon-v1'),b=next.worlds.find(w=>w.id==='tarrus-canon-v1');
 if(bridge&&a&&b&&a!==b&&!skipPreview&&!loadFailed){try{let patch=bridge.empty(),old=new Map(a.entities.map(e=>[e.id,e]));for(const e of b.entities){const before=old.get(e.id);if(before===e)continue;const delta=bridge.diff(before,e);if(delta.articles[e.tarrusKey]&&!bridge.isCanonicalImage(b.map))delete delta.articles[e.tarrusKey].pin;if(Object.keys(delta.articles).length)patch=bridge.merge(patch,delta);}if(Object.keys(patch.articles).length){bridge.write(patch);next={...next,worlds:next.worlds.map(w=>w.id===b.id?{...w,epochs:(w.epochs||[]).map(ep=>patch.articles[ep.tarrusKey]?.summary!==undefined?{...ep,description:patch.articles[ep.tarrusKey].summary}:ep)}:w)};}}catch(err){error='Не удалось сохранить предпросмотр Тарруса';}}
 exports.store.setState(next,true);
};
exports.change = change;

},"./icons":function(require,module,exports){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Icon = Icon;
const react_1 = __importDefault(require("react"));
const paths = { layers: 'M12 2 2 7l10 5 10-5-10-5z M2 12l10 5 10-5 M2 17l10 5 10-5', search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0', plus: 'M12 5v14 M5 12h14', minus: 'M5 12h14', folder: 'M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'folder-plus': 'M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M12 10v6 M9 13h6', 'book-open': 'M12 7C9 4 5 4 2 5v14c4-1 7 0 10 3 3-3 6-4 10-3V5c-3-1-7-1-10 2v15', 'file-text': 'M6 2h8l5 5v15H5V2z M14 2v6h5 M8 12h8 M8 16h8', workflow: 'M4 4h6v6H4z M14 14h6v6h-6z M14 4h6v6h-6z M10 7h4 M7 10v7h7', map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15', 'map-pin': 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0', calendar: 'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18', 'calendar-days': 'M3 5h18v16H3z M7 2v6 M17 2v6 M3 10h18 M7 14h2 M12 14h2 M7 18h2 M12 18h2', database: 'M3 6a9 3 0 0 0 18 0 9 3 0 0 0-18 0v12a9 3 0 0 0 18 0V6 M3 12a9 3 0 0 0 18 0', 'table-2': 'M3 4h18v16H3z M3 10h18 M3 15h18 M10 4v16', user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 22v-3a8 8 0 0 1 16 0v3', scroll: 'M6 3h13a3 3 0 0 1 0 6h-2v10a2 2 0 0 1-2 2H5a3 3 0 0 1 0-6h2V5a2 2 0 0 0-4 0 M10 9h4 M10 13h4 M7 15h8', flag: 'M4 22V3 M4 4c5-4 9 4 16 0v11c-7 4-11-4-16 0', gem: 'M3 8l4-5h10l4 5-9 13z M3 8h18 M7 3l5 18 5-18', sparkles: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z M5 2v5 M2.5 4.5h5', 'chevron-right': 'M9 18l6-6-6-6', 'chevron-down': 'M6 9l6 6 6-6', 'chevron-up': 'M6 15l6-6 6 6', 'chevrons-up-down': 'M8 9l4-4 4 4 M8 15l4 4 4-4', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'eye-off': 'M3 3l18 18 M2 12s4-7 10-7 10 7 10 7 M2 12s4 7 10 7c2 0 4-.5 5-1', lock: 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v3', link: 'M10 13l4-4 M8 16l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0 M16 8l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0', download: 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5', upload: 'M12 16V4 M7 9l5-5 5 5 M4 16v5h16v-5', printer: 'M6 9V3h12v6 M6 17H3V9h18v8h-3 M6 14h12v8H6z', settings: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2', 'panel-left-close': 'M3 4h18v16H3z M9 4v16 M15 9l-3 3 3 3', 'panel-left-open': 'M3 4h18v16H3z M9 4v16 M12 9l3 3-3 3', 'panel-right': 'M3 4h18v16H3z M15 4v16', 'panel-right-close': 'M3 4h18v16H3z M15 4v16 M9 9l3 3-3 3', maximize: 'M8 3H3v5 M16 3h5v5 M3 16v5h5 M21 16v5h-5', play: 'M8 4l13 8-13 8z', square: 'M5 5h14v14H5z', 'check-circle-2': 'M22 12a10 10 0 1 1-4-8 M7 12l3 3 9-9', 'arrow-right': 'M4 12h16 M14 6l6 6-6 6', 'arrow-up-right': 'M6 18 18 6 M8 6h10v10', x: 'M6 6l12 12 M18 6 6 18', 'trash-2': 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7', 'sliders-horizontal': 'M3 6h5 M12 6h9 M3 12h10 M17 12h4 M3 18h3 M10 18h11 M8 3v6 M13 9v6 M6 15v6', 'image-plus': 'M3 4h18v16H3z M3 16l6-6 5 5 3-3 4 4 M16 5v6 M13 8h6', 'wand-sparkles': 'M4 20l14-14 3 3L7 23z M5 2v6 M2 5h6 M15 1v4 M13 3h4', 'refresh-cw': 'M20 7a9 9 0 0 0-15-2L2 8 M2 3v5h5 M4 17a9 9 0 0 0 15 2l3-3 M22 21v-5h-5', 'rotate-ccw': 'M3 12a9 9 0 1 1 3 7 M3 3v9h9', copy: 'M8 8h13v13H8z M16 8V3H3v13h5', terminal: 'M3 4h18v16H3z M7 8l4 4-4 4 M13 16h4', 'layout-grid': 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', pencil: 'M4 16 16 4l4 4L8 20H4z M13 7l4 4', info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v6 M12 7v1', 'alert-circle': 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 6v7 M12 17v1', 'align-left': 'M3 5h18 M3 10h12 M3 15h18 M3 20h12', 'heading-1': 'M4 4v16 M13 4v16 M4 12h9 M17 9l3-3v14', 'heading-2': 'M4 4v16 M13 4v16 M4 12h9 M16 9q4-4 6 0t-6 10h6', 'heading-3': 'M4 4v16 M13 4v16 M4 12h9 M16 7h5l-3 5q5 0 3 5t-5 1', 'list-checks': 'M3 5l2 2 4-4 M12 5h9 M3 12l2 2 4-4 M12 12h9 M3 19l2 2 4-4 M12 19h9', quote: 'M3 6h7v7H3z M14 6h7v7h-7z M10 13l-4 5 M21 13l-4 5', 'mouse-pointer-2': 'M3 3l7 18 3-8 8-3z' };
function Icon({ name, size = 17, ...rest }) { return react_1.default.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.75", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", ...rest },
    react_1.default.createElement("path", { d: paths[name] || 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18' })); }

},"./graph":function(require,module,exports){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GraphSurface = void 0;
const react_1 = __importDefault(require("react"));
const icons_1 = require("./icons");
const model_1 = require("./model");
class GraphSurface extends react_1.default.Component {
 constructor(){super(...arguments);this.state={zoom:1,pan:{x:15,y:15},link:'',multi:null,delta:null,box:null};this.root=null;this.drag=null;this.suppress=false;this.space=false;this.pinch=null;}
 componentDidMount(){this.center(this.props.selected);window.addEventListener('mouseup',this.finish);window.addEventListener('mousemove',this.outsideMove);window.addEventListener('touchend',this.finish);window.addEventListener('touchcancel',this.cancel);window.addEventListener('blur',this.blur);}
 componentWillUnmount(){window.removeEventListener('mouseup',this.finish);window.removeEventListener('mousemove',this.outsideMove);window.removeEventListener('touchend',this.finish);window.removeEventListener('touchcancel',this.cancel);window.removeEventListener('blur',this.blur);}
 bounds(){const es=this.props.entities,x=Math.min(0,...es.map(e=>e.x))-40,y=Math.min(0,...es.map(e=>e.y))-40;return{x,y,w:Math.max(220,...es.map(e=>e.x+205))-x+40,h:Math.max(120,...es.map(e=>e.y+95))-y+40};}
 center=(id,z)=>{if(!this.root)return;const e=this.props.entities.find(x=>x.id===id)||this.props.entities[0];const zoom=z??(this.root.clientWidth<500?.85:1);if(!e){this.setState({zoom,pan:{x:25,y:100}});return;}this.setState({zoom,pan:{x:this.root.clientWidth/2-(e.x+102.5)*zoom,y:Math.max(135,this.root.clientHeight/2)-(e.y+47.5)*zoom}});};
 jump=()=>{this.center(this.props.selected,Math.max(.85,this.state.zoom));};
 blur=()=>{this.space=false;this.cancel();};
 outsideMove=ev=>{if(this.drag&&this.root&&!this.root.contains(ev.target)&&this.moveHandler)this.moveHandler(ev)};
 panBegin=ev=>{if(!this.root)return;this.root.focus({preventScroll:true});this.drag={type:'pan',x:ev.clientX,y:ev.clientY,pan:this.state.pan};this.suppress=false;};
 keyDown=ev=>{if(ev.target!==this.root)return;const k=ev.key;let dx=0,dy=0;if(k===' '){this.space=true;ev.preventDefault();return;}if(k==='ArrowLeft')dx=100;if(k==='ArrowRight')dx=-100;if(k==='ArrowUp')dy=100;if(k==='ArrowDown')dy=-100;if(dx||dy){ev.preventDefault();this.setState(s=>({pan:{x:s.pan.x+dx,y:s.pan.y+dy}}));return;}if(['+','=','-','0','1','f','F'].includes(k)){ev.preventDefault();if(k==='0')this.fit();else if(k==='1')this.center(this.props.selected,1);else if(k==='f'||k==='F')this.jump();else this.zoomBy(k==='-'?.8:1.25);}};
 pinchStart=ev=>{if(ev.touches.length!==2||ev.target.closest('.offline-controls,.offline-mini,.fable-canvas-tools'))return;const [a,b]=Array.from(ev.touches),mid=this.local({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2}),s=this.state;this.cancel();this.pinch={dist:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)),zoom:s.zoom,world:{x:(mid.x-s.pan.x)/s.zoom,y:(mid.y-s.pan.y)/s.zoom}};ev.stopPropagation();if(ev.cancelable)ev.preventDefault();};
 pinchMove=ev=>{if(!this.pinch||ev.touches.length!==2)return;const [a,b]=Array.from(ev.touches),p=this.pinch,mid=this.local({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2}),z=Math.max(.05,Math.min(4,p.zoom*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/p.dist));this.setState({zoom:z,pan:{x:mid.x-p.world.x*z,y:mid.y-p.world.y*z}});ev.stopPropagation();if(ev.cancelable)ev.preventDefault();};
 fit=()=>{if(!this.root)return;const b=this.bounds(),z=Math.max(.02,Math.min(1,(this.root.clientWidth-60)/b.w,(this.root.clientHeight-155)/b.h));this.setState({zoom:z,pan:{x:(this.root.clientWidth-b.w*z)/2-b.x*z,y:60+(this.root.clientHeight-100-b.h*z)/2-b.y*z}})};
 local(ev){const r=this.root.getBoundingClientRect();return{x:ev.clientX-r.left,y:ev.clientY-r.top};}
 point(ev){const p=this.local(ev),s=this.state;return{x:(p.x-s.pan.x)/s.zoom,y:(p.y-s.pan.y)/s.zoom};}
 zoomBy=(f,p)=>{if(!this.root)return;p=p||{x:this.root.clientWidth/2,y:this.root.clientHeight/2};this.setState(s=>{const z=Math.max(.02,Math.min(4,s.zoom*f)),r=z/s.zoom;return{zoom:z,pan:{x:p.x-(p.x-s.pan.x)*r,y:p.y-(p.y-s.pan.y)*r}}})};
 choose(ids){this.setState({multi:ids});if(ids.length===1)this.props.onSelect(ids[0]);}
 finish=()=>{this.pinch=null;const d=this.drag;if(!d)return;this.drag=null;if(d.type==='node'&&d.moved&&d.delta)this.props.onMoves(d.ids,d.delta.x,d.delta.y);if(d.type==='box'&&d.box){const b=d.box;this.choose(this.props.entities.filter(e=>e.x+205>=Math.min(b.x,b.X)&&e.x<=Math.max(b.x,b.X)&&e.y+95>=Math.min(b.y,b.Y)&&e.y<=Math.max(b.y,b.Y)).map(e=>e.id));}this.suppress=!!d.moved;this.setState({delta:null,box:null});};
 cancel=()=>{this.pinch=null;this.drag=null;this.setState({delta:null,box:null});};
 render(){const H=react_1.default.createElement,{entities,edges,selected,onSelect,onOpen,onConnect,onEdge,safe}=this.props,{zoom,pan,link,multi,delta,box}=this.state,by=Object.fromEntries(entities.map(e=>[e.id,e])),active=(multi===null?[selected]:multi).filter(id=>by[id]),xy=e=>e&&delta&&this.drag&&this.drag.ids&&this.drag.ids.includes(e.id)?{...e,x:e.x+delta.x,y:e.y+delta.y}:e,groups=new Map(),bounds=this.bounds();entities.forEach(e=>{if(e.canvasGroup){if(!groups.has(e.canvasGroup))groups.set(e.canvasGroup,[]);groups.get(e.canvasGroup).push(xy(e));}});
 const gesture=(down,move)=>{const touch=(fn,ev)=>{const t=ev.touches[0];if(t)fn({button:0,clientX:t.clientX,clientY:t.clientY,target:ev.target,ctrlKey:false,metaKey:false,shiftKey:false,stopPropagation:()=>ev.stopPropagation(),preventDefault:()=>ev.preventDefault()});};return{onMouseDown:down,onTouchStart:ev=>touch(down,ev),...(move?{onMouseMove:(this.moveHandler=move),onTouchMove:ev=>{if(!this.pinch)touch(move,ev)},onMouseUp:this.finish,onTouchEnd:this.finish,onTouchCancel:this.cancel}:{})}};
 const tool=(label,fn,disabled=false)=>H('button',{key:label,className:'btn outline',type:'button',onClick:fn,disabled,title:label},label);
 return H('div',{className:'offline-flow',ref:r=>this.root=r,tabIndex:0,role:'region','aria-label':'Сюжетный холст. Стрелки — перемещение, плюс и минус — масштаб, F — к выбранной карточке.',onKeyDown:this.keyDown,onKeyUp:ev=>{if(ev.key===' ')this.space=false},onBlur:()=>{this.space=false},onMouseDownCapture:ev=>{if((ev.button===1||this.space&&ev.button===0)&&!ev.target.closest('.offline-controls,.offline-mini,.fable-canvas-tools')){this.panBegin(ev);ev.stopPropagation();ev.preventDefault();}},onTouchStartCapture:this.pinchStart,onTouchMoveCapture:this.pinchMove,onTouchEndCapture:()=>{this.pinch=null},onWheel:ev=>{if(!ev.target.closest('.fable-canvas-tools,.offline-controls'))this.zoomBy(Math.exp(-Math.max(-120,Math.min(120,ev.deltaY))*.0025),this.local(ev));},...gesture(ev=>{this.suppress=false;if(ev.button!==0||ev.target.closest('.offline-node,.offline-controls,.offline-mini,.edge-label,.fable-canvas-tools')||ev.target.tagName.toLowerCase()==='path')return;if(!safe&&ev.shiftKey){const p=this.point(ev),b={x:p.x,y:p.y,X:p.x,Y:p.y};this.drag={type:'box',x:ev.clientX,y:ev.clientY,p,box:b};this.setState({box:b});}else{this.panBegin(ev);this.setState({multi:[]});}ev.preventDefault();},ev=>{const d=this.drag;if(!d)return;const dx=ev.clientX-d.x,dy=ev.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;if(d.type==='pan')this.setState({pan:{x:d.pan.x+dx,y:d.pan.y+dy}});else if(d.type==='node'){d.delta={x:dx/zoom,y:dy/zoom};this.setState({delta:d.delta});}else{const p=this.point(ev);d.box={x:d.p.x,y:d.p.y,X:p.x,Y:p.y};this.setState({box:d.box});}})},
 H('div',{className:'offline-plane',style:{transform:'translate('+pan.x+'px,'+pan.y+'px) scale('+zoom+')'}},
 Array.from(groups).map(([name,es])=>{const x=Math.min(...es.map(e=>e.x))-18,y=Math.min(...es.map(e=>e.y))-34;return H('div',{key:name,style:{position:'absolute',left:x,top:y,width:Math.max(...es.map(e=>e.x+205))-x+18,height:Math.max(...es.map(e=>e.y+95))-y+18,border:'1px dashed #a78bfa',borderRadius:12,background:'#8b5cf60d',padding:'8px 12px',fontSize:11,fontWeight:700,color:'#8b5cf6',pointerEvents:'none'}},name)}),
 H('svg',{style:{position:'absolute',overflow:'visible',pointerEvents:'none'},width:1,height:1},
 H('defs',null,edges.map(e=>H('marker',{key:e.id,id:'arrow-'+e.id,markerWidth:8,markerHeight:8,refX:7,refY:4,orient:'auto'},H('path',{d:'M0 0L8 4 0 8Z',fill:e.color||model_1.edgeColors[e.type]||model_1.edgeColors.normal})))),
 edges.map(e=>{const a=xy(by[e.source]),b=xy(by[e.target]);if(!a||!b)return null;const x=a.x+205,y=a.y+45,X=b.x,Y=b.y+45,d=Math.max(45,Math.abs(X-x)*.48),path=e.lineStyle==='straight'?'M'+x+','+y+' L'+X+','+Y:'M'+x+','+y+' C'+(x+d)+','+y+' '+(X-d)+','+Y+' '+X+','+Y;return H('g',{key:e.id},H('path',{d:path,fill:'none',stroke:e.color||model_1.edgeColors[e.type]||model_1.edgeColors.normal,strokeWidth:e.width||1.8,strokeDasharray:e.lineStyle==='dashed'||e.type==='secret'?'5 5':undefined,markerEnd:'url(#arrow-'+e.id+')'}),H('path',{d:path,fill:'none',stroke:'transparent',strokeWidth:14,style:{pointerEvents:'stroke',cursor:'pointer'},onClick:()=>onEdge(e.id)}),H('text',{className:'edge-label',x:(x+X)/2,y:(y+Y)/2-8,textAnchor:'middle',style:{pointerEvents:'auto'},onClick:()=>onEdge(e.id)},e.label||model_1.edgeNames[e.type]))})),
 entities.map(e=>{const p=xy(e);return H('div',{key:e.id,className:'offline-node',style:{left:p.x,top:p.y},...gesture(ev=>{this.suppress=false;if(safe||ev.button!==0||ev.target.closest('button'))return;ev.stopPropagation();if(this.root)this.root.focus({preventScroll:true});if(link&&link!==e.id)return;if(ev.ctrlKey||ev.metaKey||ev.shiftKey){this.choose(active.includes(e.id)?active.filter(x=>x!==e.id):[...active,e.id]);this.suppress=true;return;}const ids=active.includes(e.id)?active:[e.id];if(!active.includes(e.id))this.choose(ids);this.drag={type:'node',ids,x:ev.clientX,y:ev.clientY};ev.preventDefault();}),onClick:ev=>{if(this.suppress){this.suppress=false;return;}if(link&&link!==e.id){onConnect(link,e.id);this.setState({link:''});}else if(!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey){if(active.length<=1)this.choose([e.id]);}},onDoubleClick:()=>e.childBoard?this.props.onBoard(e.childBoard):onOpen(e.id)},
 H('div',{className:'flow-card '+(active.includes(e.id)?'chosen ':'')+(e.priority==='Основной'?'main-quest':''),style:{width:205,height:95,boxSizing:'border-box',borderColor:e.canvasColor||undefined,background:e.canvasColor?e.canvasColor+'18':undefined,overflow:'hidden'}},
 H('div',{className:'flow-type'},H(icons_1.Icon,{name:model_1.icons[e.kind],size:14}),e.visualKind==='text'?'Свободный текст':e.visualKind==='image'?'Изображение':e.childBoard?'Вложенная доска':e.kind),
 H('strong',{style:{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}},e.name),
 e.visualKind==='image'&&e.image?H('img',{src:e.image,alt:e.name,style:{width:'100%',height:30,objectFit:'cover',borderRadius:4}}):H('small',{style:{display:'block',overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}},e.visualKind==='text'?e.summary||'Двойной клик для редактирования':e.status+(e.arc?' · '+e.arc:'')),
 e.childBoard&&H('button',{type:'button',title:'Открыть вложенную доску',style:{position:'absolute',right:19,bottom:6,fontSize:10,color:'#6d28d9'},onClick:ev=>{ev.stopPropagation();this.props.onBoard(e.childBoard)}},'Открыть ↗'),
 !safe&&H('button',{title:'Начать связь',className:'offline-handle',style:{background:link===e.id?'#f97316':undefined},onClick:ev=>{ev.stopPropagation();this.setState({link:link===e.id?'':e.id})}})))}),
 box&&H('div',{style:{position:'absolute',left:Math.min(box.x,box.X),top:Math.min(box.y,box.Y),width:Math.abs(box.X-box.x),height:Math.abs(box.Y-box.y),background:'#8b5cf620',border:'1px solid #8b5cf6',pointerEvents:'none'}})),
 H('div',{className:'fable-canvas-tools',style:{position:'absolute',top:8,left:8,right:8,display:'flex',gap:4,flexWrap:'wrap',alignItems:'center'}},!safe&&[tool('Текст',()=>this.props.onFree('text')),tool('Изображение',()=>this.props.onFree('image')),tool('Группа',()=>this.props.onGroup(active),active.length<2),tool('Разгруппировать',()=>this.props.onGroup(active,true),!active.some(id=>by[id].canvasGroup)),tool('Вложить в доску',()=>this.props.onNest(active),!active.length),tool('Цвет',()=>this.props.onColor(active),!active.length),tool('↶',this.props.onUndo,!this.props.canUndo),tool('↷',this.props.onRedo,!this.props.canRedo)],H('small',{style:{background:'white',padding:5,borderRadius:5}},active.length+' выделено · пробел + мышь / колесо / Shift')),
 H('div',{className:'offline-controls'},tool('−',()=>this.zoomBy(.8)),tool('+',()=>this.zoomBy(1.2)),tool('100%',()=>this.center(selected,1)),tool('К карточке',this.jump,!by[selected]),tool('Вписать всё',this.fit),H('small',{className:'canvas-zoom-value'},Math.round(zoom*100)+'%'),link&&H('small',null,'Выберите цель')),
 H('svg',{className:'offline-mini',viewBox:[bounds.x,bounds.y,bounds.w,bounds.h].join(' '),onClick:ev=>{if(!this.root)return;const svg=ev.currentTarget,p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;const m=svg.getScreenCTM();if(!m)return;const v=p.matrixTransform(m.inverse());this.setState({pan:{x:this.root.clientWidth/2-v.x*zoom,y:this.root.clientHeight/2-v.y*zoom}})}},entities.map(e=>H('rect',{key:e.id,x:e.x,y:e.y,width:205,height:95,rx:8,fill:e.canvasColor||'#ede9fe',stroke:'#c4b5fd'})),H('rect',{x:-pan.x/zoom,y:-pan.y/zoom,width:(this.root?this.root.clientWidth:0)/zoom,height:(this.root?this.root.clientHeight:0)/zoom,fill:'#8b5cf61a',stroke:'#8b5cf6',strokeWidth:Math.max(2,bounds.w/100),pointerEvents:'none'})));
 }
}
exports.GraphSurface = GraphSurface;

},"./app":function(require,module,exports){
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.App = void 0;
const react_1 = __importDefault(require("react"));
const store_1 = require("./store");
const model_1 = require("./model");
const icons_1 = require("./icons");
const graph_1 = require("./graph");
const tabs = [['wiki','book-open','Энциклопедия'],['doc', 'file-text', 'Документ'], ['graph', 'workflow', 'Сюжет'], ['map', 'map', 'Карта'], ['timeline', 'calendar-days', 'Хронология'], ['relations','link','Отношения'], ['campaign','book-open','Кампания'], ['sessions','workflow','Сессии'], ['table', 'table-2', 'База данных'],['data','download','Данные']];
const blocks = [['text', 'align-left', 'Текст'], ['h1', 'heading-1', 'Заголовок 1'], ['h2', 'heading-2', 'Заголовок 2'], ['h3', 'heading-3', 'Заголовок 3'], ['check', 'list-checks', 'Чек-лист'], ['table', 'table-2', 'Таблица'], ['quote', 'quote', 'Цитата'], ['read', 'book-open', 'Для игроков'], ['secret', 'lock', 'Секрет мастера'],['bullet','list-checks','Маркированный список'],['numbered','list-checks','Нумерованный список'],['callout','info','Заметка / выноска'],['toggle','chevron-down','Сворачиваемый раздел'],['code','terminal','Код'],['divider','minus','Разделитель']];
const wikiTemplates = [
 {id:'character',name:'Персонаж — биография',kind:'Персонаж',sections:['Внешность и характер','Происхождение','Мотивация','Отношения','Сюжетная арка'],fields:{'Возраст':'number','Роль':'text','Жив':'checkbox'}},
 {id:'place',name:'Локация — путеводитель',kind:'Локация',sections:['Обзор','География','История','Население','Важные места'],fields:{'Регион':'relation','Население':'number','Климат':'text'}},
 {id:'faction',name:'Фракция — досье',kind:'Фракция',sections:['Идеология','Структура','История','Союзники и противники','Цели'],fields:{'Штаб':'relation','Численность':'number'}},
 {id:'quest',name:'Квест — сценарий',kind:'Квест',sections:['Завязка','Цели','Варианты действий','Последствия','Награды'],fields:{'Связанный персонаж':'relation','Срок':'date'}},
 {id:'event',name:'Событие — хроника',kind:'Событие',sections:['Предыстория','Ход событий','Последствия'],fields:{'Место':'relation','Дата':'date'}},
 {id:'lore',name:'Лор — энциклопедическая статья',kind:'Заметка',sections:['Определение','История','Особенности','Связанные понятия'],fields:{'Источник':'text','Канон':'checkbox'}},
 {id:'session',name:'Сессия — подготовка',kind:'Сессия',sections:['Краткое содержание','Сцены','Персонажи','Итоги','Следующие шаги'],fields:{'Дата сессии':'date'}},
 {id:'item',name:'Предмет — описание',kind:'Предмет',sections:['Описание','Происхождение','Свойства','История'],fields:{'Владелец':'relation'}}
];
const wikiTypes=[['text','Текст'],['number','Число'],['date','Дата'],['checkbox','Флажок'],['select','Список'],['relation','Связь с карточкой']];
const wikiWords=q=>String(q||'').trim().toLocaleLowerCase('ru').split(/\s+/).filter(Boolean);
const wikiPublic=(e,safe)=>!safe?e:{...e,blocks:e.blocks.filter(b=>b.type!=='secret'),fields:Object.fromEntries(Object.entries(e.fields||{}).filter(([k])=>!['Команды','Лут','Последствия'].includes(k)))};
const wikiScore=(e,q)=>{const words=wikiWords(q),name=e.name.toLocaleLowerCase('ru'),tags=(e.tags||'').toLocaleLowerCase('ru'),body=[e.summary,e.kind,e.status,e.arc,...e.blocks.map(b=>b.type==='image'?'':b.text),...Object.keys(e.fields||{}),...Object.values(e.fields||{})].join(' ').toLocaleLowerCase('ru');if(!words.every(w=>name.includes(w)||tags.includes(w)||body.includes(w)))return -1;return words.reduce((n,w)=>n+(name===w?50:name.startsWith(w)?25:name.includes(w)?15:tags.includes(w)?8:1),0);};
const defaultText = (t) => t === 'table' ? 'Колонка 1 | Колонка 2\n--- | ---\nЗначение | Значение' : t === 'check' ? '[ ] Новый пункт' : '';
const button = (label, icon, fn, cls = '') => react_1.default.createElement("button", { className: 'btn ' + cls, onClick: fn },
    react_1.default.createElement(icons_1.Icon, { name: icon }),
    label);
const iconButton = (label, icon, fn, cls = '') => react_1.default.createElement("button", { type: "button", title: label, "aria-label": label, className: 'icon-btn ' + cls, onClick: fn },
    react_1.default.createElement(icons_1.Icon, { name: icon }));
const visibleText = (s) => s.replace(/\[\[([^\]]+)\]\]/g, (_, v) => v.split('|')[0]);
const timeString = (n) => `${Math.floor(n / 60).toString().padStart(2, '0')}:${(n % 60).toString().padStart(2, '0')}`;
const imageFile = (f) => new Promise((resolve, reject) => { if (!f.type.startsWith('image/'))
    return reject(Error('Выберите изображение')); const r = new FileReader(); r.onload = () => resolve(String(r.result)); r.onerror = reject; r.readAsDataURL(f); });
const download = (name, text, type) => { const u = URL.createObjectURL(new Blob([text], { type })); const a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
const utf8=s=>new TextEncoder().encode(s);
function zipFiles(files){const local=[],central=[];let offset=0,csize=0;const crc=b=>{let x=0xffffffff;for(const v of b){x^=v;for(let i=0;i<8;i++)x=(x>>>1)^((x&1)?0xedb88320:0);}return (x^0xffffffff)>>>0;};const header=(n,values)=>{const b=new Uint8Array(n),v=new DataView(b.buffer);for(const [p,l,x] of values){if(l===2)v.setUint16(p,x,true);else v.setUint32(p,x,true);}return b;};for(const f of files){const name=utf8(f.name),data=typeof f.data==='string'?utf8(f.data):f.data,check=crc(data),size=data.length;if(name.length>65535||size>0xffffffff)throw Error('Слишком большой файл');const h=header(30,[[0,4,0x04034b50],[4,2,20],[6,2,2048],[14,4,check],[18,4,size],[22,4,size],[26,2,name.length]]),c=header(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,2048],[16,4,check],[20,4,size],[24,4,size],[28,2,name.length],[42,4,offset]]);local.push(h,name,data);central.push(c,name);offset+=h.length+name.length+data.length;csize+=c.length+name.length;}if(files.length>65535||offset+csize>0xffffffff)throw Error('Архив слишком большой');return new Blob([...local,...central,header(22,[[0,4,0x06054b50],[8,2,files.length],[10,2,files.length],[12,4,csize],[16,4,offset]])],{type:'application/zip'});}
const safeFile=s=>String(s||'Без названия').replace(/[\\/:*?"<>|#^\[\]\x00-\x1f]/g,'_').replace(/^\.+|\.+$/g,'').trim().slice(0,100)||'Без названия';
const mdParse=(text,name)=>{let body=String(text).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n'),meta={};const front=body.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);if(front){for(const line of front[1].split('\n')){const m=line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);if(m){try{meta[m[1]]=JSON.parse(m[2]);}catch{meta[m[1]]=m[2].replace(/^['"]|['"]$/g,'');}}}body=body.slice(front[0].length);}const title=typeof meta.title==='string'?meta.title:body.match(/^#\s+(.+)$/m)?.[1]||name.replace(/\.md$/i,'');if(body.startsWith('# '+title+'\n'))body=body.slice(title.length+3).replace(/^\n/,'');const blocks=[];let buffer=[];const push=()=>{if(buffer.length){blocks.push({type:'text',text:buffer.join('\n')});buffer=[];}};const lines=body.split('\n');for(let i=0;i<lines.length;i++){const line=lines[i];let m;if(line.startsWith('<!-- fable:secret -->')){push();const v=[];while(++i<lines.length&&lines[i]!=='<!-- /fable:secret -->')v.push(lines[i]);blocks.push({type:'secret',text:v.join('\n')});}else if((m=line.match(/^(#{1,3})\s+(.+)$/))){push();blocks.push({type:'h'+m[1].length,text:m[2]});}else if(line.startsWith('~~~')||line.startsWith('\x60\x60\x60')){push();const fence=line.slice(0,3),v=[];while(++i<lines.length&&!lines[i].startsWith(fence))v.push(lines[i]);blocks.push({type:'code',text:v.join('\n')});}else if(line==='---'){push();blocks.push({type:'divider',text:''});}else if(/^- \[[ xX]\]\s/.test(line)){push();const v=[line.slice(2)];while(i+1<lines.length&&/^- \[[ xX]\]\s/.test(lines[i+1]))v.push(lines[++i].slice(2));blocks.push({type:'check',text:v.join('\n')});}else if(!line.trim()){push();}else buffer.push(line);}push();return {title,meta,blocks};};
const matches = (e, q) => [e.name, e.kind, e.status, e.tags, e.summary, ...e.blocks.map(b => b.text), ...Object.values(e.fields)].join(' ').toLowerCase().includes(q.toLowerCase());
function resolveLink(w, name) { return w.entities.find(e => e.id === name || e.name.toLowerCase() === name.toLowerCase()); }
class TextBlock extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { editing: false, menu: '', query: '', cursor: 0 };
        this.input = null;
    }
    render() {
        const { b, app, e } = this.props;
        const { editing, menu, query, cursor } = this.state;
        const mode = b.type;
        const list = app.world().entities.filter((v) => !app.state.safe || !(0, model_1.isHidden)(v));
        const choices = menu === 'link' ? list.filter((v) => v.name.toLowerCase().includes(query.toLowerCase())).slice(0, 8) : blocks.filter(v => v[2].toLowerCase().includes(query.toLowerCase()));
        const save = (text) => app.editBlock(e.id, b.id, { text });
        const insert = (v) => { var _a; if (menu === 'slash') {
            app.editBlock(e.id, b.id, { type: v[0], text: defaultText(v[0]) });
            this.setState({ menu: '', query: '' });
            (_a = this.input) === null || _a === void 0 ? void 0 : _a.focus();
            return;
        } const before = b.text.slice(0, cursor); const at = Math.max(before.lastIndexOf('[['), before.lastIndexOf('@')); const token='[['+v.name+'|'+v.id+']]'; const text = b.text.slice(0, at) + token + b.text.slice(cursor); save(text); this.setState({ menu: '', query: '' }); setTimeout(() => { var _a, _b; (_a = this.input) === null || _a === void 0 ? void 0 : _a.focus(); const p = at + token.length; (_b = this.input) === null || _b === void 0 ? void 0 : _b.setSelectionRange(p, p); }, 0); };
        const title = mode === 'read' ? 'Для игроков' : mode === 'secret' ? 'Секрет мастера' : mode==='callout'?'Заметка':'';const H=react_1.default.createElement;const extra=()=>mode==='bullet'||mode==='numbered'?H(mode==='bullet'?'ul':'ol',{style:{paddingLeft:22}},b.text.split('\n').filter(Boolean).map((t,i)=>H('li',{key:i},app.rich(t)))):mode==='code'?H('pre',{style:{background:'#f1eff5',padding:12,borderRadius:8,whiteSpace:'pre-wrap',overflowWrap:'anywhere'}},H('code',null,b.text)):mode==='toggle'?H('details',{onClick:ev=>ev.stopPropagation()},H('summary',null,b.text.split('\n')[0]||'Раздел'),H('div',{style:{padding:'8px 0'}},app.rich(b.text.split('\n').slice(1).join('\n'))),!app.state.safe&&H('button',{className:'btn outline',onClick:()=>this.setState({editing:true})},'Редактировать')):null;
        return react_1.default.createElement("div", { className: 'block ' + mode, onDragOver:ev=>{if(!app.state.safe)ev.preventDefault()},onDrop:ev=>{if(app.state.safe)return;const id=ev.dataTransfer.getData('fable-block');if(id){ev.preventDefault();ev.stopPropagation();app.reorderBlock(e.id,id,b.id)}} },
            !app.state.safe && react_1.default.createElement("div", { className: "block-tools" },
                H('button',{type:'button',className:'icon-btn',title:'Перетащить блок',draggable:true,onDragStart:ev=>{ev.dataTransfer.setData('fable-block',b.id);ev.dataTransfer.effectAllowed='move'}},'⋮⋮'),iconButton('Дублировать блок','copy',()=>app.duplicateBlock(e.id,b.id)),iconButton('Переместить выше', 'chevron-up', () => app.moveBlock(e.id, b.id, -1)),
                iconButton('Переместить ниже', 'chevron-down', () => app.moveBlock(e.id, b.id, 1)),
                iconButton('Удалить блок', 'x', () => app.removeBlock(e.id, b.id))),
            title && react_1.default.createElement("div", { className: "block-label" },
                react_1.default.createElement(icons_1.Icon, { name: mode === 'secret' ? 'lock' : 'book-open', size: 14 }),
                title),
            mode==='divider'?H('hr',{style:{border:0,borderTop:'1px solid var(--line)',margin:'12px 0'}}):mode==='image'?H('figure',{style:{margin:'4px 0'}},H('img',{src:b.text,alt:b.caption||'Иллюстрация',style:{maxWidth:'100%',maxHeight:400,borderRadius:8,objectFit:'contain'}}),H('figcaption',null,app.state.safe?b.caption||'':H('input',{value:b.caption||'',placeholder:'Подпись к изображению',onChange:ev=>app.editBlock(e.id,b.id,{caption:ev.target.value}),style:{width:'100%',padding:5}}))):editing && !app.state.safe ? react_1.default.createElement("textarea", { autoFocus: true, ref: r => this.input = r, rows: Math.max(1, b.text.split('\n').length), value: b.text, placeholder: "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0442\u0435\u043A\u0441\u0442 \u0438\u043B\u0438 / \u0434\u043B\u044F \u043C\u0435\u043D\u044E", onBlur: () => setTimeout(() => this.setState({ editing: false, menu: '' }), 120), onChange: ev => { const t = ev.target.value, p = ev.target.selectionStart; save(t); const pre = t.slice(0, p); const l = pre.match(/(?:\[\[|@)([^\]\n]*)$/); const sl = pre.match(/^\/([^\n]*)$/); this.setState({ cursor: p, menu: l ? 'link' : sl ? 'slash' : '', query: l ? l[1] : sl ? sl[1] : '' }); }, onKeyDown: ev => { if (ev.key === 'Escape') {
                    this.setState({ editing: false, menu: '' });
                    ev.stopPropagation();
                } if (menu && ev.key === 'Enter' && choices.length) {
                    ev.preventDefault();
                    insert(choices[0]);
                } } }) : react_1.default.createElement("div", { className: "block-content", onClick: () => !app.state.safe && this.setState({ editing: true }) }, b.text ? ['bullet','numbered','code','toggle'].includes(mode)?extra():mode === 'table' ? react_1.default.createElement("table", { className: "md-table" },
                react_1.default.createElement("tbody", null, b.text.split('\n').filter((s) => !/^[-| :]+$/.test(s)).map((s, i) => react_1.default.createElement("tr", { key: i }, s.replace(/^\||\|$/g, '').split('|').map((c, j) => i === 0 ? react_1.default.createElement("th", { key: j }, c.trim()) : react_1.default.createElement("td", { key: j }, app.rich(c.trim()))))))) : mode === 'check' ? b.text.split('\n').map((s, i) => react_1.default.createElement("label", { className: "task-row", key: i, onClick: ev => ev.stopPropagation() },
                react_1.default.createElement("input", { type: "checkbox", disabled: app.state.safe, checked: /^\[x\]/i.test(s), onChange: () => { const a = b.text.split('\n'); a[i] = (/^\[x\]/i.test(s) ? '[ ]' : '[x]') + ' ' + s.replace(/^\[[ x]\]\s*/i, ''); save(a.join('\n')); } }),
                app.rich(s.replace(/^\[[ x]\]\s*/i, '')),
                react_1.default.createElement("button", { className: "bare", onClick: () => this.setState({ editing: true }) }, "\u270E"))) : app.rich(b.text) : react_1.default.createElement("span", { className: "placeholder" }, app.state.safe ? '' : 'Введите текст или / для меню')),
            editing && menu && react_1.default.createElement("div", { className: "suggestions", onMouseDown: ev => ev.preventDefault() },
                react_1.default.createElement("div", { className: "menu-caption" }, menu === 'link' ? 'ССЫЛКА НА СУЩНОСТЬ' : 'ВСТАВИТЬ БЛОК'),
                choices.length ? choices.map((v) => react_1.default.createElement("button", { key: menu === 'link' ? v.id : v[0], onClick: () => insert(v) },
                    react_1.default.createElement(icons_1.Icon, { name: menu === 'link' ? model_1.icons[v.kind] : v[1] }),
                    menu === 'link' ? v.name : v[2])) : react_1.default.createElement("span", { className: "muted" }, "\u041D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E")));
    }
}
class App extends react_1.default.Component {
    constructor() {
        super(...arguments);
        this.state = { data: store_1.store.getState(), tab: ['sessions','relations'].includes(new URLSearchParams(location.search).get('view'))?new URLSearchParams(location.search).get('view'):'graph', safe: false, zen: false, sidebar: window.innerWidth > 700, inspector: window.innerWidth > 700, search: '', filter: 'all', statusFilter: 'all', tagFilter: '', palette: false, paletteQuery: '', modal: '', form: {}, toast: '', folded: {}, tool: true, addMenu: false, graphFilter: 'all', graphMentions: false, graphArc: '', graphFocus: '', graphDepth: 1, graphBoard: '', graphFolder:'all', wikiQuery:'',wikiKind:'all',wikiFolder:'all',wikiOrder:'name',paletteKind:'all',paletteScope:'world', mapFilter: 'all',atlasId:'',timeEpoch:'all',timeZoom:1,timeMode:'line',timeKind:'all',calendarYear:0,calendarMonth:1,tarrusStatus:'',tarrusBusy:false,campaignPane:'overview',campaignSession:'',campaignQuest:'',campaignArc:'',relFocus:'',relType:'all',relScope:'all', mapAdd: false, mapZoom: 1, mapPan: { x: 0, y: 0 }, mapPoint: null, sort: 'name', sortDir: 1, timer: 0, running: false, session: false, dragId: '', dragFolder: '' };
        this.canvasHistory = {}; this.fileInput = null;this.tarrusToken='';
        this.mapInput = null;
        this.mapImage = null;
        this.mapDrag = null;
        this.keys = (ev) => { if(this.state.tab==='graph'&&!this.state.safe&&!this.state.modal&&!this.state.palette&&!(ev.target.closest&&ev.target.closest('input,textarea,select,[contenteditable=true]'))&&(ev.ctrlKey||ev.metaKey)&&['z','y'].includes(ev.key.toLowerCase())){ev.preventDefault();this.canvasUndo(ev.shiftKey||ev.key.toLowerCase()==='y');return;} if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
            ev.preventDefault();
            this.setState({ palette: !this.state.palette, paletteQuery: '' });
        } if (ev.key === 'Escape')
            this.setState({ palette: false, modal: '', addMenu: false }); };
        this.importWorld = async (f) => { try {
            const raw = JSON.parse(await f.text());
            if(raw.workspace||Array.isArray(raw.worlds)){if(!window.confirm('Импортировать резервную копию как новые миры?'))return;this.restoreBackup(raw);this.notify('Копия импортирована');return;}const w = raw.world || raw;
            if (!w || typeof w.name !== 'string' || !Array.isArray(w.entities) || !Array.isArray(w.edges))
                throw Error('Неверный формат мира');
            const ids = new Set();
            for (const e of w.entities) {
                if (typeof e.id !== 'string' || ids.has(e.id) || !model_1.kinds.includes(e.kind) || typeof e.name !== 'string' || !Array.isArray(e.blocks) || !e.blocks.every((b) => typeof b.id === 'string' && typeof b.text === 'string'))
                    throw Error('Повреждённая карточка');
                ids.add(e.id);
            }
            const base = (0, model_1.emptyWorld)(w.name);
            const merged = { ...base, ...w, id: (0, model_1.uid)(), entities: w.entities.map((e) => ({ ...(0, model_1.entity)(e.kind, e.name, e.folder, e.id), ...e })), edges: w.edges.filter((e) => ids.has(e.source) && ids.has(e.target)) };
            (0, store_1.change)(d => { var _a; return ({ worlds: [...d.worlds, merged], active: merged.id, selected: ((_a = merged.entities[0]) === null || _a === void 0 ? void 0 : _a.id) || '' }); });
            this.setState({ tab: 'graph', graphArc: '', graphFocus: '', filter: 'all', search: '', statusFilter: 'all', tagFilter: '' });
            this.notify('Мир импортирован');
        }
        catch (err) {
            this.notify('Ошибка импорта: ' + err.message);
        } };
    }
    componentDidMount() { this.unsub = store_1.store.subscribe(data => this.setState({ data })); document.addEventListener('keydown', this.keys); this.interval = setInterval(() => { if (this.state.running)
        this.setState((s) => ({ timer: s.timer + 1 })); }, 1000); }
    componentWillUnmount() { var _a; (_a = this.unsub) === null || _a === void 0 ? void 0 : _a.call(this); clearInterval(this.interval); clearTimeout(this.toastTimer); document.removeEventListener('keydown', this.keys); }
    world() { return this.state.data.worlds.find((w) => w.id === this.state.data.active) || this.state.data.worlds[0]; }
    entities() { return this.world().entities.filter(e => !this.state.safe || !(0, model_1.isHidden)(e)); }
    selected() { return this.entities().find(e => e.id === this.state.data.selected); }
    history(){const id=this.world().id;return this.canvasHistory[id]||(this.canvasHistory[id]={past:[],future:[]});}
    updateWorld(fn) {const h=this.history();if(['map','graph'].includes(this.state.tab)&&!this.state.safe){h.past.push(this.world());if(h.past.length>30)h.past.shift();h.future=[];}else{h.past=[];h.future=[];} (0, store_1.change)(d => ({ ...d, worlds: d.worlds.map(w => w.id === d.active ? fn(w) : w) })); }
    canvasUndo(redo=false){if(this.state.safe)return;const h=this.history(),src=redo?h.future:h.past,dst=redo?h.past:h.future;if(!src.length)return;dst.push(this.world());const w=src.pop();(0,store_1.change)(d=>({...d,selected:w.entities.some(e=>e.id===d.selected)?d.selected:'',worlds:d.worlds.map(x=>x.id===w.id?w:x)}));if(this.state.graphBoard&&!(w.boards||[]).some(b=>b.id===this.state.graphBoard))this.setState({graphBoard:''});}
    currentBoard(){return (this.world().boards||[]).some(b=>b.id===this.state.graphBoard)?this.state.graphBoard:'';}
    openBoard(id){this.setState({graphBoard:id||'',graphFocus:'',graphArc:'',graphFilter:'all',graphFolder:'all'});}
    canvasMove(ids,dx,dy){if(this.state.safe)return;this.updateWorld(w=>({...w,entities:w.entities.map(e=>ids.includes(e.id)?{...e,x:e.x+dx,y:e.y+dy}:e)}));}
    canvasGroup(ids,remove=false){if(this.state.safe||!ids.length)return;const name=remove?'':window.prompt('Название группы','Сюжетная арка');if(name===null||(!remove&&!name.trim()))return;this.updateWorld(w=>({...w,entities:w.entities.map(e=>ids.includes(e.id)?{...e,canvasGroup:name.trim()}:e)}));}
    canvasColor(ids){if(this.state.safe||!ids.length)return;const c=window.prompt('Цвет карточек (#RRGGBB), пусто — сброс','#8b5cf6');if(c===null||c&&!/^#[0-9a-f]{6}$/i.test(c))return;this.updateWorld(w=>({...w,entities:w.entities.map(e=>ids.includes(e.id)?{...e,canvasColor:c}:e)}));}
    canvasNest(ids=[]){if(this.state.safe)return;const parent=this.currentBoard(),name=window.prompt('Название вложенной доски','Новая сюжетная арка');if(!name||!name.trim())return;const id=(0,model_1.uid)(),board={id,parent,name:name.trim()},e=(0,model_1.entity)('Заметка',board.name);const selected=this.world().entities.filter(x=>ids.includes(x.id));e.boardId=parent;e.childBoard=id;e.x=selected.length?Math.min(...selected.map(x=>x.x)):80;e.y=selected.length?Math.min(...selected.map(x=>x.y)):80;this.updateWorld(w=>({...w,boards:[...(w.boards||[]),board],entities:[...w.entities.map(x=>ids.includes(x.id)?{...x,boardId:id,canvasGroup:''}:x),e]}));this.openBoard(id);}
    canvasFree(kind){if(this.state.safe)return;const worldId=this.world().id,board=this.currentBoard();const add=(name,summary,image)=>{if(this.world().id!==worldId||this.state.safe)return;const e=(0,model_1.entity)('Заметка',name);e.visualKind=kind;e.boardId=board;e.summary=summary;e.image=image;e.x=80+(this.world().entities.length%4)*230;e.y=80+Math.floor(this.world().entities.length/4)*125;if(summary)e.blocks=[(0,model_1.block)('text',summary)];this.updateWorld(w=>({...w,entities:[...w.entities,e]}));this.select(e.id);this.setState({graphFocus:'',graphFilter:'all',graphArc:''});};if(kind==='text'){const t=window.prompt('Текст карточки');if(t&&t.trim())add('Текстовая заметка',t.trim(),'');}else{const input=document.createElement('input');input.type='file';input.accept='image/*';input.onchange=async()=>{const f=input.files[0];if(!f)return;if(f.size>2*1024*1024)return this.notify('Выберите изображение до 2 МБ');try{add(f.name,'',await imageFile(f));}catch(e){this.notify('Не удалось загрузить изображение');}};input.click();}}
    patchWorld(p) { this.updateWorld(w => ({ ...w, ...p })); }
    edit(id, p) { this.updateWorld(w => { const old = w.entities.find(e => e.id === id); const rename = old && p.name !== undefined && p.name !== old.name; return { ...w, entities: w.entities.map(e => { let v = e.id === id ? { ...e, ...p } : e; if (rename) {
            const fix = (text) => text.replace(/\[\[([^\]]+)\]\]/g, (all, raw) => { const [label, target] = raw.split('|'); return target === old.id && label===old.name ? '[['+p.name+'|'+old.id+']]' : target === old.name ? '[[' + label + '|' + p.name + ']]' : !target && label === old.name ? '[[' + p.name + ']]' : all; });
            v = { ...v, blocks: v.blocks.map(b => ({ ...b, text: fix(b.text) })), fields: Object.fromEntries(Object.entries(v.fields).map(([k, value]) => [k, value === old.name ? p.name : value])) };
        } return v; }) }; }); }
    editField(e,key,value){if(this.state.safe)return;this.edit(e.id,{fields:{...e.fields,[key]:value}});}
    setField(e,name,type,value,options){if(this.state.safe||!name||['__proto__','constructor','prototype'].includes(name))return false;const meta={type:wikiTypes.some(t=>t[0]===type)?type:'text',options:String(options||'').split(',').map(x=>x.trim()).filter(Boolean)};let v=value===undefined?'':String(value);if(meta.type==='checkbox')v=v==='true'?'true':'false';if(meta.type==='number'&&v&&!Number.isFinite(Number(v)))return false;if(meta.type==='select'&&v&&!meta.options.includes(v))return false;this.edit(e.id,{fields:{...e.fields,[name]:v},fieldMeta:{...(e.fieldMeta||{}),[name]:meta}});return true;}
    fieldControl(e,k,v){const H=react_1.default.createElement,m=(e.fieldMeta||{})[k]||{type:'text'},safe=this.state.safe,change=x=>this.editField(e,k,x);if(m.type==='checkbox')return H('input',{type:'checkbox',checked:v==='true',disabled:safe,onChange:ev=>change(String(ev.target.checked))});if(m.type==='relation')return H('select',{value:v||'',disabled:safe,onChange:ev=>change(ev.target.value)},H('option',{value:''},'—'),this.entities().filter(x=>x.id!==e.id).map(x=>H('option',{key:x.id,value:x.id},x.name)));if(m.type==='select')return H('select',{value:v||'',disabled:safe,onChange:ev=>change(ev.target.value)},H('option',{value:''},'—'),(m.options||[]).map(x=>H('option',{key:x,value:x},x)));return H('input',{type:m.type==='number'?'number':m.type==='date'?'date':'text',value:v||'',readOnly:safe,placeholder:'—',onChange:ev=>change(ev.target.value)});}
    duplicateBlock(id,bid){if(this.state.safe)return;const e=this.world().entities.find(x=>x.id===id),i=e?e.blocks.findIndex(x=>x.id===bid):-1;if(i<0)return;const a=e.blocks.slice();a.splice(i+1,0,{...a[i],id:(0,model_1.uid)()});this.edit(id,{blocks:a});}
    reorderBlock(id,source,target){if(this.state.safe||source===target)return;const e=this.world().entities.find(x=>x.id===id);if(!e)return;const a=e.blocks.slice(),i=a.findIndex(x=>x.id===source),j=a.findIndex(x=>x.id===target);if(i<0||j<0)return;const [v]=a.splice(i,1);a.splice(j,0,v);this.edit(id,{blocks:a});}
    addImageBlock(e){if(this.state.safe)return;const wid=this.world().id, input=document.createElement('input');input.type='file';input.accept='image/*';input.onchange=async()=>{const f=input.files[0];if(!f)return;if(f.size>2*1024*1024)return this.notify('Изображение должно быть до 2 МБ');try{const src=await imageFile(f);if(this.world().id!==wid||this.state.safe)return;const cur=this.world().entities.find(x=>x.id===e.id);if(cur)this.edit(e.id,{blocks:[...cur.blocks,{...(0,model_1.block)('image',src),caption:''}]});}catch(err){this.notify('Не удалось загрузить изображение');}};input.click();}
    templates(){return [...wikiTemplates,...(this.world().wikiTemplates||[])];}
    saveTemplate(e,name){if(this.state.safe||!name||!name.trim())return false;const t={id:(0,model_1.uid)(),name:name.trim(),kind:e.kind,layout:e.blocks.filter(b=>b.type!=='secret'&&b.type!=='image').map(b=>({type:b.type,text:['h1','h2','h3'].includes(b.type)?b.text:''})),fields:Object.fromEntries(Object.keys(e.fields||{}).filter(k=>!['Команды','Лут','Последствия'].includes(k)).map(k=>[k,(e.fieldMeta||{})[k]||{type:'text'}]))};this.patchWorld({wikiTemplates:[...(this.world().wikiTemplates||[]),t]});return true;}
    applyTemplate(e,id){const t=this.templates().find(x=>x.id===id&&x.kind===e.kind);if(!t)return e;const a=t.layout?t.layout.map(b=>(0,model_1.block)(b.type,b.text||'')):t.sections.flatMap(h=>[(0,model_1.block)('h2',h),(0,model_1.block)('text','')]);const fields={...e.fields},fieldMeta={...(e.fieldMeta||{})};for(const [k,v] of Object.entries(t.fields||{})){if(['__proto__','constructor','prototype'].includes(k))continue;const m=typeof v==='string'?{type:v}:v;fieldMeta[k]=m;fields[k]=m.type==='checkbox'?'false':'';}return {...e,blocks:a.length?a:e.blocks,fields,fieldMeta};}
    findArticles(q,scope='world',kind='all'){const safe=this.state.safe,worlds=scope==='all'&&!safe?this.state.data.worlds:[this.world()];return worlds.flatMap(w=>w.entities.filter(e=>(!safe||!(0,model_1.isHidden)(e))&&(kind==='all'||e.kind===kind)).map(e=>{const clean=wikiPublic(e,safe);return {e,w,score:wikiScore(clean,q),snippet:this.searchSnippet(clean,q)}}).filter(x=>x.score>=0)).sort((a,b)=>b.score-a.score||a.e.name.localeCompare(b.e.name,'ru'));}
    searchSnippet(e,q){const terms=wikiWords(q);const texts=[e.summary,...e.blocks.filter(b=>b.type!=='image').map(b=>b.text),...Object.values(e.fields||{})].map(String);const line=texts.find(t=>terms.some(w=>t.toLocaleLowerCase('ru').includes(w)))||e.summary||'';const t=visibleText(line);const at=terms.length?t.toLocaleLowerCase('ru').indexOf(terms[0]):-1;const start=Math.max(0,at-45);return (start?'…':'')+t.slice(start,start+160)+(t.length>start+160?'…':'');}
    openArticle(wid,id){if(this.world().id!==wid)this.switchWorld(wid);(0,store_1.change)(d=>({...d,selected:id}));this.setState({tab:'doc',palette:false,addMenu:false,...(window.innerWidth<=700?{sidebar:false}:{})});}
    showOnCanvas(e){this.openBoard(e.boardId||'');this.setState({tab:'graph',graphFocus:e.id});}
    wiki(){const H=react_1.default.createElement,s=this.state,w=this.world(),all=this.entities(),rows=this.findArticles(s.wikiQuery,'world',s.wikiKind).filter(x=>s.wikiFolder==='all'||x.e.folder===s.wikiFolder);if(s.wikiOrder==='kind')rows.sort((a,b)=>a.e.kind.localeCompare(b.e.kind,'ru')||a.e.name.localeCompare(b.e.name,'ru'));else if(s.wikiOrder==='name'&&!s.wikiQuery)rows.sort((a,b)=>a.e.name.localeCompare(b.e.name,'ru'));const sel=(label,value,opts,fn)=>H('select',{'aria-label':label,value,onChange:ev=>fn(ev.target.value)},opts.map(([v,n])=>H('option',{key:v,value:v},n)));return H('div',{className:'view database-view'},H('div',{className:'view-heading'},H('div',null,H('div',{className:'eyebrow'},'FABLE · ЭНЦИКЛОПЕДИЯ'),H('h1',null,'Библиотека мира'),H('p',null,w.name+' · '+all.length+' статей')),!s.safe&&button('Новая статья','plus',()=>this.create(),'primary')),H('div',{className:'view-toolbar',style:{flexWrap:'wrap'}},H('input',{placeholder:'Поиск по статьям, тегам, содержимому…',value:s.wikiQuery,onChange:ev=>this.setState({wikiQuery:ev.target.value}),style:{minWidth:180,flex:1}}),sel('Тип',s.wikiKind,[['all','Все типы'],...model_1.kinds.map(k=>[k,k])],v=>this.setState({wikiKind:v})),sel('Папка',s.wikiFolder,[['all','Все папки'],['','Без папки'],...w.folders.filter(f=>!s.safe||!f.secret).map(f=>[f.id,f.name])],v=>this.setState({wikiFolder:v})),sel('Сортировка',s.wikiOrder,[['name','По названию'],['kind','По типу']],v=>this.setState({wikiOrder:v}))),H('div',{className:'db-scroll',style:{padding:16,overflow:'auto',flex:1}},!s.safe&&H('section',{style:{marginBottom:22}},H('h3',{style:{marginBottom:10}},'Начать по шаблону'),H('div',{style:{display:'flex',flexWrap:'wrap',gap:6}},this.templates().map(t=>H('button',{key:t.id,className:'btn outline',onClick:()=>this.modal('create',{kind:t.kind,folder:'',name:'',template:t.id})},t.name)))),H('h3',{style:{marginBottom:10}},'Статьи · '+rows.length),H('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(195px,1fr))',gap:10}},rows.map(({e,snippet})=>H('button',{key:e.id,className:'backlink',style:{minHeight:95,margin:0,alignItems:'flex-start',padding:12},onClick:()=>this.open(e.id)},H('div',{className:'mini-icon'},H(icons_1.Icon,{name:model_1.icons[e.kind]})),H('div',{style:{flex:1,minWidth:0,textAlign:'left'}},H('small',null,e.kind+' · '+e.status),H('strong',{style:{marginTop:6,whiteSpace:'normal'}},e.name),H('div',{style:{marginTop:6,fontSize:11,color:'var(--muted)',overflowWrap:'anywhere'}},snippet.slice(0,110))))),!rows.length&&H('p',{className:'muted'},'Нет подходящих статей'))));}

    editBlock(id, bid, p) { const e = this.world().entities.find(x => x.id === id); if (e)
        this.edit(id, { blocks: e.blocks.map(b => b.id === bid ? { ...b, ...p } : b) }); }
    removeBlock(id, bid) { const e = this.world().entities.find(x => x.id === id); if (e)
        this.edit(id, { blocks: e.blocks.filter(b => b.id !== bid) }); }
    moveBlock(id, bid, dir) { const e = this.world().entities.find(x => x.id === id); if (!e)
        return; const a = e.blocks.slice(), i = a.findIndex(b => b.id === bid), j = i + dir; if (j < 0 || j >= a.length)
        return; [a[i], a[j]] = [a[j], a[i]]; this.edit(id, { blocks: a }); }
    open(id, tab = 'doc') { if (!this.entities().some(e => e.id === id))
        return; (0, store_1.change)(d => ({ ...d, selected: id })); this.setState({ tab, palette: false, addMenu: false, ...(window.innerWidth <= 700 ? { sidebar: false } : {}) }); }
    select(id) { (0, store_1.change)(d => ({ ...d, selected: id })); this.setState({ inspector: true, ...(window.innerWidth <= 700 ? { sidebar: false } : {}) }); }
    notify(toast) { clearTimeout(this.toastTimer); this.setState({ toast }); this.toastTimer = setTimeout(() => this.setState({ toast: '' }), 2800); }
    modal(modal, form = {}) { this.setState({ modal, form, addMenu: false, palette: false }); }
    form(p) { this.setState((s) => ({ form: { ...s.form, ...p } })); }
    create(kind = 'Заметка', folder = '') { this.modal('create', { kind, folder, name: '' }); }
    newEntity() { const { kind, name, folder } = this.state.form; if (!(name === null || name === void 0 ? void 0 : name.trim()))
        return; let e = (0, model_1.entity)(kind, name.trim(), folder); e=this.applyTemplate(e,this.state.form.template); if (this.state.tab === 'graph' && this.state.graphArc)
        e.arc = this.state.graphArc; e.boardId=this.state.tab==='graph'?this.currentBoard():''; e.x = 80 + (this.world().entities.length % 4) * 260; e.y = 80 + Math.floor(this.world().entities.length / 4) * 160; this.updateWorld(w => ({ ...w, entities: [...w.entities, e] })); (0, store_1.change)(d => ({ ...d, selected: e.id })); this.setState({ modal: '', tab: this.state.tab === 'graph' ? 'graph' : this.state.tab==='campaign'?'campaign':'doc', campaignSession:kind==='Сессия'?e.id:this.state.campaignSession,campaignQuest:kind==='Квест'?e.id:this.state.campaignQuest,palette: false, addMenu: false, graphFocus: '', graphFilter: this.state.tab === 'graph' && this.state.graphFilter !== 'all' ? kind : this.state.graphFilter, sidebar: window.innerWidth > 700 ? this.state.sidebar : false }); this.notify('Создано: ' + e.name); }
    deleteEntity(e) { this.modal('confirm', { title: 'Удалить «' + e.name + '»?', description: 'Связи и пин этой карточки тоже будут удалены.', action: () => { this.updateWorld(w => ({ ...w, entities: w.entities.filter(x => x.id !== e.id), edges: w.edges.filter(x => x.source !== e.id && x.target !== e.id) })); (0, store_1.change)(d => ({ ...d, selected: '' })); this.notify('Карточка удалена'); } }); }
    switchWorld(id) { const w = this.state.data.worlds.find((x) => x.id === id); if (!w)
        return; (0, store_1.change)(d => { var _a; return ({ ...d, active: id, selected: ((_a = w.entities.find((e) => !this.state.safe || !(0, model_1.isHidden)(e))) === null || _a === void 0 ? void 0 : _a.id) || '' }); }); this.setState({ tab: 'graph', graphArc: '', graphFocus: '', graphBoard:'',graphFolder:'all', search: '', filter: 'all', statusFilter: 'all', tagFilter: '',atlasId:'',timeEpoch:'all',relFocus:'',calendarYear:0,calendarMonth:1, mapZoom: 1, mapPan: { x: 0, y: 0 } }); }
    addWorld(clean = false) { var _a; const n = ((_a = this.state.form.name) === null || _a === void 0 ? void 0 : _a.trim()) || 'Новый мир'; const w = (0, model_1.emptyWorld)(n); (0, store_1.change)(d => ({ worlds: [...d.worlds.filter(x => !clean || x.id !== d.active), w], active: w.id, selected: '' })); this.setState({ modal: '', tab: 'graph', graphArc: '', graphFocus: '', search: '', filter: 'all', statusFilter: 'all', tagFilter: '' }); this.notify('Мир создан'); }
    copy(text) { var _a; if ((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)
        navigator.clipboard.writeText(text).then(() => this.notify('Скопировано')).catch(() => this.copyFallback(text));
    else
        this.copyFallback(text); }
    copyFallback(text) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); this.notify(ok ? 'Скопировано' : 'Не удалось скопировать'); }
    exportWorld() { download(this.world().name + '.json', JSON.stringify({ version: 1, world: this.world() }, null, 2), 'application/json'); this.notify('Мир экспортирован'); }
    rich(text) { const w = this.world(); return text.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => { if (part.startsWith('[[')) {
        const [label, target] = part.slice(2, -2).split('|');
        const e = resolveLink(w, target || label);
        if (!e)
            return react_1.default.createElement("span", { key: i, className: "unresolved" }, label);
        if (this.state.safe && (0, model_1.isHidden)(e))
            return react_1.default.createElement("span", { key: i }, "[\u0441\u043A\u0440\u044B\u0442\u043E]");
        return react_1.default.createElement("span", { key: i, className: "link-wrap" },
            react_1.default.createElement("button", { className: 'wiki-link ' + (e.priority === 'Основной' ? 'orange' : ''), onClick: ev => { ev.stopPropagation(); this.open(e.id); } },
                react_1.default.createElement(icons_1.Icon, { name: model_1.icons[e.kind], size: 13 }),
                label),
            react_1.default.createElement("span", { className: "hover-card" },
                e.image && react_1.default.createElement("img", { src: e.image }),
                react_1.default.createElement("strong", null, e.name),
                react_1.default.createElement("small", null,
                    e.kind,
                    " \u00B7 ",
                    e.status),
                react_1.default.createElement("span", null, e.summary)));
    } if (part.startsWith('**'))
        return react_1.default.createElement("strong", { key: i }, part.slice(2, -2)); if (part.startsWith('`'))
        return react_1.default.createElement("code", { key: i }, part.slice(1, -1)); return react_1.default.createElement(react_1.default.Fragment, { key: i }, part); }); }
    backlinksLegacy(e) { return this.entities().flatMap(v => v.id === e.id ? [] : v.blocks.filter(b => !this.state.safe || b.type !== 'secret').filter(b => Array.from(b.text.matchAll(/\[\[([^\]]+)\]\]/g)).some(m => { var _a; const n = m[1].split('|').pop(); return ((_a = resolveLink(this.world(), n)) === null || _a === void 0 ? void 0 : _a.id) === e.id; })).map(b => ({ v, b }))); }
    backlinks(e){const list=this.backlinksLegacy(e),seen=new Set(list.map(x=>x.v.id+'|'+x.b.id)),w=this.world(),safe=this.state.safe;for(const v of this.entities()){if(v.id===e.id)continue;for(const [k,val] of Object.entries(wikiPublic(v,safe).fields||{})){if((v.fieldMeta||{})[k]?.type==='relation'&&val===e.id)list.push({v,b:{id:'field-'+k,text:'Свойство: '+k}});}for(const edge of w.edges.filter(x=>(x.source===v.id&&x.target===e.id||x.target===v.id&&x.source===e.id)&&(!safe||x.type!=='secret'))){list.push({v,b:{id:'edge-'+edge.id,text:(edge.source===e.id?'Исходящая связь: ':'Входящая связь: ')+(edge.label||model_1.edgeNames[edge.type]||'Связь')}});}}return list;}
    folderDrop(ev, folder) { var _a; ev.preventDefault(); ev.stopPropagation(); const id = ev.dataTransfer.getData('entity'); const fid = ev.dataTransfer.getData('folder'); if (id)
        this.edit(id, { folder });
    else if (fid && fid !== folder) {
        let p = folder;
        while (p) {
            if (p === fid)
                return;
            p = ((_a = this.world().folders.find(x => x.id === p)) === null || _a === void 0 ? void 0 : _a.parent) || '';
        }
        this.updateWorld(w => ({ ...w, folders: w.folders.map(f => f.id === fid ? { ...f, parent: folder } : f) }));
    } }
    filtered() { const s = this.state; return this.entities().filter(e => (s.filter === 'all' || e.kind === s.filter) && (s.statusFilter === 'all' || e.status === s.statusFilter) && (!s.tagFilter || e.tags.toLowerCase().includes(s.tagFilter.toLowerCase())) && (!s.search || matches(this.state.safe ? { ...e, blocks: e.blocks.filter(b => b.type !== 'secret') } : e, s.search))); }
    treeRow(e) { return react_1.default.createElement("div", { key: e.id, draggable: !this.state.safe, onDragStart: ev => { ev.dataTransfer.setData('entity', e.id); ev.dataTransfer.effectAllowed = 'move'; }, onDragOver: ev => ev.preventDefault(), onDrop: ev => { const id = ev.dataTransfer.getData('entity'); if (!id || id === e.id)
            return; ev.preventDefault(); ev.stopPropagation(); this.updateWorld(w => { const a = w.entities.slice(), i = a.findIndex(x => x.id === id); if (i < 0)
            return w; const [v] = a.splice(i, 1); a.splice(a.findIndex(x => x.id === e.id), 0, { ...v, folder: e.folder }); return { ...w, entities: a }; }); }, className: 'tree-row ' + (this.state.data.selected === e.id ? 'active' : ''), onClick: () => this.open(e.id) },
        react_1.default.createElement(icons_1.Icon, { name: model_1.icons[e.kind], size: 16 }),
        react_1.default.createElement("span", null, e.name),
        (0, model_1.isHidden)(e) && react_1.default.createElement(icons_1.Icon, { name: "lock", size: 12 })); }
    tree(parent, items) { const fs = this.world().folders.filter(f => f.parent === parent&&(!this.state.safe||!f.secret)); return react_1.default.createElement(react_1.default.Fragment, null,
        fs.map(f => react_1.default.createElement("div", { key: f.id, className: "tree-folder", onDragOver: ev => ev.preventDefault(), onDrop: ev => this.folderDrop(ev, f.id) },
            react_1.default.createElement("div", { className: "folder-row", draggable: !this.state.safe, onDragStart: ev => ev.dataTransfer.setData('folder', f.id) },
                react_1.default.createElement("button", { className: "folder-toggle", onClick: () => this.setState({ folded: { ...this.state.folded, [f.id]: !this.state.folded[f.id] } }) },
                    react_1.default.createElement(icons_1.Icon, { name: this.state.folded[f.id] ? 'chevron-right' : 'chevron-down', size: 13 }),
                    react_1.default.createElement(icons_1.Icon, { name: "folder", size: 16 }),
                    react_1.default.createElement("span", null, f.name)),
                !this.state.safe && react_1.default.createElement("button", { className: "tiny", title: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0432 \u043F\u0430\u043F\u043A\u0443", onClick: () => this.create('Заметка', f.id) }, "+")),
            !this.state.folded[f.id] && react_1.default.createElement("div", { className: "tree-indent" }, this.tree(f.id, items)))),
        items.filter(e => e.folder === parent || (!parent && !this.world().folders.some(f => f.id === e.folder))).map(e => this.treeRow(e))); }
    sidebar() { const w = this.world(), s = this.state; return react_1.default.createElement("aside", { className: "sidebar" },
        react_1.default.createElement("div", { className: "brand" },
            react_1.default.createElement("div", { className: "logo" },
                react_1.default.createElement(icons_1.Icon, { name: "layers", size: 21 })),
            react_1.default.createElement("div", null,
                react_1.default.createElement("strong", null,
                    "fable",
                    react_1.default.createElement("span", null, ".")),
                react_1.default.createElement("small", null, "\u041C\u0410\u0421\u0422\u0415\u0420\u0421\u041A\u0410\u042F \u041C\u0418\u0420\u041E\u0412")),
            iconButton('Скрыть навигацию', 'panel-left-close', () => this.setState({ sidebar: false }))),
        react_1.default.createElement("div", { className: "world-select" },
            react_1.default.createElement("div", { className: "world-icon" },
                react_1.default.createElement(icons_1.Icon, { name: "sparkles", size: 19 })),
            react_1.default.createElement("select", { "aria-label": "\u041C\u0438\u0440", value: w.id, onChange: ev => ev.target.value === 'new' ? this.modal('world', { name: '' }) : this.switchWorld(ev.target.value) },
                s.data.worlds.map((x) => react_1.default.createElement("option", { key: x.id, value: x.id }, x.name)),
                !s.safe && react_1.default.createElement("option", { value: "new" }, "+ \u041D\u043E\u0432\u044B\u0439 \u043C\u0438\u0440")),
            react_1.default.createElement(icons_1.Icon, { name: "chevrons-up-down", size: 14 })),
        react_1.default.createElement("button", { className: "search-trigger", onClick: () => this.setState({ palette: true, paletteQuery: '' }) },
            react_1.default.createElement(icons_1.Icon, { name: "search" }),
            react_1.default.createElement("span", null, "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u043F\u043E\u0438\u0441\u043A"),
            react_1.default.createElement("kbd", null, "Ctrl K")),
        !s.safe && button('Создать', 'plus', () => this.create(), 'primary full'),
        react_1.default.createElement("div", { className: "side-section" },
            react_1.default.createElement("span", null, "\u0420\u0410\u0411\u041E\u0427\u0415\u0415 \u041F\u0420\u041E\u0421\u0422\u0420\u0410\u041D\u0421\u0422\u0412\u041E")),
        react_1.default.createElement("div", { className: "side-links" }, [['wiki','book-open','Энциклопедия'],['doc','file-text','Текущая статья'], ['graph', 'workflow', 'Сюжетные схемы'], ['map', 'map', 'Карта мира'], ['timeline', 'calendar-days', 'Хронология'], ['relations','link','Отношения'], ['campaign','book-open','Кампания'], ['table', 'database', 'Все сущности'],['data','download','Данные и резервные копии']].map(([id, ic, n]) => react_1.default.createElement("button", { key: id, className: s.tab === id ? 'current' : '', onClick: () => this.setState({ tab: id }) },
            react_1.default.createElement(icons_1.Icon, { name: ic }),
            n))),
        react_1.default.createElement("div", { className: "side-section" },
            react_1.default.createElement("span", null, "\u0421\u0422\u0420\u0423\u041A\u0422\u0423\u0420\u0410 \u041C\u0418\u0420\u0410"),
            !s.safe && iconButton('Новая папка', 'folder-plus', () => this.modal('folder', { name: '', parent: '' }))),
        react_1.default.createElement("div", { className: "filter-row" },
            react_1.default.createElement("input", { placeholder: "\u0424\u0438\u043B\u044C\u0442\u0440 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F\u2026", value: s.search, onChange: ev => this.setState({ search: ev.target.value }) }),
            react_1.default.createElement("select", { title: "\u0422\u0438\u043F", value: s.filter, onChange: ev => this.setState({ filter: ev.target.value }) },
                react_1.default.createElement("option", { value: "all" }, "\u0412\u0441\u0435 \u0442\u0438\u043F\u044B"),
                model_1.kinds.map(k => react_1.default.createElement("option", { key: k }, k)))),
        react_1.default.createElement("div", { className: "filter-row secondary-filter" },
            react_1.default.createElement("select", { title: "\u0421\u0442\u0430\u0442\u0443\u0441", value: s.statusFilter, onChange: ev => this.setState({ statusFilter: ev.target.value }) },
                react_1.default.createElement("option", { value: "all" }, "\u0412\u0441\u0435 \u0441\u0442\u0430\u0442\u0443\u0441\u044B"),
                Array.from(new Set(this.entities().map(e => e.status))).map(x => react_1.default.createElement("option", { key: x }, x))),
            react_1.default.createElement("input", { placeholder: "\u0422\u0435\u0433\u2026", value: s.tagFilter, onChange: ev => this.setState({ tagFilter: ev.target.value }) })),
        react_1.default.createElement("div", { className: "tree", onDragOver: ev => ev.preventDefault(), onDrop: ev => this.folderDrop(ev, '') }, this.tree('', this.filtered())),
        react_1.default.createElement("div", { className: "sidebar-bottom" },
            react_1.default.createElement("div", { className: "local-mark" },
                react_1.default.createElement("span", { className: "online-dot" }),
                " \u041B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0435 \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E"),
            !s.safe && react_1.default.createElement("div", { className: "side-actions" },
                iconButton('Импорт JSON', 'upload', () => { var _a; return (_a = this.fileInput) === null || _a === void 0 ? void 0 : _a.click(); }),
                iconButton('Экспорт JSON', 'download', () => this.exportWorld()),iconButton('Данные и копии','settings',()=>this.setState({tab:'data'})),
                iconButton('Печать лорбука', 'printer', () => this.printBook()),
                iconButton('Настройки мира', 'settings', () => this.modal('settings', { name: w.name, description: w.description }))),
            react_1.default.createElement("small", null, "Fable workspace · 2.0 Beta"))); }
    printBook() { this.setState({ modal: 'print' }, () => setTimeout(() => window.print(), 100)); }
    header() { var _a; const s = this.state, w = this.world(); return react_1.default.createElement(react_1.default.Fragment, null,
        react_1.default.createElement("header", { className: "topbar" },
            react_1.default.createElement("div", { className: "breadcrumb" },
                (!s.sidebar || s.zen) && iconButton('Навигация', 'panel-left-open', () => this.setState({ sidebar: true, zen: false, ...(window.innerWidth <= 700 ? { inspector: false } : {}) })),
                react_1.default.createElement(icons_1.Icon, { name: "layers", size: 15 }),
                react_1.default.createElement("span", { className: "crumb-world" }, w.name),
                react_1.default.createElement(icons_1.Icon, { name: "chevron-right", size: 14 }),
                react_1.default.createElement("strong", null, (_a = tabs.find(t => t[0] === s.tab)) === null || _a === void 0 ? void 0 : _a[2])),
            react_1.default.createElement("div", { className: "header-actions" },
                react_1.default.createElement("span", { className: "save-indicator", title: (0, store_1.storageError)() },
                    react_1.default.createElement(icons_1.Icon, { name: (0, store_1.storageError)() ? 'alert-circle' : 'check-circle-2', size: 15 }),
                    (0, store_1.storageError)() ? 'Не сохранено' : 'Сохранено'),
                react_1.default.createElement("button", { className: 'btn safe-btn ' + (s.safe ? 'active' : ''), onClick: () => { const safe = !s.safe; this.setState({ safe, modal: '', palette: false, addMenu: false, mapAdd: false,atlasId:'',timeEpoch:'all',relFocus:'' }); if (safe && this.selected() && (0, model_1.isHidden)(this.selected()))
                        (0, store_1.change)(d => ({ ...d, selected: '' })); } },
                    react_1.default.createElement(icons_1.Icon, { name: s.safe ? 'eye-off' : 'eye', size: 17 }),
                    react_1.default.createElement("span", null, "\u0420\u0435\u0436\u0438\u043C \u0438\u0433\u0440\u043E\u043A\u0430"),
                    react_1.default.createElement("span", { className: 'switch ' + (s.safe ? 'on' : '') })),
                iconButton(s.zen ? 'Выйти из Zen' : 'Zen Mode', 'maximize', () => this.setState({ zen: !s.zen }), s.zen ? 'active' : ''),
                iconButton('Инспектор', 'panel-right', () => this.setState({ inspector: !s.inspector, zen: false, ...(window.innerWidth <= 700 ? { sidebar: false } : {}) })))),
        react_1.default.createElement("div", { className: "tabs" },
            tabs.filter(t=>!s.safe||t[0]!=='sessions').map(([id, ic, label]) => react_1.default.createElement("button", { key: id, className: s.tab === id ? 'selected' : '', onClick: () => this.setState({ tab: id }) },
                react_1.default.createElement(icons_1.Icon, { name: ic, size: 16 }),
                react_1.default.createElement("span", null, label))),
            react_1.default.createElement("div", { className: "tab-spacer" }),
            !s.safe && react_1.default.createElement("button", { className: "session-btn", onClick: () => { this.setState({ session: !s.session, running: !s.session, tool: true, inspector: true, zen: false }); this.notify(s.session ? 'Сессия завершена' : 'Сессия запущена'); } },
                react_1.default.createElement(icons_1.Icon, { name: s.session ? 'square' : 'play', size: 15 }),
                react_1.default.createElement("span", null, s.session ? 'Завершить сессию' : 'Запустить сессию')))); }
    doc() { var _a; const e = this.selected(), w = this.world(), s = this.state; if (!e)
        return react_1.default.createElement("div", { className: "empty-state" },
            react_1.default.createElement("div", { className: "empty-icon" },
                react_1.default.createElement(icons_1.Icon, { name: "book-open", size: 34 })),
            react_1.default.createElement("h2", null, "\u0412\u0430\u0448\u0430 \u0438\u0441\u0442\u043E\u0440\u0438\u044F \u043D\u0430\u0447\u0438\u043D\u0430\u0435\u0442\u0441\u044F \u0437\u0434\u0435\u0441\u044C"),
            react_1.default.createElement("p", null, "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0443 \u0432 \u043D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u0438 \u0438\u043B\u0438 \u0441\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u043F\u0435\u0440\u0432\u0443\u044E \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u044C \u043C\u0438\u0440\u0430."),
            !s.safe && button('Создать карточку', 'plus', () => this.create(), 'primary')); return react_1.default.createElement("div", { className: "doc-scroll" },
        react_1.default.createElement("article", { className: "document" },
            react_1.default.createElement("div", { className: "doc-top" },
                react_1.default.createElement("div", { className: "entity-icon" },
                    react_1.default.createElement(icons_1.Icon, { name: model_1.icons[e.kind], size: 29 })),
                react_1.default.createElement("div", { className: "doc-top-actions" }, !s.safe && react_1.default.createElement(react_1.default.Fragment, null,
                    iconButton('Сохранить как шаблон','copy',()=>this.modal('template',{id:e.id,name:e.kind+' — шаблон'})),iconButton('Экспорт Markdown', 'download', () => download(e.name + '.md', (0, model_1.markdown)(e), 'text/markdown')),
                    iconButton('Удалить карточку', 'trash-2', () => this.deleteEntity(e))))),
            react_1.default.createElement("div", { className: "doc-meta" },
                react_1.default.createElement("span", { className: "pill purple" }, e.kind),
                react_1.default.createElement("span", { className: "pill neutral" },
                    react_1.default.createElement("span", { className: "status-dot" }),
                    e.status),
                e.priority && react_1.default.createElement("span", { className: 'pill ' + (e.priority === 'Основной' ? 'orange' : 'purple') }, e.priority),
                (0, model_1.isHidden)(e) && react_1.default.createElement("span", { className: "pill orange" },
                    react_1.default.createElement(icons_1.Icon, { name: "lock", size: 12 }),
                    " \u0421\u0435\u043A\u0440\u0435\u0442")),
            react_1.default.createElement("input", { className: "doc-title", value: e.name, "aria-label": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0438", readOnly: s.safe, onChange: ev => this.edit(e.id, { name: ev.target.value }) }),
            react_1.default.createElement("textarea", { className: "doc-summary", rows: 2, value: e.summary, readOnly: s.safe, placeholder: "\u041A\u0440\u0430\u0442\u043A\u043E\u0435 \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u0435\u2026", onChange: ev => this.edit(e.id, { summary: ev.target.value }) }),
            react_1.default.createElement("div", { className: "doc-info" },
                react_1.default.createElement(icons_1.Icon, { name: "folder", size: 15 }),
                ((_a = w.folders.find(f => f.id === e.folder)) === null || _a === void 0 ? void 0 : _a.name) || 'Без папки',
                react_1.default.createElement("span", null, "\u00B7"),
                react_1.default.createElement(icons_1.Icon, { name: "link", size: 14 }),
                this.backlinks(e).length,
                " \u0443\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0439"),
            react_1.default.createElement('div',{style:{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}},button('К энциклопедии','book-open',()=>this.setState({tab:'wiki'}),'outline'),button('Показать на холсте','workflow',()=>this.showOnCanvas(e),'outline'),!s.safe&&['Квест','Сессия'].includes(e.kind)&&button('В кампанию','book-open',()=>this.setState({tab:'campaign',campaignPane:e.kind==='Квест'?'quests':'sessions',campaignQuest:e.kind==='Квест'?e.id:this.state.campaignQuest,campaignSession:e.kind==='Сессия'?e.id:this.state.campaignSession}),'outline'),!s.safe&&button('Иллюстрация','image-plus',()=>this.addImageBlock(e),'outline')),react_1.default.createElement("div", { className: "doc-line" }),
            e.tarrusKey&&w.id==='tarrus-canon-v1'&&!s.safe&&react_1.default.createElement('p',{className:'notice',style:{marginBottom:12}},'Исходные публичные поля этой статьи связаны с Таррусом. Правки видны в локальном предпросмотре. Новые блоки и секреты остаются в Fable.'),e.image && react_1.default.createElement("img", { className: "cover-image", src: e.image }),
            react_1.default.createElement("div", { className: "blocks" }, e.blocks.filter(b => !s.safe || b.type !== 'secret').map(b => react_1.default.createElement(TextBlock, { key: b.id, b: b, e: e, app: this }))),
            !s.safe && react_1.default.createElement("div", { className: "add-block" },
                react_1.default.createElement("button", { className: "btn subtle", onClick: () => this.setState({ addMenu: !s.addMenu }) },
                    react_1.default.createElement(icons_1.Icon, { name: "plus" }),
                    "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0431\u043B\u043E\u043A ",
                    react_1.default.createElement("kbd", null, "/")),
                s.addMenu && react_1.default.createElement("div", { className: "suggestions" }, blocks.map(v => react_1.default.createElement("button", { key: v[0], onClick: () => { this.edit(e.id, { blocks: [...e.blocks, (0, model_1.block)(v[0], defaultText(v[0]))] }); this.setState({ addMenu: false }); } },
                    react_1.default.createElement(icons_1.Icon, { name: v[1] }),
                    v[2])))),
            e.kind === 'Квест' && react_1.default.createElement("section", { className: "doc-section" },
                react_1.default.createElement("div", { className: "section-heading" },
                    react_1.default.createElement("h3", null, "\u042D\u0442\u0430\u043F\u044B \u043A\u0432\u0435\u0441\u0442\u0430"),
                    react_1.default.createElement("span", null,
                        e.tasks.filter(t => t.done).length,
                        "/",
                        e.tasks.length)),
                react_1.default.createElement("div", { className: "progress" },
                    react_1.default.createElement("i", { style: { width: (e.tasks.length ? e.tasks.filter(t => t.done).length / e.tasks.length * 100 : 0) + '%' } })),
                e.tasks.map(t => react_1.default.createElement("div", { className: "task-row", key: t.id },
                    react_1.default.createElement("input", { type: "checkbox", disabled: s.safe, checked: t.done, onChange: () => this.edit(e.id, { tasks: e.tasks.map(x => x.id === t.id ? { ...x, done: !x.done } : x) }) }),
                    react_1.default.createElement("input", { className: t.done ? 'done' : '', value: t.text, readOnly: s.safe, onChange: ev => this.edit(e.id, { tasks: e.tasks.map(x => x.id === t.id ? { ...x, text: ev.target.value } : x) }) }),
                    !s.safe && iconButton('Удалить этап', 'x', () => this.edit(e.id, { tasks: e.tasks.filter(x => x.id !== t.id) })))),
                !s.safe && button('Добавить этап', 'plus', () => this.edit(e.id, { tasks: [...e.tasks, { id: (0, model_1.uid)(), text: 'Новый этап', done: false }] }), 'subtle')),
            react_1.default.createElement("section", { className: "doc-section" },
                react_1.default.createElement("div", { className: "section-heading" },
                    react_1.default.createElement("h3", null,
                        react_1.default.createElement(icons_1.Icon, { name: "link" }),
                        " \u0421\u0432\u044F\u0437\u0430\u043D\u043D\u044B\u0435 \u044D\u043B\u0435\u043C\u0435\u043D\u0442\u044B"),
                    react_1.default.createElement("span", null, this.backlinks(e).length)),
                this.backlinks(e).length ? this.backlinks(e).map(({ v, b }) => react_1.default.createElement("button", { className: "backlink", key: v.id + b.id, onClick: () => this.open(v.id) },
                    react_1.default.createElement("div", { className: "mini-icon" },
                        react_1.default.createElement(icons_1.Icon, { name: model_1.icons[v.kind] })),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("strong", null, v.name),
                        react_1.default.createElement("small", null, (s.safe ? b.text.replace(/\[\[([^\]]+)\]\]/g, (all, v) => { const target = resolveLink(w, v.split('|').pop()); return target && (0, model_1.isHidden)(target) ? '[скрыто]' : all; }) : b.text).replace(/\[\[([^\]]+)\]\]/g, (_, v) => v.split('|')[0]).slice(0, 125))),
                    react_1.default.createElement(icons_1.Icon, { name: "arrow-up-right", size: 15 }))) : react_1.default.createElement("p", { className: "muted" }, "\u0423\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F \u044D\u0442\u043E\u0439 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u0437\u0434\u0435\u0441\u044C \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438."))),
        react_1.default.createElement("div", { className: "doc-footer" },
            react_1.default.createElement("span", null, "Fable"),
            " \u00B7 \u0412\u0430\u0448 \u043C\u0438\u0440, \u0432\u0430\u0448\u0438 \u043F\u0440\u0430\u0432\u0438\u043B\u0430.")); }
    inspector() { const e = this.selected(), s = this.state, w = this.world(); return react_1.default.createElement("aside", { className: "inspector" },
        react_1.default.createElement("div", { className: "inspector-head" },
            react_1.default.createElement("strong", null,
                react_1.default.createElement(icons_1.Icon, { name: "sliders-horizontal" }),
                " \u0418\u043D\u0441\u043F\u0435\u043A\u0442\u043E\u0440"),
            iconButton('Скрыть инспектор', 'panel-right-close', () => this.setState({ inspector: false }))),
        react_1.default.createElement("div", { className: "inspector-scroll" },
            e ? react_1.default.createElement(react_1.default.Fragment, null,
                react_1.default.createElement("div", { className: "inspector-entity" },
                    react_1.default.createElement("div", { className: 'avatar ' + (e.priority === 'Основной' ? 'orange' : '') }, e.image ? react_1.default.createElement("img", { src: e.image }) : react_1.default.createElement(icons_1.Icon, { name: model_1.icons[e.kind], size: 23 })),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("strong", null, e.name),
                        react_1.default.createElement("small", null, e.kind))),
                react_1.default.createElement("div", { className: "inspector-section" },
                    react_1.default.createElement("h4", null, "\u0421\u0432\u043E\u0439\u0441\u0442\u0432\u0430"),
                    react_1.default.createElement("label", { className: "property" },
                        react_1.default.createElement("span", null, "\u0421\u0442\u0430\u0442\u0443\u0441"),
                        react_1.default.createElement("select", { disabled: s.safe, value: e.status, onChange: ev => this.edit(e.id, { status: ev.target.value }) }, model_1.statuses[e.kind].map(v => react_1.default.createElement("option", { key: v }, v)))),
                    e.kind === 'Квест' && react_1.default.createElement("label", { className: "property" },
                        react_1.default.createElement("span", null, "\u041F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442"),
                        react_1.default.createElement("select", { disabled: s.safe, value: e.priority, onChange: ev => this.edit(e.id, { priority: ev.target.value }) }, ['Основной', 'Побочный', 'Секретный'].map(v => react_1.default.createElement("option", { key: v }, v)))),
                    react_1.default.createElement("label", { className: "property" },
                        react_1.default.createElement("span", null, "\u041F\u0430\u043F\u043A\u0430"),
                        react_1.default.createElement("select", { disabled: s.safe, value: e.folder, onChange: ev => this.edit(e.id, { folder: ev.target.value }) },
                            react_1.default.createElement("option", { value: "" }, "\u0411\u0435\u0437 \u043F\u0430\u043F\u043A\u0438"),
                            w.folders.map(f => react_1.default.createElement("option", { key: f.id, value: f.id }, f.name)))),
                    react_1.default.createElement("label", { className: "property" },
                        react_1.default.createElement("span", null, "\u0422\u0435\u0433\u0438"),
                        react_1.default.createElement("input", { value: e.tags, readOnly: s.safe, placeholder: "\u0447\u0435\u0440\u0435\u0437 \u0437\u0430\u043F\u044F\u0442\u0443\u044E", onChange: ev => this.edit(e.id, { tags: ev.target.value }) })),
                    react_1.default.createElement("div", { className: "tags" }, e.tags.split(',').map(t => t.trim()).filter(Boolean).map((t, i) => react_1.default.createElement("button", { key: i, className: "pill purple", onClick: () => this.setState({ tagFilter: t }) }, t))),
                    react_1.default.createElement("label", { className: "property" },
                        react_1.default.createElement("span", null, "\u0414\u0430\u0442\u0430"),
                        react_1.default.createElement("button",{type:"button",className:"btn outline",disabled:s.safe,onClick:()=>this.editDate(e)},this.dateLabel(e))),
                    react_1.default.createElement("label", { className: "property" },
                        react_1.default.createElement("span", null, "\u0410\u0440\u043A\u0430"),
                        react_1.default.createElement("input", { readOnly: s.safe, value: e.arc, placeholder: "\u0413\u043B\u0430\u0432\u0430\u2026", onChange: ev => this.edit(e.id, { arc: ev.target.value }) })),
                    !s.safe && react_1.default.createElement("label", { className: "property" },
                        react_1.default.createElement("span", null,
                            react_1.default.createElement(icons_1.Icon, { name: "lock", size: 14 }),
                            " \u0421\u0435\u043A\u0440\u0435\u0442\u043D\u0430\u044F \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0430"),
                        react_1.default.createElement("input", { type: "checkbox", checked: e.secret, onChange: ev => this.edit(e.id, { secret: ev.target.checked }) }))),
                react_1.default.createElement("div", { className: "inspector-section" },
                    react_1.default.createElement("h4", null,
                        "\u0410\u0442\u0440\u0438\u0431\u0443\u0442\u044B ",
                        !s.safe && iconButton('Кастомное поле', 'plus', () => this.modal('field', { name: '', value: '', fieldType:'text',options:'',id: e.id }))),
                    Object.entries(e.fields).filter(([k]) => !s.safe || !['Команды', 'Лут', 'Последствия'].includes(k)).map(([k, v]) => k === 'Репутация' ? react_1.default.createElement("label", { key: k, className: "reputation" },
                        react_1.default.createElement("span", null,
                            k,
                            ": ",
                            react_1.default.createElement("b", null, v)),
                        react_1.default.createElement("input", { type: "range", min: "-100", max: "100", disabled: s.safe, value: v, onChange: ev => this.editField(e, k, ev.target.value) }),
                        react_1.default.createElement("small", null,
                            "\u0412\u0440\u0430\u0436\u0434\u0435\u0431\u043D\u0430 ",
                            react_1.default.createElement("span", null, "\u0421\u043E\u044E\u0437\u043D\u0438\u043A"))) : react_1.default.createElement("label", { key: k, className: "property field" },
                        react_1.default.createElement("span", null, k),
                        this.fieldControl(e,k,v),!s.safe&&react_1.default.createElement('button',{type:'button',className:'icon-btn',title:'Настроить тип свойства',onClick:()=>{const m=(e.fieldMeta||{})[k]||{type:'text'};this.modal('field',{id:e.id,name:k,original:k,value:v,fieldType:m.type,options:(m.options||[]).join(', ')})}},'⋯'),
                        !s.safe && react_1.default.createElement("button", { title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043F\u043E\u043B\u0435", className: "field-delete", onClick: () => { const fields = { ...e.fields }; delete fields[k]; const fieldMeta={...(e.fieldMeta||{})};delete fieldMeta[k];this.edit(e.id, { fields,fieldMeta }); } }, "\u00D7"))),
                    ['X', 'Y', 'Z'].every(k => e.fields[k] !== undefined && e.fields[k] !== '') && react_1.default.createElement("div", { className: "coord" },
                        react_1.default.createElement("span", null,
                            react_1.default.createElement(icons_1.Icon, { name: "map-pin", size: 14 }),
                            " \u041A\u041E\u041E\u0420\u0414\u0418\u041D\u0410\u0422\u042B"),
                        react_1.default.createElement("code", null,
                            "X: ",
                            e.fields.X,
                            ", Y: ",
                            e.fields.Y,
                            ", Z: ",
                            e.fields.Z),
                        button('Копировать', 'copy', () => this.copy(`X: ${e.fields.X}, Y: ${e.fields.Y}, Z: ${e.fields.Z}`), 'subtle'),
                        button('Команда /tp', 'terminal', () => this.copy(`/tp @p ${e.fields.X} ${e.fields.Y} ${e.fields.Z}`), 'subtle'))),
                react_1.default.createElement("div", { className: "inspector-section" },
                    react_1.default.createElement("h4", null,
                        "\u0421\u0432\u044F\u0437\u0438 ",
                        !s.safe && iconButton('Добавить связь', 'plus', () => this.modal('edge', { source: e.id, target: '', label: '', type: 'normal' }))),
                    w.edges.filter(x => (x.source === e.id || x.target === e.id) && (!s.safe || x.type !== 'secret')).map(x => { const other = this.entities().find(v => v.id === (x.source === e.id ? x.target : x.source)); return other ? react_1.default.createElement("div", { className: "relation", key: x.id },
                        react_1.default.createElement("button", { onClick: () => this.open(other.id) },
                            react_1.default.createElement(icons_1.Icon, { name: model_1.icons[other.kind], size: 15 }),
                            react_1.default.createElement("span", null,
                                other.name,
                                react_1.default.createElement("small", null, x.label || 'Связь'))),
                        !s.safe && iconButton('Изменить связь', 'pencil', () => this.edgeModal(x.id))) : null; }),
                    react_1.default.createElement("small", { className: "muted" }, "\u0421\u0432\u044F\u0437\u0438 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u044E\u0442\u0441\u044F \u043D\u0430 \u0441\u044E\u0436\u0435\u0442\u043D\u043E\u0439 \u0441\u0445\u0435\u043C\u0435.")),
                react_1.default.createElement("div", { className: "inspector-section" },
                    react_1.default.createElement("h4", null, "\u0420\u0435\u0444\u0435\u0440\u0435\u043D\u0441\u044B"),
                    react_1.default.createElement("div", { className: "ref-grid" }, [e.image, ...e.refs].filter(Boolean).map((src, i) => react_1.default.createElement("div", { className: "ref-image", key: i },
                        react_1.default.createElement("img", { src: src, onClick: () => this.modal('image', { src }) }),
                        !s.safe && react_1.default.createElement("button", { title: "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435", onClick: () => src === e.image ? this.edit(e.id, { image: '' }) : this.edit(e.id, { refs: e.refs.filter(x => x !== src) }) }, "\u00D7")))),
                    !s.safe && react_1.default.createElement("label", { className: "upload-small" },
                        react_1.default.createElement(icons_1.Icon, { name: "image-plus" }),
                        " \u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435",
                        react_1.default.createElement("input", { type: "file", accept: "image/*", onChange: async (ev) => { var _a; const f = (_a = ev.target.files) === null || _a === void 0 ? void 0 : _a[0]; if (f)
                                try {
                                    const src = await imageFile(f);
                                    this.edit(e.id, e.image ? { refs: [...e.refs, src] } : { image: src });
                                }
                                catch (err) {
                                    this.notify(err.message);
                                } } })))) : react_1.default.createElement("div", { className: "inspector-empty" },
                react_1.default.createElement(icons_1.Icon, { name: "mouse-pointer-2", size: 25 }),
                react_1.default.createElement("p", null, "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u044C, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0435\u0451 \u0441\u0432\u043E\u0439\u0441\u0442\u0432\u0430.")),
            !s.safe && this.toolbox())); }
    toolbox() { const w = this.world(), s = this.state; return react_1.default.createElement("div", { className: "toolbox" },
        react_1.default.createElement("button", { className: "toolbox-head", onClick: () => this.setState({ tool: !s.tool }) },
            react_1.default.createElement(icons_1.Icon, { name: "wand-sparkles" }),
            react_1.default.createElement("strong", null, "\u0422\u0443\u043B\u0431\u043E\u043A\u0441 \u043C\u0430\u0441\u0442\u0435\u0440\u0430"),
            react_1.default.createElement(icons_1.Icon, { name: s.tool ? 'chevron-up' : 'chevron-down', size: 15 })),
        s.tool && react_1.default.createElement("div", { className: "tool-body" },
            react_1.default.createElement("div", { className: "tool-label" }, "\u041A\u0443\u0431\u0438\u043A\u0438"),
            react_1.default.createElement("div", { className: "dice-grid" }, [4, 6, 8, 10, 12, 20, 100].map(n => react_1.default.createElement("button", { key: n, title: 'Бросить d' + n, onClick: () => { const roll = 1 + Math.floor(Math.random() * n); this.patchWorld({ rolls: [`d${n} → ${roll}`, ...w.rolls].slice(0, 40) }); this.notify(`d${n}: ${roll}`); } },
                "d",
                n))),
            w.rolls.length > 0 && react_1.default.createElement("div", { className: "roll-history" },
                react_1.default.createElement("strong", null, w.rolls[0]),
                iconButton('Очистить историю', 'trash-2', () => this.patchWorld({ rolls: [] })),
                react_1.default.createElement("details", null,
                    react_1.default.createElement("summary", null,
                        "\u0418\u0441\u0442\u043E\u0440\u0438\u044F (",
                        w.rolls.length,
                        ")"),
                    w.rolls.map((x, i) => react_1.default.createElement("div", { key: i }, x)))),
            react_1.default.createElement("div", { className: "tool-label" }, "\u0413\u0435\u043D\u0435\u0440\u0430\u0442\u043E\u0440 \u0438\u043C\u0451\u043D"),
            react_1.default.createElement("div", { className: "name-generator" },
                react_1.default.createElement("span", null, s.generated || 'Случайное имя'),
                iconButton('Сгенерировать имя', 'refresh-cw', () => { const a = ['Эл', 'Ка', 'Та', 'Ми', 'Ор', 'Вей', 'Ар', 'Нор', 'Пепел', 'Лун', 'Гран', 'Сер']; const b = ['ира', 'эль', 'рен', 'вин', 'морн', 'ис', 'дан', 'оль', 'град', 'холм', 'лес', 'форт']; const pick = (l) => l[Math.floor(Math.random() * l.length)]; this.setState({ generated: pick(a) + pick(b) + (Math.random() > .5 ? ' ' + pick(a) + pick(b) : '') }); }),
                s.generated && iconButton('Копировать имя', 'copy', () => this.copy(s.generated))),
            react_1.default.createElement("div", { className: "tool-label" }, "\u0418\u0433\u0440\u043E\u0432\u043E\u0435 \u0432\u0440\u0435\u043C\u044F"),
            react_1.default.createElement("div", { className: "counters" }, [['День', 'day'], ['Ход', 'turn']].map(([l, k]) => react_1.default.createElement("div", { key: k },
                react_1.default.createElement("small", null, l),
                react_1.default.createElement("div", null,
                    react_1.default.createElement("button", { onClick: () => this.patchWorld({ [k]: Math.max(1, w[k] - 1) }) }, "\u2212"),
                    react_1.default.createElement("b", null, w[k]),
                    react_1.default.createElement("button", { onClick: () => this.patchWorld({ [k]: w[k] + 1 }) }, "+"))))),
            react_1.default.createElement("div", { className: "timer" },
                react_1.default.createElement("code", null, timeString(s.timer)),
                iconButton(s.running ? 'Пауза' : 'Старт', 'play', () => this.setState({ running: !s.running })),
                iconButton('Сброс таймера', 'rotate-ccw', () => this.setState({ timer: 0, running: false }))))); }
    edgeModal(id) { const e = this.world().edges.find(x => x.id === id); if (e && !this.state.safe)
        this.modal('edge', { ...e }); }
    connect(source, target) { if (this.state.safe || source === target)
        return; this.modal('edge', { source, target, label: '', type: 'normal' }); }
    graph() { const s = this.state; const board=this.currentBoard();const boards=this.world().boards||[];const all = this.entities().filter(e=>(e.boardId||'')===board&&(s.graphFolder==='all'||e.folder===s.graphFolder));const hist=this.history(); const arcs = Array.from(new Set(all.map(e => e.arc).filter(Boolean))).sort(); const visibleEdges = this.world().edges.filter(e => !s.safe || e.type !== 'secret'); let focusIds = new Set(); if (s.graphFocus && all.some(e => e.id === s.graphFocus)) {
        focusIds.add(s.graphFocus);
        const allowed = new Set(all.map(e => e.id));
        for (let i = 0; i < s.graphDepth; i++) {
            const next = new Set(focusIds);
            for (const e of visibleEdges) {
                if (allowed.has(e.source) && allowed.has(e.target)) {
                    if (focusIds.has(e.source))
                        next.add(e.target);
                    if (focusIds.has(e.target))
                        next.add(e.source);
                }
            }
            focusIds = next;
        }
    } const entities = all.filter(e => focusIds.size ? focusIds.has(e.id) : (s.graphFilter === 'all' || e.kind === s.graphFilter) && (!s.graphArc || e.arc === s.graphArc)); const ids = new Set(entities.map(e => e.id)); const edges = visibleEdges.filter(e => ids.has(e.source) && ids.has(e.target)); if (s.graphMentions)
        entities.forEach(e => e.blocks.filter(b => !s.safe || b.type !== 'secret').forEach(b => Array.from(b.text.matchAll(/\[\[([^\]]+)\]\]/g)).forEach(m => { const target = resolveLink(this.world(), m[1].split('|').pop()); if (target && target.id !== e.id && ids.has(target.id) && !edges.some(x => x.source === e.id && x.target === target.id))
            edges.push({ id: 'mention-' + e.id + '-' + target.id, source: e.id, target: target.id, label: 'Упоминание', type: b.type === 'secret' ? 'secret' : 'normal' }); }))); return react_1.default.createElement("div", { className: "view graph-view" },
        react_1.default.createElement("div", { className: "view-heading" },
            react_1.default.createElement("div", null,
                react_1.default.createElement("div", { className: "eyebrow" }, "\u041D\u0410\u0420\u0420\u0410\u0422\u0418\u0412\u041D\u0410\u042F \u0410\u0420\u0425\u0418\u0422\u0415\u041A\u0422\u0423\u0420\u0410"),
                react_1.default.createElement("h1", null, "\u0421\u0445\u0435\u043C\u0430 \u0441\u044E\u0436\u0435\u0442\u0430"),
                react_1.default.createElement("p", null, "\u0412\u0438\u0437\u0443\u0430\u043B\u0438\u0437\u0438\u0440\u0443\u0439\u0442\u0435 \u0432\u0435\u0442\u0432\u043B\u0435\u043D\u0438\u044F, \u043F\u0440\u0438\u0447\u0438\u043D\u043D\u043E-\u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0435 \u0441\u0432\u044F\u0437\u0438 \u0438 \u0432\u044B\u0431\u043E\u0440\u044B.")),
            !s.safe && button('Связать', 'link', () => { var _a; return this.modal('edge', { source: ((_a = entities[0]) === null || _a === void 0 ? void 0 : _a.id) || '', target: '', label: '', type: 'normal' }); }, 'primary')),
        react_1.default.createElement("div", { className: "view-toolbar" },
            react_1.default.createElement('select',{'aria-label':'Доска',value:board,onChange:ev=>this.openBoard(ev.target.value)},react_1.default.createElement('option',{value:''},'Главная доска'),!s.safe&&boards.map(b=>react_1.default.createElement('option',{key:b.id,value:b.id},b.name))),board&&button('↑ Назад','chevron-up',()=>this.openBoard((boards.find(b=>b.id===board)||{}).parent),'outline'),!s.safe&&button('Доска','plus',()=>this.canvasNest([]),'outline'),react_1.default.createElement('select',{'aria-label':'Раздел холста',value:s.graphFolder,onChange:ev=>this.setState({graphFolder:ev.target.value,graphFocus:'',graphArc:'',graphFilter:'all'})},react_1.default.createElement('option',{value:'all'},'Все разделы'),this.world().folders.filter(f=>(!s.safe||!f.secret)&&this.entities().some(e=>(e.boardId||'')===board&&e.folder===f.id)).map(f=>react_1.default.createElement('option',{key:f.id,value:f.id},f.name))),react_1.default.createElement('select',{'aria-label':'Перейти к карточке',value:'',onChange:ev=>{const id=ev.target.value;if(id){this.select(id);this.setState({graphFocus:id});}}},react_1.default.createElement('option',{value:''},'Найти карточку…'),all.slice().sort((a,b)=>a.name.localeCompare(b.name,'ru')).map(e=>react_1.default.createElement('option',{key:e.id,value:e.id},e.name))),
            react_1.default.createElement("select", { "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440 \u0433\u0440\u0430\u0444\u0430", value: s.graphFilter, onChange: ev => this.setState({ graphFilter: ev.target.value, graphFocus: '' }) },
                react_1.default.createElement("option", { value: "all" }, "\u0412\u0441\u0435 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0438"),
                model_1.kinds.map(k => react_1.default.createElement("option", { key: k }, k))),
            react_1.default.createElement("select", { "aria-label": "\u0421\u044E\u0436\u0435\u0442\u043D\u0430\u044F \u0430\u0440\u043A\u0430", value: s.graphArc, onChange: ev => this.setState({ graphArc: ev.target.value, graphFocus: '' }) },
                react_1.default.createElement("option", { value: "" }, "\u0412\u0441\u0435 \u0430\u0440\u043A\u0438"),
                arcs.map(a => react_1.default.createElement("option", { key: a }, a))),
            react_1.default.createElement("button", { className: 'btn outline ' + (s.graphFocus ? 'mention-active' : ''), disabled: !s.graphFocus && !ids.has(s.data.selected), onClick: () => this.setState({ graphFocus: s.graphFocus ? '' : s.data.selected }) },
                react_1.default.createElement(icons_1.Icon, { name: "workflow", size: 14 }),
                s.graphFocus ? 'Весь граф' : 'Фокус'),
            s.graphFocus && react_1.default.createElement("select", { "aria-label": "\u0413\u043B\u0443\u0431\u0438\u043D\u0430 \u0444\u043E\u043A\u0443\u0441\u0430", value: s.graphDepth, onChange: ev => this.setState({ graphDepth: Number(ev.target.value) }) },
                react_1.default.createElement("option", { value: 1 }, "1 \u0443\u0440\u043E\u0432\u0435\u043D\u044C"),
                react_1.default.createElement("option", { value: 2 }, "2 \u0443\u0440\u043E\u0432\u043D\u044F"),
                react_1.default.createElement("option", { value: 3 }, "3 \u0443\u0440\u043E\u0432\u043D\u044F")),
            !s.safe && button('Авто-раскладка', 'layout-grid', () => { const depth = {}; entities.forEach(e => depth[e.id] = 0); for (let i = 0; i < entities.length; i++)
                edges.forEach(e => { if (depth[e.target] < Math.min(depth[e.source] + 1, entities.length - 1))
                    depth[e.target] = Math.min(depth[e.source] + 1, entities.length - 1); }); const counts = {}; const positions = {}; entities.forEach(e => { const col = depth[e.id]; const row = counts[col] || 0; counts[col] = row + 1; positions[e.id] = { x: 40 + col * 275, y: 50 + row * 145 }; }); this.updateWorld(w => ({ ...w, entities: w.entities.map(e => positions[e.id] ? { ...e, ...positions[e.id] } : e) })); this.notify('Узлы выровнены'); }, 'outline'),
            !s.safe && button('Узел', 'plus', () => this.create(s.graphFilter === 'all' ? 'Событие' : s.graphFilter), 'outline'),
            react_1.default.createElement("button", { className: 'btn outline ' + (s.graphMentions ? 'mention-active' : ''), onClick: () => this.setState({ graphMentions: !s.graphMentions }) },
                react_1.default.createElement(icons_1.Icon, { name: "link", size: 14 }),
                " \u0423\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u044F"),
            react_1.default.createElement("div", { className: "toolbar-spacer" }),
            react_1.default.createElement("span", { className: "legend" },
                react_1.default.createElement("i", null),
                " \u0421\u0432\u044F\u0437\u044C"),
            react_1.default.createElement("span", { className: "legend orange" },
                react_1.default.createElement("i", null),
                " \u0412\u044B\u0431\u043E\u0440"),
            react_1.default.createElement("span", { className: "legend", style: { color: "#318c73" } }, "\u25CF \u041F\u0440\u0438\u0447\u0438\u043D\u0430 / \u0441\u043B\u0435\u0434\u0441\u0442\u0432\u0438\u0435"),
            react_1.default.createElement("span", { className: "legend", style: { color: "#c44d6a" } }, "\u25CF \u041A\u043E\u043D\u0444\u043B\u0438\u043A\u0442"),
            !s.safe && react_1.default.createElement("span", { className: "legend dashed" },
                react_1.default.createElement("i", null),
                " \u0421\u043A\u0440\u044B\u0442\u0430\u044F")),
        react_1.default.createElement("div", { className: "graph-canvas" },
            react_1.default.createElement(graph_1.GraphSurface, { key: this.world().id + ':' + board + ':' + s.graphFolder + ':' + s.graphFilter + ':' + s.graphArc + ':' + s.graphFocus + ':' + s.graphDepth, entities: entities, edges: edges, selected: s.data.selected, onSelect: (id) => this.select(id), onOpen: (id) => this.open(id), onMove: (id, x, y) => !s.safe && this.edit(id, { x, y }), onConnect: (a, b) => this.connect(a, b), onEdge: (id) => this.edgeModal(id),onMoves:(ids,dx,dy)=>this.canvasMove(ids,dx,dy),onBoard:id=>this.openBoard(id),onGroup:(ids,remove)=>this.canvasGroup(ids,remove),onColor:ids=>this.canvasColor(ids),onNest:ids=>this.canvasNest(ids),onFree:k=>this.canvasFree(k),onUndo:()=>this.canvasUndo(),onRedo:()=>this.canvasUndo(true),canUndo:hist.past.length>0,canRedo:hist.future.length>0,safe: s.safe })),
        react_1.default.createElement("div", { className: "view-footer" },
            entities.length,
            " \u0443\u0437\u043B\u043E\u0432 \u00B7 ",
            edges.length,
            " \u0441\u0432\u044F\u0437\u0435\u0439 ",
            react_1.default.createElement("span", null, "\u0414\u0432\u043E\u0439\u043D\u043E\u0439 \u043A\u043B\u0438\u043A \u2014 \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0443"))); }


    dataSize(){try{return new Blob([JSON.stringify(this.state.data)]).size;}catch{return 0;}}
    backupData(){return {format:'fable-workspace-backup-v2',exportedAt:new Date().toISOString(),workspace:this.state.data};}
    backupAll(){if(this.state.safe)return;download('Fable-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(this.backupData(),null,2),'application/json');this.notify('Резервная копия всех миров сохранена в файл');}
    recoveryDownload(){if(this.state.safe)return;try{const raw=localStorage.getItem('fable-workspace-v1');if(raw)download('Fable-recovery.json',raw,'application/json');else this.notify('Исходное хранилище отсутствует');}catch(e){this.notify('Хранилище недоступно');}}
    normalizeBackup(w){if(!w||typeof w.name!=='string'||!Array.isArray(w.entities)||!Array.isArray(w.edges))throw Error('Неверный формат мира');const ids=new Set();const entities=w.entities.map(e=>{if(!e||typeof e.id!=='string'||ids.has(e.id)||!model_1.kinds.includes(e.kind)||typeof e.name!=='string'||!Array.isArray(e.blocks)||!e.blocks.every(b=>b&&typeof b.id==='string'&&typeof b.text==='string'))throw Error('Повреждённая карточка');ids.add(e.id);return {...(0,model_1.entity)(e.kind,e.name,e.folder,e.id),...e};});return {...(0,model_1.emptyWorld)(w.name),...w,id:(0,model_1.uid)(),entities,edges:w.edges.filter(e=>e&&ids.has(e.source)&&ids.has(e.target)),folders:Array.isArray(w.folders)?w.folders:[]};}
    restoreBackup(raw){if(this.state.safe)return false;const ws=raw.workspace||raw;if(!Array.isArray(ws.worlds)||!ws.worlds.length)throw Error('Не найдены миры');const worlds=ws.worlds.map(w=>this.normalizeBackup(w));(0,store_1.change)(d=>({...d,worlds:[...d.worlds,...worlds],active:worlds[0].id,selected:worlds[0].entities[0]?.id||''}));this.setState({tab:'data',graphBoard:'',atlasId:'',graphFocus:'',timeEpoch:'all',campaignSession:'',campaignQuest:''});return worlds.length;}
    async loadBackup(f){if(!f||this.state.safe)return;try{const raw=JSON.parse(await f.text());if(!window.confirm('Импортировать миры как новые копии? Существующие миры останутся без изменений.'))return;const n=this.restoreBackup(raw);this.notify('Импортировано миров: '+n);}catch(e){this.notify('Ошибка восстановления: '+e.message);}}
    buildVault(){const w=this.world(),used=new Set(),names=new Map(),assets=new Map();for(const e of w.entities){let n=safeFile(e.name),base=n,i=2;while(used.has(n.toLocaleLowerCase('ru')))n=base+' '+i++;used.add(n.toLocaleLowerCase('ru'));names.set(e.id,n);}const links=t=>String(t||'').replace(/\[\[([^\]]+)\]\]/g,(all,raw)=>{const [label,target]=raw.split('|'),dest=w.entities.find(e=>e.id===(target||label)||e.name===(target||label));return dest?'[['+names.get(dest.id)+(label!==names.get(dest.id)?'|'+label:'')+']]':all;});const asset=(src,id)=>{const m=String(src||'').match(/^data:image\/(png|jpeg|jpg|gif|webp);base64,([A-Za-z0-9+/=]+)$/i);if(!m)return '';const path='Attachments/'+safeFile(id)+'.'+m[1].toLowerCase().replace('jpeg','jpg');try{const raw=atob(m[2]),data=Uint8Array.from(raw,c=>c.charCodeAt(0));assets.set(path,data);return '![]('+path.replace(/ /g,'%20')+')';}catch{return '';}};const files=w.entities.map(e=>{const front=['---','title: '+JSON.stringify(e.name),'fable_kind: '+JSON.stringify(e.kind),'fable_status: '+JSON.stringify(e.status),'fable_secret: '+JSON.stringify(!!(0,model_1.isHidden)(e)),'fable_arc: '+JSON.stringify(e.arc||''),'tags: '+JSON.stringify((e.tags||'').split(',').map(x=>x.trim()).filter(Boolean)),'---'];const b=e.blocks.map(x=>{const t=links(x.text);if(x.type==='secret')return '<!-- fable:secret -->\n'+t+'\n<!-- /fable:secret -->';if(x.type==='image')return asset(x.text,x.id)+(x.caption?'\n'+x.caption:'');if(x.type==='divider')return '---';if(x.type==='code')return '~~~\n'+x.text+'\n~~~';if(/^h[123]$/.test(x.type))return '#'.repeat(Number(x.type[1]))+' '+t;if(x.type==='check')return t.split('\n').map(v=>'- '+v).join('\n');if(x.type==='bullet')return t.split('\n').map(v=>'- '+v).join('\n');if(x.type==='numbered')return t.split('\n').map((v,i)=>(i+1)+'. '+v).join('\n');if(['quote','read','callout'].includes(x.type))return t.split('\n').map(v=>'> '+v).join('\n');return t;});const cover=asset(e.image,e.id+'-cover');return {name:names.get(e.id)+'.md',data:front.join('\n')+'\n\n# '+e.name+'\n\n'+[e.summary,cover,...b].filter(Boolean).join('\n\n')+'\n'};});files.push(...[...assets].map(([name,data])=>({name,data})));files.push({name:'Fable-full-world.json',data:JSON.stringify({version:1,world:w},null,2)});return files;}
    exportVault(){if(this.state.safe)return;if(!window.confirm('Архив содержит весь мир, включая мастерские секреты. Сохранить только себе?'))return;try{download(safeFile(this.world().name)+'-Obsidian.zip',zipFiles(this.buildVault()),'application/zip');this.notify('Архив Obsidian создан');}catch(e){this.notify('Ошибка экспорта: '+e.message);}}
    async importMarkdown(files){if(this.state.safe)return;const md=Array.from(files||[]).filter(f=>/\.md$/i.test(f.name));if(!md.length)return this.notify('Выберите файлы Markdown');if(md.length>2000||md.reduce((n,f)=>n+f.size,0)>12*1024*1024)return this.notify('Выберите до 2000 файлов и 12 МБ за раз');const w=(0,model_1.emptyWorld)('Импорт Obsidian '+new Date().toLocaleDateString('ru'));const aliases=new Map(),records=[];try{for(const f of md){const p=mdParse(await f.text(),f.name),kind=model_1.kinds.includes(p.meta.fable_kind)?p.meta.fable_kind:'Заметка',e=(0,model_1.entity)(kind,p.title);e.status=model_1.statuses[kind].includes(p.meta.fable_status)?p.meta.fable_status:e.status;e.secret=p.meta.fable_secret===true||p.meta.fable_secret==='true';e.arc=typeof p.meta.fable_arc==='string'?p.meta.fable_arc:'';e.tags=Array.isArray(p.meta.tags)?p.meta.tags.map(String).join(', '):String(p.meta.tags||'');e.blocks=p.blocks.length?p.blocks.map(b=>(0,model_1.block)(b.type,b.text)):[(0,model_1.block)()];const path=(f.webkitRelativePath||f.name).replace(/\.md$/i,'');for(const n of [path,path.split('/').slice(1).join('/'),f.name.replace(/\.md$/i,''),e.name]){if(n){if(!aliases.has(n))aliases.set(n,e.id);else if(aliases.get(n)!==e.id)aliases.set(n,null);}}records.push({e,path});}const folderMap=new Map();for(let i=0;i<records.length;i++){const {e,path}=records[i],parts=path.split('/').slice(1,-1);let parent='',full='';for(const part of parts){full+='/'+part;if(!folderMap.has(full)){const id=(0,model_1.uid)();folderMap.set(full,id);w.folders.push({id,name:part,parent});}parent=folderMap.get(full);}e.folder=parent;e.x=80+i%5*250;e.y=80+Math.floor(i/5)*150;e.blocks=e.blocks.map(b=>({...b,text:b.text.replace(/\[\[([^\]]+)\]\]/g,(all,raw)=>{const [target,label]=raw.split('|'),clean=target.replace(/\.md$/i,'').split('#')[0],id=aliases.get(clean);return id?'[['+(label||clean)+'|'+id+']]':all;})}));w.entities.push(e);}if(this.state.safe)return;(0,store_1.change)(d=>({...d,worlds:[...d.worlds,w],active:w.id,selected:w.entities[0]?.id||''}));this.setState({tab:'wiki',graphBoard:'',wikiQuery:'',wikiFolder:'all',wikiKind:'all'});this.notify('Импортировано заметок: '+w.entities.length);}catch(e){this.notify('Ошибка Markdown: '+e.message);}}
    importTarrusPrivate(raw){if(this.state.safe)return false;if(!raw||raw.format!=='fable-tarrus-private-v1'||!Array.isArray(raw.notes)||!Array.isArray(raw.edges)||!Array.isArray(raw.maps)||raw.notes.length>2000)throw Error('Неверный формат мастерского пакета');const prev=store_1.store.getState(),w=prev.worlds.find(w=>w.id==='tarrus-canon-v1');if(!w)throw Error('Связанный мир Таррус не найден');if((0,store_1.storageError)())throw Error('Сначала восстановите локальное хранилище');const entityIds=new Set(w.entities.map(e=>e.id)),allIds=new Set(),entities=[...w.entities],folders=[...w.folders],boards=[...(w.boards||[])],atlas=[...(w.atlasMaps||[])],edgeIds=new Set(w.edges.map(e=>e.id)),edges=[...w.edges],newCount={notes:0,maps:0};const validId=x=>typeof x==='string'&&/^gm-[a-f0-9]{18}$/.test(x);const root='gm-private-root',rootBoard='gm-private-board',addFolder=(id,name,parent)=>{if(!folders.some(x=>x.id===id))folders.push({id,name,parent,secret:true})},addBoard=(id,name,parent)=>{if(!boards.some(x=>x.id===id))boards.push({id,name,parent,secret:true})};const card=(id,name,parent,child,folder,index)=>{if(entityIds.has(id))return;const e=(0,model_1.entity)('Заметка',name,folder,id);e.secret=true;e.boardId=parent;e.childBoard=child;e.x=40+index%4*250;e.y=40+Math.floor(index/4)*145;entities.push(e);entityIds.add(id)};addFolder(root,'Мастерское хранилище · 04.12.2026','');addBoard(rootBoard,'Мастерское хранилище','');card('gm-private-entry','Мастерское хранилище','',rootBoard,root,0);const paths=new Map();const kinds=model_1.kinds;for(const n of raw.notes){if(!n||!validId(n.id)||allIds.has(n.id)||typeof n.name!=='string'||!kinds.includes(n.kind)||!Array.isArray(n.folderPath)||!n.folderPath.every(x=>typeof x==='string')||!Array.isArray(n.blocks)||!n.blocks.every(b=>b&&typeof b.id==='string'&&typeof b.type==='string'&&typeof b.text==='string'))throw Error('Повреждённая мастерская карточка');allIds.add(n.id);if(entityIds.has(n.id))continue;let parent=root,board=rootBoard,path='';for(const segment of n.folderPath){path+='/'+segment;if(!paths.has(path)){const slug=encodeURIComponent(path),fid='gm-folder-'+slug,bid='gm-board-'+slug;addFolder(fid,segment,parent);addBoard(bid,segment,board);card('gm-card-'+slug,segment,board,bid,fid,paths.size);paths.set(path,{fid,bid})}const x=paths.get(path);parent=x.fid;board=x.bid;}const e=(0,model_1.entity)(n.kind,n.name,parent,n.id),fields={...e.fields};for(const [k,v] of Object.entries(n.fields||{}))if(typeof v==='string'&& !['__proto__','constructor','prototype'].includes(k))fields[k]=v;const index=entities.filter(x=>x.boardId===board).length;entities.push({...e,secret:true,summary:typeof n.summary==='string'?n.summary:'',tags:typeof n.tags==='string'?n.tags:'мастер',fields,boardId:board,x:40+index%5*245,y:45+Math.floor(index/5)*150,blocks:n.blocks.map(b=>({id:b.id,type:['h1','h2','h3','text','code','quote','check','table','bullet','numbered','callout','toggle','divider','secret','read'].includes(b.type)?b.type:'text',text:b.text}))});entityIds.add(n.id);newCount.notes++;}for(const x of raw.edges){if(!x||!validId(x.id)||!allIds.has(x.source)||!allIds.has(x.target)||edgeIds.has(x.id))continue;edges.push({id:x.id,source:x.source,target:x.target,type:'secret',label:'Мастерская ссылка'});edgeIds.add(x.id);}for(const m of raw.maps){if(!m||!validId(m.id)||typeof m.name!=='string'||typeof m.image!=='string'||!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(m.image)||m.image.length>2000000)throw Error('Повреждённая карта');if(atlas.some(a=>a.id===m.id))continue;atlas.push({id:m.id,name:m.name,parent:'',anchor:'',description:'Мастерский архив · '+String(m.source||''),image:m.image,secret:true});newCount.maps++;}const next={...prev,worlds:prev.worlds.map(x=>x.id===w.id?(window.FableTarrus?.approvedMap?.({...w,entities,folders,boards,atlasMaps:atlas,edges})||{...w,entities,folders,boards,atlasMaps:atlas,edges}):x),active:w.id,selected:'gm-private-entry'};try{localStorage.setItem('fable-workspace-v1',JSON.stringify(next));}catch(e){throw Error('Недостаточно места в браузере. Существующие миры не изменены. Сначала сохраните резервную копию и освободите место.');}(0,store_1.change)(()=>next,true);this.setState({tab:'graph',graphBoard:rootBoard,graphFilter:'all',graphArc:'',graphFocus:'',wikiQuery:'',wikiFolder:'all'});return newCount;}
    async loadTarrusPrivate(f){if(this.state.safe||!f)return;try{if(f.size>15*1024*1024)throw Error('Слишком большой пакет');const raw=JSON.parse(await f.text());if(!window.confirm('Добавить мастерские карточки и карты в Таррус? Они останутся только в этом браузере и не будут опубликованы.'))return;const n=this.importTarrusPrivate(raw);if(n)this.notify('Добавлено: '+n.notes+' заметок, '+n.maps+' карт');}catch(e){this.notify('Импорт не выполнен: '+e.message);}}
    dataPick(mode){if(this.state.safe)return;const i=document.createElement('input');i.type='file';i.accept=['backup','tarrus-private'].includes(mode)?'.json,application/json':'.md,text/markdown';i.multiple=!['backup','tarrus-private'].includes(mode);if(mode==='folder')i.webkitdirectory=true;i.onchange=()=>{if(mode==='backup')this.loadBackup(i.files[0]);else if(mode==='tarrus-private')this.loadTarrusPrivate(i.files[0]);else this.importMarkdown(i.files);};i.click();}
    tarrusPanel(){const H=react_1.default.createElement,b=window.FableTarrus;if(!b)return null;let draft=b.read();const rows=Object.entries(draft.articles),safe=this.state.safe;return this.campCard(H('h3',null,'Связь с основной энциклопедией Тарруса'),H('p',null,'149 публичных статей · 10 эпох · локальный предпросмотр между вкладками. Изменённые исходные поля: '+rows.length+' статей. Новые карточки и секретные блоки сюда не включаются.'),H('p',{className:'muted'},'Публичное обновление — только после проверки изменений. Для записи нужен отдельный GitHub fine-grained token с Contents: read/write только для репозитория Тарруса. Вводите его только здесь, не в чате; он не сохраняется в браузерном хранилище.'),H('div',{className:'beta-actions'},button('Открыть мир Тарруса','book-open',()=>{this.switchWorld('tarrus-canon-v1');this.setState({tab:'wiki'})},'outline'),button('Получить опубликованные правки','download',()=>this.tarrusPull(),'outline'),H('a',{href:'https://thwwins96.github.io/tarrus-crown-of-the-jailer/#history',target:'_blank',rel:'noopener noreferrer',className:'btn outline'},'История на сайте')),rows.length>0&&H('details',null,H('summary',null,'Проверить '+rows.length+' изменённых статей перед публикацией'),rows.map(([name,p])=>H('article',{key:name,style:{padding:'10px 0',borderBottom:'1px solid var(--line)'}},H('strong',null,name),p.summary!==undefined&&H('p',{style:{whiteSpace:'pre-wrap'}},p.summary),Object.entries(p.details||{}).map(([i,t])=>H('p',{key:i,style:{whiteSpace:'pre-wrap'}},t)),Object.entries(p.sections||{}).map(([i,t])=>H('div',{key:i},t.title!==undefined&&H('strong',null,t.title),t.text!==undefined&&H('p',{style:{whiteSpace:'pre-wrap'}},t.text)))))),H('label',{style:{display:'block',margin:'12px 0'}},H('span',null,'Токен публикации (только на время запроса)'),H('input',{type:'password',autoComplete:'off',placeholder:'Токен GitHub',ref:r=>this.tarrusTokenInput=r,style:{display:'block',border:'1px solid var(--line)',borderRadius:6,padding:8,width:'100%'}})),H('div',{className:'beta-actions'},H('button',{className:'btn primary',disabled:!rows.length||this.state.tarrusBusy,onClick:()=>this.tarrusPublish()},this.state.tarrusBusy?'Публикация…':'Опубликовать для всех игроков'),button('Экспорт правок JSON','download',()=>download('fable-canon-overrides.json',JSON.stringify(draft,null,2),'application/json'),'outline')),H('p',{className:'muted',role:'status'},this.state.tarrusStatus||'На сайте игроки увидят изменения после развёртывания GitHub Pages.'));}
    async tarrusPull(){const b=window.FableTarrus;if(this.state.safe||!b)return;try{const remote=await b.remote(),patch=b.merge(remote,b.read());(0,store_1.change)(d=>({...d,worlds:d.worlds.map(w=>w.id==='tarrus-canon-v1'?b.updateWorld(w,patch):w)}),true);this.setState({tarrusStatus:'Опубликованные правки загружены; локальные правки сохранены.'});}catch(e){this.setState({tarrusStatus:'Не удалось получить опубликованные правки: '+e.message});}}
    async tarrusPublish(){const b=window.FableTarrus;if(this.state.safe||!b||this.state.tarrusBusy)return;const token=this.tarrusTokenInput?.value?.trim(),draft=b.read();if(!token)return this.setState({tarrusStatus:'Для публикации требуется авторизация GitHub.'});if(!window.confirm('Проверены все перечисленные тексты? Опубликовать их в общедоступном репозитории Тарруса?'))return;if(this.tarrusTokenInput)this.tarrusTokenInput.value='';this.setState({tarrusBusy:true,tarrusStatus:'Отправка правок в GitHub…'});try{const result=await b.publish(token,draft);this.setState({tarrusStatus:'Коммит создан: '+(result.commit||'')+'. GitHub Pages ещё должен развернуть его.'});}catch(e){this.setState({tarrusStatus:'Не опубликовано: '+e.message});}finally{this.setState({tarrusBusy:false});}}
    dataView(){const H=react_1.default.createElement;if(this.state.safe)return H('div',{className:'view'},H('h2',null,'Данные недоступны в режиме игрока'));const size=(this.dataSize()/1048576).toFixed(2);return H('div',{className:'view database-view'},H('div',{className:'view-heading'},H('div',null,H('div',{className:'eyebrow'},'FABLE · LOCAL FIRST'),H('h1',null,'Данные и перенос'),H('p',null,'Резервные копии, Obsidian и публикация Тарруса.'))),H('div',{className:'db-scroll',style:{padding:16,overflow:'auto',flex:1}},this.campCard(H('h3',null,'Резервные копии'),H('p',null,'Миров: '+this.state.data.worlds.length+' · размер JSON: '+size+' МБ'),H('p',{className:'muted'},'Хранилище браузера ограничено. Полная копия сохраняет все миры, включая секреты; не публикуйте её.'),H('div',{className:'beta-actions'},button('Скачать все миры','download',()=>this.backupAll(),'primary'),button('Импортировать копию','upload',()=>this.dataPick('backup'),'outline'),button('Исходные данные восстановления','download',()=>this.recoveryDownload(),'outline')),H('p',{className:'muted'},'Восстановление создаёт отдельные копии, не заменяя текущие миры.')),this.campCard(H('h3',null,'Obsidian'),H('p',null,'Экспорт ZIP с Markdown-заметками, внутренними ссылками, поддерживаемыми изображениями и полной копией текущего мира. Для импорта выберите Markdown-файлы или папку; архив предварительно распакуйте.'),H('div',{className:'beta-actions'},button('Экспорт хранилища ZIP','download',()=>this.exportVault(),'primary'),button('Импорт Markdown','upload',()=>this.dataPick('md'),'outline'),button('Импорт папки','folder',()=>this.dataPick('folder'),'outline')),H('p',{className:'muted'},'Импорт Markdown создаёт новый мир. Не поддерживает плагины Obsidian, Canvas, вложения и сложный YAML; полный JSON сохраняет дополнительные данные Fable.')),this.tarrusPanel(),this.campCard(H('h3',null,'Мастерское хранилище Тарруса'),H('p',null,'Импортируйте приватный JSON-пакет с заметками, персонажами, связями и картами. Создаётся отдельная мастерская область внутри связанного мира. Исходные публичные статьи и существующие заметки не заменяются.'),button('Импорт мастерского пакета','upload',()=>this.dataPick('tarrus-private'),'primary')),this.campCard(H('h3',null,'Сайт Тарруса'),H('p',null,'Подготовьте отдельные публичные тексты в разделе кампании, просмотрите экспорт, затем вручную загрузите fable-public.json в папку data/ репозитория Тарруса. Никаких токенов или автоматической публикации.'),H('div',{className:'beta-actions'},button('Публичные материалы','book-open',()=>this.setState({tab:'campaign',campaignPane:'public'}),'primary'),H('a',{className:'btn outline',href:'https://github.com/ThwWins96/tarrus-crown-of-the-jailer',target:'_blank',rel:'noopener noreferrer'},'Репозиторий Тарруса'),H('a',{className:'btn outline',href:'https://thwwins96.github.io/tarrus-crown-of-the-jailer/fable.html',target:'_blank',rel:'noopener noreferrer'},'Публичный лор')))));}
    campEntity(id,kind){return this.world().entities.find(e=>e.id===id&&(!kind||e.kind===kind));}
    campPatch(id,field,fn){if(this.state.safe)return false;const e=this.campEntity(id);if(!e)return false;this.edit(id,{[field]:fn(e[field]||{})});return true;}
    campSessionData(e){return {goals:[],scenes:[],materials:[],recap:'',next:'',...(e.sessionPlan||{})};}
    campSessionPatch(id,p){return this.campPatch(id,'sessionPlan',d=>({...d,...p}));}
    campAddScene(id){const e=this.campEntity(id,'Сессия');if(!e||this.state.safe)return false;const d=this.campSessionData(e);return this.campSessionPatch(id,{scenes:[...d.scenes,{id:(0,model_1.uid)(),name:'Новая сцена',notes:'',refs:[],done:false}]});}
    campScenePatch(id,sceneId,p){const e=this.campEntity(id,'Сессия');if(!e)return false;return this.campSessionPatch(id,{scenes:this.campSessionData(e).scenes.map(x=>x.id===sceneId?{...x,...p}:x)});}
    campGoal(id,text){const e=this.campEntity(id,'Сессия');if(!e||!String(text).trim())return false;return this.campSessionPatch(id,{goals:[...this.campSessionData(e).goals,{id:(0,model_1.uid)(),text:String(text).trim(),done:false}]});}
    campGoalPatch(id,gid,p){const e=this.campEntity(id,'Сессия');if(!e)return false;return this.campSessionPatch(id,{goals:this.campSessionData(e).goals.map(g=>g.id===gid?{...g,...p}:g)});}
    campFinish(id){const e=this.campEntity(id,'Сессия');if(this.state.safe||!e)return false;this.edit(id,{status:'Завершена',sessionPlan:{...this.campSessionData(e),finishedAt:new Date().toISOString()}});return true;}
    campQuestData(e){return {nodes:[],current:'',history:[],...(e.questPlan||{})};}
    campAddNode(id){const e=this.campEntity(id,'Квест');if(this.state.safe||!e)return false;const d=this.campQuestData(e),n={id:(0,model_1.uid)(),name:'Новый этап',notes:'',refs:[],choices:[]};this.campPatch(id,'questPlan',()=>({...d,nodes:[...d.nodes,n],current:d.current||n.id}));return n.id;}
    campNodePatch(id,nid,patch){const e=this.campEntity(id,'Квест');if(!e)return false;const d=this.campQuestData(e);return this.campPatch(id,'questPlan',()=>({...d,nodes:d.nodes.map(n=>n.id===nid?{...n,...patch}:n)}));}
    campAddChoice(id,nid){const e=this.campEntity(id,'Квест');if(!e||this.state.safe)return false;const n=this.campQuestData(e).nodes.find(x=>x.id===nid);if(!n)return false;return this.campNodePatch(id,nid,{choices:[...n.choices,{id:(0,model_1.uid)(),name:'Новый вариант',condition:'',consequence:'',target:'',outcome:'continue'}]});}
    campChoicePatch(id,nid,cid,p){const e=this.campEntity(id,'Квест');if(!e)return false;const n=this.campQuestData(e).nodes.find(x=>x.id===nid);if(!n)return false;return this.campNodePatch(id,nid,{choices:n.choices.map(c=>c.id===cid?{...c,...p}:c)});}
    campChoose(id,nid,cid){const e=this.campEntity(id,'Квест');if(!e||this.state.safe)return false;const d=this.campQuestData(e),n=d.nodes.find(x=>x.id===nid),c=n?.choices.find(x=>x.id===cid);if(!c||d.current!==nid||['Завершён','Провален'].includes(e.status))return false;if(c.outcome==='continue'&&!d.nodes.some(x=>x.id===c.target)){this.notify('Сначала укажите следующий этап');return false;}const outcome=c.outcome==='success'?'Завершён':c.outcome==='failure'?'Провален':'Активен';this.edit(id,{status:outcome,questPlan:{...d,current:c.outcome==='continue'?c.target:'',history:[...d.history,{node:nid,choice:cid,label:c.name,result:c.consequence,condition:c.condition,target:c.target,outcome,at:new Date().toISOString()}]}});return true;}
    campRestart(id,nid){const e=this.campEntity(id,'Квест');if(this.state.safe||!e||!this.campQuestData(e).nodes.some(n=>n.id===nid))return false;this.edit(id,{status:'Активен',questPlan:{...this.campQuestData(e),current:nid}});return true;}
    campArcData(){const w=this.world(),names=new Set([...w.entities.map(e=>e.arc).filter(Boolean),...(w.campaignArcs||[]).map(a=>a.name)]);return [...names].map(name=>{const custom=(w.campaignArcs||[]).find(a=>a.name===name)||{};const entities=this.entities().filter(e=>e.arc===name);return {...custom,name,status:custom.status||'Планируется',notes:custom.notes||'',entities};});}
    campArcPatch(name,p){if(this.state.safe||!String(name).trim())return false;const arcs=this.world().campaignArcs||[],old=arcs.find(a=>a.name===name)||{name,status:'Планируется',notes:''};this.patchWorld({campaignArcs:[...arcs.filter(a=>a.name!==name),{...old,...p,name}]});return true;}
    campPublic(e){return {enabled:false,title:'',text:'',...(e.publicExcerpt||{})};}
    campPublicPatch(id,p){return this.campPatch(id,'publicExcerpt',d=>({...d,...p}));}
    campPublicData(){return {format:'fable-public-v1',articles:this.world().entities.filter(e=>!(0,model_1.isHidden)(e)&&this.campPublic(e).enabled&&this.campPublic(e).title.trim()&&this.campPublic(e).text.trim()).map(e=>{const p=this.campPublic(e);return{title:p.title,text:p.text,kind:e.kind};})};}
    campExportPublic(){if(this.state.safe)return;const d=this.campPublicData();if(!d.articles.length)return this.notify('Нет утверждённых публичных материалов');download('fable-public.json',JSON.stringify(d,null,2),'application/json');this.notify('Публичный JSON экспортирован');}
    campField(label,value,fn,large=false){const H=react_1.default.createElement;return H('label',{style:{display:'flex',flexDirection:'column',gap:5,margin:'8px 0'}},H('span',{style:{fontSize:11,fontWeight:600,color:'var(--muted)'}},label),H(large?'textarea':'input',{value:value??'',onChange:ev=>fn(ev.target.value),rows:large?3:undefined,style:{width:'100%',padding:8,border:'1px solid var(--line)',borderRadius:6,background:'white',color:'inherit',resize:large?'vertical':undefined}}));}
    campSelect(label,value,opts,fn){const H=react_1.default.createElement;return H('label',{style:{display:'flex',gap:5,flexDirection:'column',margin:'6px 0'}},H('span',{style:{fontSize:11,color:'var(--muted)',fontWeight:600}},label),H('select',{value:value||'',onChange:ev=>fn(ev.target.value),style:{padding:7,border:'1px solid var(--line)',borderRadius:6,maxWidth:'100%'}},opts.map(([v,n])=>H('option',{key:v,value:v},n))));}
    campCard(...children){return react_1.default.createElement('section',{style:{padding:14,border:'1px solid var(--line)',borderRadius:10,marginBottom:12,background:'white',minWidth:0}},...children);}
    campRefs(ids,fn,exclude){const H=react_1.default.createElement,list=this.entities().filter(e=>e.id!==exclude),safeIds=(ids||[]).filter(id=>list.some(e=>e.id===id));return H('div',{style:{margin:'7px 0'}},H('div',{style:{display:'flex',gap:5,flexWrap:'wrap'}},safeIds.map(id=>H('span',{key:id,className:'pill purple'},H('button',{type:'button',onClick:()=>this.open(id)},list.find(e=>e.id===id).name),H('button',{type:'button',title:'Убрать ссылку',onClick:()=>fn((ids||[]).filter(x=>x!==id)),style:{marginLeft:6}},'×')))),this.campSelect('Связать с карточкой','',[['','+ NPC, локация, квест, статья…'],...list.filter(e=>!safeIds.includes(e.id)).map(e=>[e.id,e.kind+' · '+e.name])],id=>{if(id)fn([...(ids||[]),id])}));}
    campConfirm(text,fn){if(this.state.safe)return;if(window.confirm(text))fn();}
    campSessions(){const H=react_1.default.createElement,s=this.state,list=this.entities().filter(e=>e.kind==='Сессия'),e=list.find(e=>e.id===s.campaignSession)||list[0];if(!e)return this.campCard(H('p',null,'Создайте первую сессию.'),button('Новая сессия','plus',()=>this.create('Сессия'),'primary'));const d=this.campSessionData(e),update=p=>this.campSessionPatch(e.id,p);return H('div',null,H('div',{style:{display:'flex',gap:8,alignItems:'end',flexWrap:'wrap',marginBottom:10}},this.campSelect('Сессия',e.id,list.map(x=>[x.id,x.name+' · '+x.status]),v=>this.setState({campaignSession:v})),button('Новая сессия','plus',()=>this.create('Сессия'),'outline'),button('Статья','file-text',()=>this.open(e.id),'outline'),button('Дата','calendar',()=>this.editDate(e),'outline')),this.campCard(H('h3',null,e.name),H('p',{className:'muted'},e.status+' · '+this.dateLabel(e)),this.campField('Сюжетная арка',e.arc,v=>this.edit(e.id,{arc:v})),this.campField('Материалы и подготовка',d.prep||'',v=>update({prep:v}),true),this.campRefs(d.materials,v=>update({materials:v}),e.id)),this.campCard(H('h3',null,'Цели и чек-лист · '+d.goals.filter(g=>g.done).length+'/'+d.goals.length),d.goals.map(g=>H('div',{key:g.id,className:'task-row'},H('input',{type:'checkbox',checked:!!g.done,onChange:ev=>this.campGoalPatch(e.id,g.id,{done:ev.target.checked})}),H('input',{value:g.text,onChange:ev=>this.campGoalPatch(e.id,g.id,{text:ev.target.value})}),iconButton('Удалить цель','x',()=>this.campConfirm('Удалить цель?',()=>update({goals:d.goals.filter(x=>x.id!==g.id)}))))),button('Добавить цель','plus',()=>this.campGoal(e.id,'Новая цель'),'outline')),this.campCard(H('h3',null,'Сцены · '+d.scenes.filter(x=>x.done).length+'/'+d.scenes.length),d.scenes.map((x,i)=>this.campCard(H('div',{key:x.id,style:{display:'flex',gap:6,alignItems:'center'}},H('input',{type:'checkbox',checked:!!x.done,onChange:ev=>this.campScenePatch(e.id,x.id,{done:ev.target.checked})}),H('strong',null,'Сцена '+(i+1)),iconButton('Выше','chevron-up',()=>{if(i>0){const a=d.scenes.slice();[a[i-1],a[i]]=[a[i],a[i-1]];update({scenes:a})}}),iconButton('Ниже','chevron-down',()=>{if(i<d.scenes.length-1){const a=d.scenes.slice();[a[i],a[i+1]]=[a[i+1],a[i]];update({scenes:a})}}),iconButton('Удалить сцену','x',()=>this.campConfirm('Удалить сцену?',()=>update({scenes:d.scenes.filter(z=>z.id!==x.id)})))),this.campField('Название',x.name,v=>this.campScenePatch(e.id,x.id,{name:v})),this.campField('План / заметки мастера',x.notes,v=>this.campScenePatch(e.id,x.id,{notes:v}),true),this.campRefs(x.refs,v=>this.campScenePatch(e.id,x.id,{refs:v}),e.id))),button('Добавить сцену','plus',()=>this.campAddScene(e.id),'outline')),this.campCard(H('h3',null,'Итоги и следующие шаги'),this.campField('Что произошло',d.recap,v=>update({recap:v}),true),this.campField('Следующая сессия',d.next,v=>update({next:v}),true),e.status!=='Завершена'?button('Завершить сессию','check-circle-2',()=>this.campConfirm('Отметить сессию завершённой?',()=>this.campFinish(e.id)),'primary'):button('Вернуть в подготовку','rotate-ccw',()=>this.edit(e.id,{status:'Запланирована'}),'outline')));}
    campQuests(){const H=react_1.default.createElement,s=this.state,list=this.entities().filter(e=>e.kind==='Квест'),e=list.find(e=>e.id===s.campaignQuest)||list[0];if(!e)return this.campCard(H('p',null,'Создайте первый квест.'),button('Новый квест','plus',()=>this.create('Квест'),'primary'));const d=this.campQuestData(e);return H('div',null,H('div',{style:{display:'flex',gap:8,flexWrap:'wrap',alignItems:'end',marginBottom:10}},this.campSelect('Квест',e.id,list.map(x=>[x.id,x.name+' · '+x.status]),v=>this.setState({campaignQuest:v})),button('Новый квест','plus',()=>this.create('Квест'),'outline'),button('Статья','file-text',()=>this.open(e.id),'outline')),this.campCard(H('h3',null,e.name),H('p',{className:'muted'},e.status+' · '+(d.nodes.find(n=>n.id===d.current)?.name||'Нет текущего этапа')),this.campSelect('Статус',e.status,model_1.statuses['Квест'].map(x=>[x,x]),v=>this.edit(e.id,{status:v})),this.campField('Сюжетная арка',e.arc,v=>this.edit(e.id,{arc:v})),H('small',null,'Условия проверяет мастер вручную. Выбор фиксируется в журнале и переводит к следующему этапу.'),button('Добавить этап','plus',()=>this.campAddNode(e.id),'primary')),this.campQuestDiagram(e),d.nodes.map(n=>H('div',{key:n.id},this.campCard(H('div',{style:{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}},H('strong',null,n.name),n.id===d.current&&H('span',{className:'pill purple'},'Текущий'),button('Начать с этапа','play',()=>this.campConfirm('Установить текущий этап?',()=>this.campRestart(e.id,n.id)),'outline')),this.campField('Название этапа',n.name,v=>this.campNodePatch(e.id,n.id,{name:v})),this.campField('Описание для мастера',n.notes,v=>this.campNodePatch(e.id,n.id,{notes:v}),true),this.campRefs(n.refs,v=>this.campNodePatch(e.id,n.id,{refs:v}),e.id),H('h4',null,'Варианты'),n.choices.map(c=>H('div',{key:c.id,style:{margin:'8px 0',padding:10,borderLeft:'3px solid #a78bfa',background:'#f7f5fb',borderRadius:6}},this.campField('Выбор',c.name,v=>this.campChoicePatch(e.id,n.id,c.id,{name:v})),this.campField('Условие',c.condition,v=>this.campChoicePatch(e.id,n.id,c.id,{condition:v}),true),this.campField('Последствие',c.consequence,v=>this.campChoicePatch(e.id,n.id,c.id,{consequence:v}),true),this.campSelect('Результат',c.outcome,[['continue','Следующий этап'],['success','Успех'],['failure','Провал']],v=>this.campChoicePatch(e.id,n.id,c.id,{outcome:v})),c.outcome==='continue'&&this.campSelect('Следующий этап',c.target,[['','Выберите этап'],...d.nodes.map(x=>[x.id,x.name])],v=>this.campChoicePatch(e.id,n.id,c.id,{target:v})),n.id===d.current&&!['Завершён','Провален'].includes(e.status)&&button('Принять выбор','check-circle-2',()=>this.campConfirm('Условие выполнено? Зафиксировать выбор?',()=>this.campChoose(e.id,n.id,c.id)),'primary'),iconButton('Удалить вариант','x',()=>this.campConfirm('Удалить вариант?',()=>this.campNodePatch(e.id,n.id,{choices:n.choices.filter(x=>x.id!==c.id)}))))),button('Добавить вариант','plus',()=>this.campAddChoice(e.id,n.id),'outline')))),this.campCard(H('h3',null,'Журнал решений'),d.history.length?d.history.map((h,i)=>H('div',{key:i,style:{padding:8,borderBottom:'1px solid var(--line)'}},H('strong',null,h.label),H('p',null,h.result||'Без описания'),H('small',null,h.outcome))):H('p',{className:'muted'},'Решения пока не приняты.')));}
    campQuestDiagram(e){const H=react_1.default.createElement,d=this.campQuestData(e),w=Math.max(240,d.nodes.length*185),positions=Object.fromEntries(d.nodes.map((n,i)=>[n.id,20+i*185]));if(!d.nodes.length)return null;return this.campCard(H('h3',null,'Схема ветвлений'),H('div',{style:{overflowX:'auto'}},H('svg',{viewBox:'0 0 '+w+' 160',width:w,height:160,role:'img','aria-label':'Граф вариантов квеста'},d.nodes.flatMap(n=>n.choices.filter(c=>c.outcome==='continue'&&positions[c.target]!==undefined).map((c,i)=>{const x=positions[n.id]+72,y=positions[c.target]+72,level=95+i%3*15;return H('g',{key:c.id},H('path',{d:'M'+x+' 65 Q'+((x+y)/2)+' '+level+' '+y+' 65',fill:'none',stroke:'#8b5cf6',strokeWidth:1.5}),H('text',{x:(x+y)/2,y:level-4,fontSize:9,textAnchor:'middle',fill:'#6d28d9'},c.name.slice(0,18)));})),d.nodes.map(n=>H('g',{key:n.id},H('rect',{x:positions[n.id],y:15,width:145,height:50,rx:8,fill:n.id===d.current?'#ede9fe':'#fff',stroke:'#a78bfa'}),H('text',{x:positions[n.id]+10,y:36,fontSize:11,fill:'#4c1d95'},n.name.slice(0,22)),H('text',{x:positions[n.id]+10,y:52,fontSize:9,fill:'#766d85'},n.choices.length+' вариантов'))))));}
    campJournal(){const H=react_1.default.createElement,list=this.entities().filter(e=>e.kind==='Сессия'&&e.status==='Завершена').slice().sort((a,b)=>String(this.campSessionData(b).finishedAt||b.date||'').localeCompare(String(this.campSessionData(a).finishedAt||a.date||'')));return H('div',null,list.length?list.map(e=>{const d=this.campSessionData(e);return H('div',{key:e.id},this.campCard(H('h3',null,e.name),H('small',null,this.dateLabel(e)+' · '+(e.arc||'Без арки')),H('p',{style:{whiteSpace:'pre-wrap',margin:'8px 0'}},d.recap||'Итоги не записаны.'),H('strong',null,'Следующие шаги'),H('p',{style:{whiteSpace:'pre-wrap'}},d.next||'—'),button('Открыть подготовку','book-open',()=>this.setState({campaignPane:'sessions',campaignSession:e.id}),'outline')))}):this.campCard(H('p',{className:'muted'},'Завершённые сессии появятся здесь автоматически.')));}
    campArcs(){const H=react_1.default.createElement,arcs=this.campArcData();return H('div',null,button('Новая арка','plus',()=>{const n=window.prompt('Название сюжетной арки');if(n&&n.trim())this.campArcPatch(n.trim(),{})},'primary'),arcs.map(a=>H('div',{key:a.name},this.campCard(H('h3',null,a.name),this.campSelect('Статус арки',a.status,[['Планируется','Планируется'],['В процессе','В процессе'],['Завершена','Завершена'],['Отложена','Отложена']],v=>this.campArcPatch(a.name,{status:v})),this.campField('Заметки мастера',a.notes,v=>this.campArcPatch(a.name,{notes:v}),true),H('p',null,a.entities.length+' карточек · '+a.entities.filter(e=>['Завершён','Завершена','Произошло'].includes(e.status)).length+' завершено'),H('div',{style:{display:'flex',gap:6,flexWrap:'wrap'}},a.entities.map(e=>H('button',{key:e.id,className:'pill purple',onClick:()=>this.open(e.id)},e.name))),this.campSelect('Добавить карточку в арку','',[['','Выбрать карточку'],...this.entities().filter(e=>e.arc!==a.name).map(e=>[e.id,e.name])],id=>{if(id)this.edit(id,{arc:a.name})}),a.entities.length&&button('Открыть арку на холсте','workflow',()=>{this.openBoard(a.entities[0].boardId||'');this.setState({tab:'graph',graphArc:a.name})},'outline')))));}
    campPublication(){const H=react_1.default.createElement,all=this.entities().filter(e=>!(0,model_1.isHidden)(e)),pub=this.campPublicData();return H('div',null,this.campCard(H('h3',null,'Публичные материалы'),H('p',null,'Только явно утверждённые отдельные тексты. Обычные статьи, заметки мастера, связи, изображения и служебные данные не попадут в экспорт. Проверьте, что в самом тексте нет спойлеров.'),H('p',null,'Утверждено: '+pub.articles.length),button('Экспорт публичного JSON','download',()=>this.campExportPublic(),'primary')),all.map(e=>{const p=this.campPublic(e);return H('div',{key:e.id},this.campCard(H('strong',null,e.name),H('label',{style:{display:'flex',gap:6,alignItems:'center',margin:'8px 0'}},H('input',{type:'checkbox',checked:!!p.enabled,onChange:ev=>this.campPublicPatch(e.id,{enabled:ev.target.checked})}),'Разрешить экспорт этого отдельного текста'),this.campField('Публичный заголовок',p.title,v=>this.campPublicPatch(e.id,{title:v})),this.campField('Публичный текст',p.text,v=>this.campPublicPatch(e.id,{text:v}),true)))}),this.campCard(H('h3',null,'Предпросмотр экспорта'),pub.articles.map((x,i)=>H('div',{key:i,style:{marginBottom:12}},H('strong',null,x.title),H('p',{style:{whiteSpace:'pre-wrap'}},x.text)))));}
    campaign(){const H=react_1.default.createElement,s=this.state;if(s.safe)return H('div',{className:'view database-view'},H('div',{className:'view-heading'},H('h1',null,'Кампания · материалы для игроков')),H('div',{className:'db-scroll',style:{padding:16}},this.campPublicData().articles.map((a,i)=>H('div',{key:i},this.campCard(H('h3',null,a.title),H('p',{style:{whiteSpace:'pre-wrap'}},a.text)))),H('p',{className:'muted'},'Режим игрока — только отображение, не защита локального хранилища.')));const panes=[['overview','Обзор'],['sessions','Подготовка сессий'],['journal','Журнал'],['quests','Квесты'],['arcs','Сюжетные арки'],['public','Публикация']],all=this.entities(),sessions=all.filter(e=>e.kind==='Сессия'),quests=all.filter(e=>e.kind==='Квест');const overview=()=>H('div',null,this.campCard(H('h3',null,'Кампания · '+this.world().name),H('div',{style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(125px,1fr))',gap:8}},[['Сессии',sessions.length,'sessions'],['Завершено',sessions.filter(x=>x.status==='Завершена').length,'journal'],['Активные квесты',quests.filter(x=>x.status==='Активен').length,'quests'],['Арки',this.campArcData().length,'arcs']].map(([name,n,p])=>H('button',{key:name,className:'backlink',onClick:()=>this.setState({campaignPane:p}),style:{display:'block',textAlign:'left',padding:12,margin:0}},H('strong',{style:{fontSize:26}},n),H('small',null,name))))),this.campCard(H('h3',null,'Ближайшие сессии'),sessions.filter(e=>e.status!=='Завершена').map(e=>H('button',{key:e.id,className:'backlink',onClick:()=>this.setState({campaignPane:'sessions',campaignSession:e.id})},H('strong',null,e.name),H('small',null,this.dateLabel(e)))),button('Новая сессия','plus',()=>{this.setState({campaignPane:'sessions'});this.create('Сессия')},'outline')),this.campCard(H('h3',null,'Активные квесты'),quests.filter(e=>e.status==='Активен').map(e=>H('button',{key:e.id,className:'backlink',onClick:()=>this.setState({campaignPane:'quests',campaignQuest:e.id})},e.name)),button('Новый квест','plus',()=>{this.setState({campaignPane:'quests'});this.create('Квест')},'outline')));return H('div',{className:'view database-view'},H('div',{className:'view-heading'},H('div',null,H('div',{className:'eyebrow'},'FABLE · МАСТЕРСКАЯ'),H('h1',null,'Кампания'),H('p',null,'Подготовка, решения и история сессий в одном пространстве.'))),H('div',{className:'view-toolbar',style:{flexWrap:'wrap'}},panes.map(([id,label])=>H('button',{key:id,className:'btn '+(s.campaignPane===id?'primary':'outline'),onClick:()=>this.setState({campaignPane:id})},label))),H('div',{className:'db-scroll',style:{padding:16,overflow:'auto',flex:1}},s.campaignPane==='sessions'?this.campSessions():s.campaignPane==='journal'?this.campJournal():s.campaignPane==='quests'?this.campQuests():s.campaignPane==='arcs'?this.campArcs():s.campaignPane==='public'?this.campPublication():overview()));}
    calendar(){const c=this.world().calendar;return c&&Array.isArray(c.months)&&c.months.length?c:{name:'Календарь мира',era:'',months:['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'].map((name,i)=>({name,days:[31,28,31,30,31,30,31,31,30,31,30,31][i]})),week:['Пн','Вт','Ср','Чт','Пт','Сб','Вс']};}
    saveCalendar(f){if(this.state.safe)return false;const months=String(f.months||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^(.+?)\s*:\s*(\d+)$/);return m?{name:m[1].trim(),days:Number(m[2])}:null});const week=String(f.week||'').split(',').map(x=>x.trim()).filter(Boolean);if(!String(f.name||'').trim()||!months.length||months.length>48||months.some(m=>!m||!m.name||m.days<1||m.days>366)||new Set(months.map(m=>m.name)).size!==months.length||!week.length||week.length>20){this.notify('Проверьте месяцы (Название: дни) и дни недели');return false;}for(const e of this.world().entities){const d=e.worldDate;if(d&&(!months[d.month-1]||d.day>months[d.month-1].days)){this.notify('Новый календарь несовместим с датой: '+e.name);return false;}}this.patchWorld({calendar:{name:f.name.trim(),era:String(f.era||'').trim(),months,week}});return true;}
    eventDate(e){if(e.worldDate&&Number.isInteger(e.worldDate.year)&&Number.isInteger(e.worldDate.month)&&Number.isInteger(e.worldDate.day))return e.worldDate;const m=String(e.date||'').match(/^(\d+)-(\d+)-(\d+)$/);return m?{year:Number(m[1]),month:Number(m[2]),day:Number(m[3]),legacy:true}:null;}
    dateLabel(e){const d=this.eventDate(e);if(!d)return 'Без даты';if(d.legacy)return e.date;const c=this.calendar(),m=c.months[d.month-1];return d.day+' '+(m?m.name:'мес. '+d.month)+' '+d.year+(c.era?' '+c.era:'');}
    dateNumber(e){const d=this.eventDate(e);if(!d)return null;const c=this.calendar();return d.year+(c.months.slice(0,Math.max(0,d.month-1)).reduce((n,m)=>n+m.days,0)+Math.max(0,d.day-1))/c.months.reduce((n,m)=>n+m.days,0);}
    setWorldDate(f){if(this.state.safe)return false;const e=this.world().entities.find(x=>x.id===f.id),c=this.calendar();if(!e)return false;if(f.year===''||f.year===undefined){this.edit(e.id,{worldDate:null,date:''});return true;}const y=Number(f.year),m=Number(f.month),d=Number(f.day);if(!Number.isInteger(y)||Math.abs(y)>1000000||!Number.isInteger(m)||!c.months[m-1]||!Number.isInteger(d)||d<1||d>c.months[m-1].days){this.notify('Некорректная дата в календаре мира');return false;}this.edit(e.id,{worldDate:{year:y,month:m,day:d}});return true;}
    editDate(e){const d=this.eventDate(e)||{year:'',month:1,day:1};this.modal('worldDate',{id:e.id,year:String(d.year),month:String(d.month),day:String(d.day)});}
    epochs(){return (this.world().epochs||[]).filter(e=>!this.state.safe||!e.secret).slice().sort((a,b)=>a.start-b.start);}
    saveEpoch(f){if(this.state.safe)return false;const existing=(this.world().epochs||[]).find(e=>e.id===f.id);if(existing?.tarrusKey&&this.world().id==='tarrus-canon-v1'){const article=this.world().entities.find(e=>e.tarrusKey===existing.tarrusKey);if(!article||article.secret)return false;this.edit(article.id,{summary:String(f.description||'')});return true;}const start=Number(f.start),end=Number(f.end),name=String(f.name||'').trim();if(!name||String(f.start??'').trim()===''||String(f.end??'').trim()===''||!Number.isInteger(start)||!Number.isInteger(end)||Math.abs(start)>1000000||Math.abs(end)>1000000||end<start){this.notify('Укажите название и целые годы начала/конца');return false;}const epoch={id:f.id||(0,model_1.uid)(),name,start,end,description:String(f.description||''),color:/^#[0-9a-f]{6}$/i.test(f.color||'')?f.color:'#8b5cf6',secret:f.secret==='yes'};const prev=this.world().epochs||[];this.patchWorld({epochs:[...prev.filter(x=>x.id!==epoch.id),epoch]});return true;}
    atlasMaps(){const all=(this.world().atlasMaps||[]).filter(m=>m&&m.id&&typeof m.name==='string');if(!this.state.safe)return all;const visible=new Set(this.entities().map(e=>e.id));return all.filter(m=>{let node=m,seen=new Set();while(node){if(seen.has(node.id)||node.secret||node.anchor&&!visible.has(node.anchor))return false;seen.add(node.id);node=node.parent?all.find(x=>x.id===node.parent):null;}return true;});}
    activeMap(){return this.atlasMaps().find(m=>m.id===this.state.atlasId)||{id:'',name:'Карта мира',parent:'',image:this.world().map||''};}
    openMap(id){this.setState({atlasId:id||'',mapZoom:1,mapPan:{x:0,y:0},mapAdd:false});}
    mapPin(e,id=this.activeMap().id){return id?(e.mapPins||{})[id]:e.pin;}
    saveMapPin(id,x,y,mapId=this.activeMap().id){const e=this.world().entities.find(e=>e.id===id);if(this.state.safe||!e||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>1||y<0||y>1||mapId&&!this.atlasMaps().some(m=>m.id===mapId))return false;if(mapId)this.edit(id,{mapPins:{...(e.mapPins||{}),[mapId]:{x,y}}});else this.edit(id,{pin:{x,y}});return true;}
    removeMapPin(e,mapId=this.activeMap().id){if(this.state.safe)return;if(!mapId)this.edit(e.id,{pin:undefined});else{const pins={...(e.mapPins||{})};delete pins[mapId];this.edit(e.id,{mapPins:pins});}}
    saveAtlasMap(f){if(this.state.safe)return false;const name=String(f.name||'').trim();if(!name)return false;const all=this.world().atlasMaps||[],old=all.find(m=>m.id===f.id),parent=old?old.parent:(f.parent||'');if(parent&&!all.some(m=>m.id===parent))return false;const id=old?old.id:(0,model_1.uid)(),anchor=String(f.anchor||'');if(anchor&&!this.world().entities.some(e=>e.id===anchor))return false;this.patchWorld({atlasMaps:[...all.filter(x=>x.id!==id),{...(old||{}),id,name,parent,anchor,image:old?old.image||'':'',description:String(f.description||''),secret:f.secret==='yes'}]});this.openMap(id);return true;}
    saveMapImage(id,src){if(this.state.safe)return false;if(!id){this.patchWorld({map:src});return true;}const all=this.world().atlasMaps||[];if(!all.some(m=>m.id===id))return false;this.patchWorld({atlasMaps:all.map(m=>m.id===id?{...m,image:src}:m)});return true;}
    relationsData(){const s=this.state,people=this.entities().filter(e=>['Персонаж','Фракция'].includes(e.kind)&&(s.relScope==='all'||s.relScope===e.kind)),ids=new Set(people.map(e=>e.id));let edges=this.world().edges.filter(e=>ids.has(e.source)&&ids.has(e.target)&&(!s.safe||e.type!=='secret')&&(s.relType==='all'||e.type===s.relType));let nodes=people;if(s.relFocus&&ids.has(s.relFocus)){const related=new Set([s.relFocus]);edges.forEach(e=>{if(e.source===s.relFocus)related.add(e.target);if(e.target===s.relFocus)related.add(e.source)});nodes=people.filter(e=>related.has(e.id));edges=edges.filter(e=>related.has(e.source)&&related.has(e.target));}const nx=Math.max(2,Math.ceil(Math.sqrt(nodes.length)));nodes=nodes.slice().sort((a,b)=>a.kind.localeCompare(b.kind,'ru')||a.name.localeCompare(b.name,'ru')).map((e,i)=>({...e,x:40+i%nx*265,y:55+Math.floor(i/nx)*150,canvasGroup:'',childBoard:'',visualKind:'',canvasColor:e.kind==='Фракция'?'#d98c38':'#8b5cf6'}));return{nodes,edges,people};}
    relations(){const H=react_1.default.createElement,s=this.state,{nodes,edges,people}=this.relationsData(),by=Object.fromEntries(nodes.map(e=>[e.id,e]));const sel=(label,value,opts,fn)=>H('select',{'aria-label':label,value,onChange:ev=>fn(ev.target.value)},opts.map(([v,n])=>H('option',{key:v,value:v},n)));return H('div',{className:'view graph-view'},H('div',{className:'view-heading'},H('div',null,H('div',{className:'eyebrow'},'СОЦИАЛЬНАЯ СТРУКТУРА'),H('h1',null,'Отношения'),H('p',null,'Граф персонажей и фракций из общих связей мира.')),!s.safe&&button('Новая связь','plus',()=>this.modal('edge',{source:s.relFocus||'',target:'',type:'ally',label:'',relation:true}),'primary')),H('div',{className:'view-toolbar',style:{flexWrap:'wrap'}},sel('Участники',s.relScope,[['all','Все участники'],['Персонаж','Персонажи'],['Фракция','Фракции']],v=>this.setState({relScope:v,relFocus:''})),sel('Тип отношений',s.relType,[['all','Все связи'],...Object.entries(model_1.edgeNames).filter(([k])=>!s.safe||k!=='secret')],v=>this.setState({relType:v})),sel('Фокус',s.relFocus,[['','Все участники'],...people.map(e=>[e.id,e.name])],v=>this.setState({relFocus:v})),H('span',null,nodes.length+' участников · '+edges.length+' связей')),H('div',{className:'graph-canvas',style:{minHeight:240,flex:1}},H(graph_1.GraphSurface,{key:this.world().id+':relations:'+s.relFocus+':'+s.relScope+':'+s.relType,entities:nodes,edges,selected:s.data.selected,safe:true,onSelect:id=>this.select(id),onOpen:id=>this.open(id),onEdge:id=>this.edgeModal(id),onBoard:()=>{},onConnect:()=>{}})),H('div',{style:{maxHeight:180,overflow:'auto',padding:10,borderTop:'1px solid var(--line)'}},edges.length?edges.map(e=>H('button',{key:e.id,className:'backlink',onClick:()=>s.safe?this.open(e.target):this.edgeModal(e.id)},H('span',{style:{width:8,height:8,borderRadius:'50%',background:e.color||model_1.edgeColors[e.type]||'#8b5cf6',flexShrink:0}}),H('span',{style:{flex:1,textAlign:'left'}},by[e.source]?.name+' → '+by[e.target]?.name),H('small',null,e.label||model_1.edgeNames[e.type]))):H('p',{className:'muted'},'Добавьте отношения между персонажами и фракциями.')));}
    calendarGrid(){const H=react_1.default.createElement,c=this.calendar(),s=this.state,year=s.calendarYear,mi=Math.max(1,Math.min(c.months.length,s.calendarMonth)),month=c.months[mi-1],yearDays=c.months.reduce((n,m)=>n+m.days,0),offset=year*yearDays+c.months.slice(0,mi-1).reduce((n,m)=>n+m.days,0),week=c.week&&c.week.length?c.week:['1','2','3','4','5','6','7'],first=((offset%week.length)+week.length)%week.length,items=this.entities().filter(e=>s.timeKind==='all'||e.kind===s.timeKind).map(e=>({e,d:this.eventDate(e)})).filter(x=>x.d&&!x.d.legacy&&x.d.year===year&&x.d.month===mi);const go=n=>{let m=mi+n,y=year;if(m>c.months.length){m=1;y++}if(m<1){m=c.months.length;y--}this.setState({calendarYear:y,calendarMonth:m})};return H('div',{style:{marginBottom:18,border:'1px solid var(--line)',padding:12,borderRadius:10,overflowX:'auto'}},H('div',{style:{display:'flex',alignItems:'center',gap:8,marginBottom:12,flexWrap:'wrap'}},button('‹','chevron-left',()=>go(-1),'outline'),H('select',{'aria-label':'Месяц календаря',value:mi,onChange:ev=>this.setState({calendarMonth:Number(ev.target.value)})},c.months.map((m,i)=>H('option',{key:i,value:i+1},m.name))),H('input',{type:'number',value:year,min:-1000000,max:1000000,placeholder:'Год',onChange:ev=>{const n=Number(ev.target.value);if(Number.isInteger(n)&&Math.abs(n)<=1000000)this.setState({calendarYear:n})},style:{width:95,padding:8,border:'1px solid var(--line)',borderRadius:6}}),H('span',null,c.era),button('›','chevron-right',()=>go(1),'outline'),H('small',null,month.days+' дней')),H('div',{style:{display:'grid',gridTemplateColumns:'repeat('+week.length+',minmax(65px,1fr))',gap:5,minWidth:week.length*65}},week.map((n,i)=>H('div',{key:'w'+i,style:{fontSize:11,textAlign:'center',fontWeight:700,color:'var(--muted)',padding:5}},n)),Array.from({length:first},(_,i)=>H('div',{key:'b'+i})),Array.from({length:month.days},(_,i)=>H('div',{key:'d'+i,style:{minHeight:56,padding:5,border:'1px solid var(--line)',borderRadius:6,background:'white',overflow:'hidden'}},H('strong',{style:{fontSize:12,color:'#6d28d9'}},i+1),items.filter(x=>x.d.day===i+1).map(({e})=>H('button',{key:e.id,title:e.name,onClick:()=>this.open(e.id),style:{display:'block',width:'100%',textAlign:'left',fontSize:10,padding:3,marginTop:3,borderRadius:4,background:'#ede9fe',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}},e.name))))),H('p',{className:'muted',style:{marginTop:10}},'Здесь показаны события с датами собственного календаря. Старые даты остаются на линии времени.'));}
    worldTimeline(){const H=react_1.default.createElement,s=this.state,c=this.calendar(),ep=this.epochs(),chosen=ep.find(e=>e.id===s.timeEpoch),rows=this.entities().filter(e=>s.timeKind==='all'||e.kind===s.timeKind).map(e=>({e,n:this.dateNumber(e)})).filter(x=>x.n!==null||x.e.arc),filtered=rows.filter(x=>!chosen||x.n!==null&&x.n>=chosen.start&&x.n<chosen.end+1).sort((a,b)=>(a.n??Infinity)-(b.n??Infinity)),dated=filtered.filter(x=>x.n!==null),min=chosen?chosen.start:Math.min(0,...dated.map(x=>Math.floor(x.n)),...ep.map(x=>x.start)),max=chosen?chosen.end+1:Math.max(min+1,...dated.map(x=>Math.floor(x.n)+1),...ep.map(x=>x.end+1)),span=Math.max(1,max-min),width=Math.max(660,Math.min(4800,900*s.timeZoom)),px=n=>Math.max(0,Math.min(width-1,(n-min)/span*width)),ticks=Array.from({length:9},(_,i)=>min+span*i/8),visibleEpochs=ep.filter(e=>e.start<max&&e.end+1>min),lanes=[];dated.forEach(x=>{let l=lanes.findIndex(v=>px(x.n)-v>170);if(l<0)l=lanes.length;lanes[l]=px(x.n);x.lane=l;});const sel=(label,value,opts,fn)=>H('select',{'aria-label':label,value,onChange:ev=>fn(ev.target.value)},opts.map(([v,n])=>H('option',{key:v,value:v},n)));return H('div',{className:'view timeline-view'},H('div',{className:'view-heading'},H('div',null,H('div',{className:'eyebrow'},'ЛЕТОПИСЬ · '+c.name),H('h1',null,'История мира'),H('p',null,'Эпохи, события и собственное летоисчисление.')),!s.safe&&H('div',{style:{display:'flex',gap:5,flexWrap:'wrap'}},button('Календарь','calendar',()=>this.modal('calendar',{name:c.name,era:c.era,months:c.months.map(m=>m.name+': '+m.days).join('\n'),week:c.week.join(', ')}),'outline'),button('Эпоха','plus',()=>this.modal('epoch',{name:'',start:'0',end:'100',color:'#8b5cf6',description:'',secret:'no'}),'outline'),button('Событие','plus',()=>this.create('Событие'),'primary'))),H('div',{className:'view-toolbar',style:{flexWrap:'wrap'}},sel('Эпоха',s.timeEpoch,[['all','Все эпохи'],...ep.map(e=>[e.id,e.name])],v=>this.setState({timeEpoch:v})),sel('Вид',s.timeMode,[['line','Линия времени'],['list','Список событий'],['calendar','Календарь по месяцам']],v=>this.setState({timeMode:v})),sel('Тип события',s.timeKind,[['all','Все типы'],...model_1.kinds.map(k=>[k,k])],v=>this.setState({timeKind:v})),button('−','minus',()=>this.setState({timeZoom:Math.max(.5,s.timeZoom/1.4)}),'outline'),H('small',null,Math.round(s.timeZoom*100)+'%'),button('+','plus',()=>this.setState({timeZoom:Math.min(5,s.timeZoom*1.4)}),'outline')),H('div',{className:'db-scroll',style:{padding:16,flex:1,overflow:'auto'}},H('div',{style:{display:'flex',gap:8,flexWrap:'wrap',marginBottom:12}},ep.map(e=>H('button',{key:e.id,className:'btn outline',title:e.description,onClick:()=>this.setState({timeEpoch:s.timeEpoch===e.id?'all':e.id}),style:{borderColor:e.color,background:s.timeEpoch===e.id?e.color+'20':'white'}},e.name+' · '+e.start+'–'+e.end))),chosen&&H('div',{style:{padding:12,marginBottom:10,border:'1px solid var(--line)',borderLeft:'4px solid '+chosen.color,borderRadius:8}},H('strong',null,chosen.name),H('p',{style:{whiteSpace:'pre-wrap',marginTop:6}},chosen.description||'Описание эпохи пока не задано.'),!s.safe&&button('Редактировать','pencil',()=>this.modal('epoch',{...chosen,start:String(chosen.start),end:String(chosen.end),secret:chosen.secret?'yes':'no'}),'outline')),s.timeMode==='calendar'&&this.calendarGrid(),s.timeMode==='line'&&H('div',{style:{overflowX:'auto',border:'1px solid var(--line)',borderRadius:12,background:'var(--surface)',padding:20,marginBottom:15}},H('div',{style:{position:'relative',width:width+180,height:Math.max(130,100+visibleEpochs.length*29+lanes.length*76)}},H('div',{style:{position:'absolute',top:visibleEpochs.length*29+38,left:0,width,height:2,background:'#a78bfa'}}),ticks.map((n,i)=>H('div',{key:i,style:{position:'absolute',left:px(n),top:visibleEpochs.length*29+19,fontSize:10,color:'var(--muted)',transform:'translateX(-50%)',whiteSpace:'nowrap'}},Math.round(n))),visibleEpochs.map((e,i)=>H('button',{key:e.id,title:e.description,onClick:()=>this.setState({timeEpoch:e.id}),style:{position:'absolute',left:px(e.start),top:i*29,width:Math.max(12,px(e.end+1)-px(e.start)),height:24,background:e.color+'28',color:e.color,border:'1px solid '+e.color,borderRadius:5,overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis',textAlign:'left',padding:'2px 6px',fontSize:11}},e.name)),dated.map(({e,n,lane})=>H('div',{key:e.id,style:{position:'absolute',left:px(n),top:visibleEpochs.length*29+38}},H('div',{style:{width:1,height:20+lane*76,background:'#c4b5fd'}}),H('button',{className:'backlink',style:{position:'absolute',left:0,top:20+lane*76,width:160,minHeight:60,background:'white',padding:8},title:this.dateLabel(e),onClick:()=>this.open(e.id)},H('div',{style:{minWidth:0,textAlign:'left'}},H('small',null,this.dateLabel(e)),H('strong',{style:{whiteSpace:'normal'}},e.name))))))),H('h3',{style:{margin:'12px 0'}},'События · '+filtered.length),filtered.map(({e})=>H('div',{key:e.id,className:'backlink',style:{display:'flex',alignItems:'center',padding:10}},H('div',{className:'mini-icon'},H(icons_1.Icon,{name:model_1.icons[e.kind]})),H('button',{style:{flex:1,textAlign:'left',minWidth:0},onClick:()=>this.open(e.id)},H('small',null,this.dateLabel(e)+' · '+e.kind),H('strong',null,e.name)),!s.safe&&button('Дата','calendar',()=>this.editDate(e),'outline'))),!filtered.length&&H('p',{className:'muted'},'Укажите дату или сюжетную арку у карточки.')));}
    mapView() { if(this.world().id==="tarrus-canon-v1")return react_1.default.createElement(window.TarrusAtlas.View,{app:this,key:this.activeMap().id+":"+this.state.safe}); const w = this.world(), s = this.state; const map=this.activeMap();const atlas=this.atlasMaps();const pins = this.entities().filter(e => this.mapPin(e,map.id) && (s.mapFilter === 'all' || (s.mapFilter === 'city' ? e.kind === 'Локация' && e.fields['Тип'] === 'Город' : s.mapFilter === 'secret' ? (0, model_1.isHidden)(e) : e.kind === s.mapFilter))); const e = this.selected(); const chosen = map.image&&e&&this.mapPin(e,map.id)?e:undefined; return react_1.default.createElement("div", { className: "view map-view" },
        react_1.default.createElement("div", { className: "view-heading" },
            react_1.default.createElement("div", null,
                react_1.default.createElement("div", { className: "eyebrow" }, "\u0410\u0422\u041B\u0410\u0421 \u041C\u0418\u0420\u0410"),
                react_1.default.createElement("h1", null, map.name),
                react_1.default.createElement("p", null, "\u041E\u0442\u043C\u0435\u0447\u0430\u0439\u0442\u0435 \u043C\u0435\u0441\u0442\u0430, \u043A\u0432\u0435\u0441\u0442\u044B \u0438 \u0442\u043E\u0447\u043A\u0438 \u0438\u043D\u0442\u0435\u0440\u0435\u0441\u0430.")),
            !s.safe&&react_1.default.createElement('div',{style:{display:'flex',gap:5,flexWrap:'wrap'}},button('Вложенная карта','plus',()=>this.modal('atlas',{name:'',description:'',parent:map.id,anchor:chosen&&chosen.kind==='Локация'?chosen.id:'',secret:'no'}),'outline'),map.id&&button('Настройки','settings',()=>this.modal('atlas',{...map,secret:map.secret?'yes':'no'}),'outline'),button('Загрузить карту','upload',()=>this.mapInput&&this.mapInput.click(),'outline'),w.id==='tarrus-canon-v1'&&map.id&&map.image&&button('Сделать основной картой','map',()=>{if(window.confirm('Использовать эту подложку как основную локальную карту? Это не публикует изображение и не меняет канон.')){if(map.id===window.FableTarrus?.approvedMapId){this.updateWorld(w=>window.FableTarrus.approvedMap(w,true));}else this.saveMapImage('',map.image);this.openMap('');}},'outline'))),
        react_1.default.createElement("div", { className: "view-toolbar",style:{flexWrap:'wrap'} },react_1.default.createElement('select',{'aria-label':'Карта атласа',value:map.id,onChange:ev=>this.openMap(ev.target.value)},react_1.default.createElement('option',{value:''},'Карта мира'),atlas.map(m=>react_1.default.createElement('option',{key:m.id,value:m.id},(m.parent?'↳ ':'')+m.name))),map.id&&button('Вверх','chevron-up',()=>this.openMap(map.parent),'outline'),
            react_1.default.createElement("select", { "aria-label": "\u0421\u043B\u043E\u0439 \u043A\u0430\u0440\u0442\u044B", value: s.mapFilter, onChange: ev => this.setState({ mapFilter: ev.target.value }) },
                react_1.default.createElement("option", { value: "all" }, "\u0412\u0441\u0435 \u0441\u043B\u043E\u0438"),
                react_1.default.createElement("option", { value: "city" }, "\u0413\u043E\u0440\u043E\u0434\u0430"),
                react_1.default.createElement("option", null, "\u041B\u043E\u043A\u0430\u0446\u0438\u044F"),
                react_1.default.createElement("option", null, "\u041A\u0432\u0435\u0441\u0442"),
                !s.safe && react_1.default.createElement("option", { value: "secret" }, "\u0421\u0435\u043A\u0440\u0435\u0442\u043D\u044B\u0435")),
            !s.safe && button(s.mapAdd ? 'Отменить' : 'Добавить пин', s.mapAdd ? 'x' : 'map-pin', () => this.setState({ mapAdd: !s.mapAdd }), s.mapAdd ? 'primary' : 'outline'),
            react_1.default.createElement("div", { className: "toolbar-spacer" }),
            iconButton('Уменьшить', 'minus', () => this.setState({ mapZoom: Math.max(.4, s.mapZoom / 1.2) })),
            react_1.default.createElement("span", { className: "zoom-label" },
                Math.round(s.mapZoom * 100),
                "%"),
            iconButton('Увеличить', 'plus', () => this.setState({ mapZoom: Math.min(5, s.mapZoom * 1.2) })),
            iconButton('Сбросить вид', 'maximize', () => this.setState({ mapZoom: 1, mapPan: { x: 0, y: 0 } }))),
        react_1.default.createElement("div", { className: 'map-canvas ' + (s.mapAdd ? 'placing' : ''), onWheel: ev => this.setState({ mapZoom: Math.max(.4, Math.min(5, s.mapZoom * (ev.deltaY > 0 ? .9 : 1.1))) }), onMouseDown: ev => { if (s.mapAdd || ev.target.closest('button'))
                return; this.mapDrag = { x: ev.clientX, y: ev.clientY, pan: s.mapPan }; ev.preventDefault(); }, onMouseMove: ev => { if (this.mapDrag)
                this.setState({ mapPan: { x: this.mapDrag.pan.x + ev.clientX - this.mapDrag.x, y: this.mapDrag.pan.y + ev.clientY - this.mapDrag.y } }); }, onMouseUp: () => this.mapDrag = null, onMouseLeave: () => this.mapDrag = null, onTouchStart: ev => { if (!s.mapAdd && !ev.target.closest('button')) {
                const t = ev.touches[0];
                this.mapDrag = { x: t.clientX, y: t.clientY, pan: s.mapPan };
            } }, onTouchMove: ev => { if (this.mapDrag) {
                const t = ev.touches[0];
                this.setState({ mapPan: { x: this.mapDrag.pan.x + t.clientX - this.mapDrag.x, y: this.mapDrag.pan.y + t.clientY - this.mapDrag.y } });
            } }, onTouchEnd: () => this.mapDrag = null },
            map.image ? react_1.default.createElement("div", { className: "map-image-wrap", style: { transform: `translate(${s.mapPan.x}px,${s.mapPan.y}px) scale(${s.mapZoom})` }, onClick: ev => { if (s.safe || !s.mapAdd || !this.mapImage)
                    return; const r = this.mapImage.getBoundingClientRect(); const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height; if (x >= 0 && x <= 1 && y >= 0 && y <= 1)
                    this.modal('pin', { x, y,mapId:map.id,id:chosen?chosen.id:'' }); } },
                react_1.default.createElement("img", { draggable: false, ref: r => this.mapImage = r, src: map.image }),
                pins.map(p => react_1.default.createElement("button", { key: p.id, title: p.name, className: 'map-pin ' + (p.kind === 'Квест' ? 'orange' : '') + ((chosen === null || chosen === void 0 ? void 0 : chosen.id) === p.id ? ' selected' : ''), style: { left: (this.mapPin(p,map.id).x * 100) + '%', top: (this.mapPin(p,map.id).y * 100) + '%' }, onClick: ev => { ev.stopPropagation(); this.select(p.id); } },
                    react_1.default.createElement(icons_1.Icon, { name: model_1.icons[p.kind], size: 18 }),
                    react_1.default.createElement("span", null, p.name)))) : react_1.default.createElement("div", { className: "empty-state" },
                react_1.default.createElement(icons_1.Icon, { name: "map", size: 38 }),
                react_1.default.createElement("h2", null, "\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u043A\u0430\u0440\u0442\u0443 \u043C\u0438\u0440\u0430"),
                react_1.default.createElement("p", null, w.id==='tarrus-canon-v1'?'Утверждена карта А. Импортируйте мастерский пакет в разделе «Данные» — карта и 13 подписанных географических объектов появятся автоматически. Либо загрузите карту из файла.':'Любое изображение, план города или карта Minecraft.'),
                !s.safe && button('Выбрать изображение', 'upload', () => { var _a; return (_a = this.mapInput) === null || _a === void 0 ? void 0 : _a.click(); }, 'primary')),
            chosen && react_1.default.createElement("div", { className: "map-detail" },
                react_1.default.createElement("div", { className: "section-heading" },
                    react_1.default.createElement("strong", null, chosen.name),
                    iconButton('Закрыть карточку', 'x', () => (0, store_1.change)(d => ({ ...d, selected: '' })))),
                react_1.default.createElement("p", null, chosen.summary),
                chosen.fields.X && react_1.default.createElement("code", null,
                    chosen.fields.X,
                    ", ",
                    chosen.fields.Y,
                    ", ",
                    chosen.fields.Z),
                react_1.default.createElement("small", null, "\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u043A\u0432\u0435\u0441\u0442\u044B"),
                this.entities().filter(q => q.kind === 'Квест' && q.fields['Локация'] === chosen.name && q.status === 'Активен').map(q => react_1.default.createElement("button", { className: "wiki-link orange", key: q.id, onClick: () => this.open(q.id) }, q.name)),
                button('Открыть карточку', 'arrow-up-right', () => this.open(chosen.id), 'outline'),atlas.filter(m=>m.parent===map.id&&m.anchor===chosen.id).map(m=>button('Открыть карту: '+m.name,'map',()=>this.openMap(m.id),'outline')),!s.safe && button('Убрать пин', 'trash-2', () => this.removeMapPin(chosen,map.id), 'subtle'))),
        react_1.default.createElement("div", { className: "view-footer" },
            pins.length,
            " \u043C\u0430\u0440\u043A\u0435\u0440\u043E\u0432 ",
            react_1.default.createElement("span", null, s.mapAdd ? 'Кликните по карте, чтобы поставить пин' : 'Колесо — масштаб · перетаскивание — панорама'))); }
    tarrusTimeline(){const H=react_1.default.createElement,ep=this.epochs(),picked=ep.find(e=>e.id===this.state.timeEpoch)||ep[0],article=picked&&this.world().entities.find(e=>e.tarrusKey===picked.tarrusKey);return H('div',{className:'view timeline-view'},H('div',{className:'view-heading'},H('div',null,H('div',{className:'eyebrow'},'ТАРРУС · ПУБЛИЧНЫЙ КАНОН'),H('h1',null,'Линия эпох'),H('p',null,'Порядок и датировки из действующей энциклопедии; расстояния условны.'))),H('div',{className:'db-scroll',style:{padding:16,overflow:'auto',flex:1}},H('div',{style:{display:'flex',gap:8,overflowX:'auto',padding:'10px 0 18px'}},ep.map(e=>H('button',{key:e.id,title:e.description,onMouseEnter:()=>this.setState({timeEpoch:e.id}),onClick:()=>this.setState({timeEpoch:e.id}),className:'btn '+(picked?.id===e.id?'primary':'outline'),style:{minWidth:145,flex:'0 0 145px',display:'block',textAlign:'left',whiteSpace:'normal',minHeight:70}},H('strong',null,e.name),H('small',{style:{display:'block',marginTop:6,color:'inherit'}},e.sourceDateLabel||'Порядковая веха')))),picked&&this.campCard(H('h2',null,picked.name),H('p',{className:'muted'},picked.sourceDateLabel||''),H('p',{style:{margin:'12px 0',whiteSpace:'pre-wrap'}},article?.summary??picked.description),article&&button('Открыть статью','book-open',()=>this.open(article.id),'outline'),!this.state.safe&&article&&button('Редактировать описание','pencil',()=>this.modal('tarrusEpoch',{id:picked.id,description:article.summary}),'primary')),!this.state.safe&&this.campCard(H('p',null,'Правки исходных публичных полей сразу видны в Таррусе в этом браузере. Для всех игроков используйте публикацию в разделе «Данные». Новые мастерские заметки не синхронизируются.'),button('Синхронизация','link',()=>this.setState({tab:'data'}),'outline')),H('a',{href:'https://thwwins96.github.io/tarrus-crown-of-the-jailer/#history',target:'_blank',rel:'noopener noreferrer',className:'btn outline'},'Открыть историю Тарруса')));}
    timeline() {return this.world().id==='tarrus-canon-v1'?this.tarrusTimeline():this.worldTimeline();}
    legacyTimeline() { const es = this.filtered().filter(e => e.date || e.arc).sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999')); const groups = Array.from(new Set(es.map(e => e.arc || 'Без арки'))); return react_1.default.createElement("div", { className: "view timeline-view" },
        react_1.default.createElement("div", { className: "view-heading" },
            react_1.default.createElement("div", null,
                react_1.default.createElement("div", { className: "eyebrow" }, "\u041B\u0415\u0422\u041E\u041F\u0418\u0421\u042C"),
                react_1.default.createElement("h1", null, "\u0425\u0440\u043E\u043D\u043E\u043B\u043E\u0433\u0438\u044F"),
                react_1.default.createElement("p", null, "\u041F\u0440\u043E\u0441\u043B\u0435\u0434\u0438\u0442\u0435 \u0440\u0430\u0437\u0432\u0438\u0442\u0438\u0435 \u0438\u0441\u0442\u043E\u0440\u0438\u0438 \u043F\u043E \u0434\u0430\u0442\u0430\u043C \u0438 \u0441\u044E\u0436\u0435\u0442\u043D\u044B\u043C \u0430\u0440\u043A\u0430\u043C.")),
            !this.state.safe && button('Событие', 'plus', () => this.create('Событие'), 'primary')),
        react_1.default.createElement("div", { className: "timeline-content" }, groups.length ? groups.map(g => react_1.default.createElement("section", { key: g, className: "timeline-group" },
            react_1.default.createElement("h3", null,
                react_1.default.createElement("span", { className: "timeline-arc-dot" }),
                g),
            es.filter(e => (e.arc || 'Без арки') === g).map(e => react_1.default.createElement("button", { key: e.id, className: "timeline-item", onClick: () => this.open(e.id) },
                react_1.default.createElement("span", { className: "timeline-date" }, e.date || 'Без даты'),
                react_1.default.createElement("span", { className: 'timeline-dot ' + (e.priority === 'Основной' ? 'orange' : '') }),
                react_1.default.createElement("div", { className: "timeline-card" },
                    react_1.default.createElement("div", { className: "mini-icon" },
                        react_1.default.createElement(icons_1.Icon, { name: model_1.icons[e.kind] })),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("strong", null, e.name),
                        react_1.default.createElement("p", null, e.summary),
                        react_1.default.createElement("span", { className: "pill purple" }, e.status)),
                    react_1.default.createElement(icons_1.Icon, { name: "arrow-up-right", size: 16 })))))) : react_1.default.createElement("div", { className: "empty-state" },
            react_1.default.createElement(icons_1.Icon, { name: "calendar", size: 35 }),
            react_1.default.createElement("h2", null, "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0441\u043E\u0431\u044B\u0442\u0438\u0439"),
            react_1.default.createElement("p", null, "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0434\u0430\u0442\u0443 \u0438\u043B\u0438 \u0430\u0440\u043A\u0443 \u0443 \u043B\u044E\u0431\u043E\u0439 \u0441\u0443\u0449\u043D\u043E\u0441\u0442\u0438.")))); }
    table() { const s = this.state, es = this.filtered().slice().sort((a,b)=>(s.sort==='date'?((this.dateNumber(a)??1e9)-(this.dateNumber(b)??1e9)):String(a[s.sort]||'').localeCompare(String(b[s.sort]||''),'ru'))*s.sortDir); const cols = [['name', 'Название'], ['kind', 'Тип'], ['status', 'Статус'], ['priority', 'Приоритет'], ['tags', 'Теги'], ['date', 'Дата']]; return react_1.default.createElement("div", { className: "view database-view" },
        react_1.default.createElement("div", { className: "view-heading" },
            react_1.default.createElement("div", null,
                react_1.default.createElement("div", { className: "eyebrow" }, "\u0411\u0418\u0411\u041B\u0418\u041E\u0422\u0415\u041A\u0410 \u0421\u0423\u0429\u041D\u041E\u0421\u0422\u0415\u0419"),
                react_1.default.createElement("h1", null, "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445"),
                react_1.default.createElement("p", null, "\u0412\u0441\u0435 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044B \u043C\u0438\u0440\u0430 \u0432 \u043E\u0434\u043D\u043E\u043C \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u043E\u043C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0435.")),
            !s.safe && button('Создать', 'plus', () => this.create(), 'primary')),
        react_1.default.createElement("div", { className: "view-toolbar" },
            react_1.default.createElement(icons_1.Icon, { name: "search" }),
            react_1.default.createElement("input", { placeholder: "\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0431\u0430\u0437\u0435\u2026", value: s.search, onChange: ev => this.setState({ search: ev.target.value }) }),
            react_1.default.createElement("select", { value: s.filter, onChange: ev => this.setState({ filter: ev.target.value }) },
                react_1.default.createElement("option", { value: "all" }, "\u0412\u0441\u0435 \u0442\u0438\u043F\u044B"),
                model_1.kinds.map(k => react_1.default.createElement("option", { key: k }, k))),
            react_1.default.createElement("select", { value: s.statusFilter, onChange: ev => this.setState({ statusFilter: ev.target.value }) },
                react_1.default.createElement("option", { value: "all" }, "\u0412\u0441\u0435 \u0441\u0442\u0430\u0442\u0443\u0441\u044B"),
                Array.from(new Set(this.entities().map(e => e.status))).map(x => react_1.default.createElement("option", { key: x }, x))),
            react_1.default.createElement("div", { className: "toolbar-spacer" }),
            react_1.default.createElement("span", null,
                es.length,
                " \u0437\u0430\u043F\u0438\u0441\u0435\u0439")),
        react_1.default.createElement("div", { className: "db-scroll" },
            react_1.default.createElement("table", { className: "db-table" },
                react_1.default.createElement("thead", null,
                    react_1.default.createElement("tr", null, cols.map(([k, l]) => react_1.default.createElement("th", { key: k },
                        react_1.default.createElement("button", { onClick: () => this.setState({ sort: k, sortDir: s.sort === k ? -s.sortDir : 1 }) },
                            l,
                            s.sort === k && react_1.default.createElement(icons_1.Icon, { name: s.sortDir === 1 ? 'chevron-up' : 'chevron-down', size: 13 })))))),
                react_1.default.createElement("tbody", null, es.map(e => react_1.default.createElement("tr", { key: e.id, onClick: () => this.open(e.id) },
                    react_1.default.createElement("td", null,
                        react_1.default.createElement(icons_1.Icon, { name: model_1.icons[e.kind] }),
                        react_1.default.createElement("strong", null, e.name)),
                    react_1.default.createElement("td", null,
                        react_1.default.createElement("span", { className: "pill purple" }, e.kind)),
                    react_1.default.createElement("td", null, e.status),
                    react_1.default.createElement("td", null, e.priority && react_1.default.createElement("span", { className: 'pill ' + (e.priority === 'Основной' ? 'orange' : 'neutral') }, e.priority)),
                    react_1.default.createElement("td", null, e.tags),
                    react_1.default.createElement("td", { className: "mono" }, this.eventDate(e)?this.dateLabel(e):'—'))))),
            !es.length && react_1.default.createElement("div", { className: "empty-state" },
                react_1.default.createElement("p", null, "\u041D\u0435\u0442 \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0445 \u0437\u0430\u043F\u0438\u0441\u0435\u0439.")))); }
    modalView() {
        const s = this.state, f = s.form, m = s.modal, w = this.world();
        if (!m)
            return null;
        const close = () => this.setState({ modal: '' });
        if (m === 'print')
            return react_1.default.createElement("div", { className: "modal-overlay" },
                react_1.default.createElement("div", { className: "modal print-modal" },
                    react_1.default.createElement("div", { className: "modal-head" },
                        react_1.default.createElement("h2", null,
                            "\u041B\u043E\u0440\u0431\u0443\u043A \u00B7 ",
                            w.name),
                        iconButton('Закрыть', 'x', close)),
                    react_1.default.createElement("div", { className: "print-actions" }, button('Печать / сохранить PDF', 'printer', () => window.print(), 'primary')),
                    react_1.default.createElement("div", { className: "print-content" },
                        react_1.default.createElement("h1", null, w.name),
                        react_1.default.createElement("p", null, w.description),
                        this.entities().map(e => react_1.default.createElement("section", { key: e.id },
                            react_1.default.createElement("h2", null, e.name),
                            react_1.default.createElement("p", null,
                                e.kind,
                                " \u00B7 ",
                                e.status),
                            react_1.default.createElement("p", null, e.summary),
                            e.blocks.filter(b => !s.safe || b.type !== 'secret').map(b => react_1.default.createElement("div", { key: b.id, className: 'print-block ' + b.type },
                                b.type === 'secret' ? 'Секрет мастера: ' : b.type === 'read' ? 'Для игроков: ' : '',
                                this.rich(b.text))),
                            e.tasks.map(t => react_1.default.createElement("p", { key: t.id },
                                t.done ? '☑' : '☐',
                                " ",
                                t.text)))))));
        if (m === 'image')
            return react_1.default.createElement("div", { className: "modal-overlay", onClick: close },
                react_1.default.createElement("div", { className: "image-modal" },
                    react_1.default.createElement("img", { src: f.src })));
        const titles = { create: 'Новая сущность', world: 'Создать мир', clean: 'Создать чистый мир', folder: 'Новая папка', field: 'Кастомный атрибут', template:'Сохранить шаблон',tarrusEpoch:'Описание эпохи · Таррус',calendar:'Календарь мира',worldDate:'Дата мира',epoch:'Эпоха',atlas:'Карта атласа', edge: f.id ? 'Редактировать связь' : 'Новая связь', pin: 'Поставить пин', confirm: f.title, settings: 'Настройки мира' };
        const input = (label, key, placeholder = '') => react_1.default.createElement("label", { className: "modal-field" },
            react_1.default.createElement("span", null, label),
            react_1.default.createElement("input", { autoFocus: key === 'name', value: f[key] || '', placeholder: placeholder, onChange: ev => this.form({ [key]: ev.target.value }) }));
        const select = (label, key, options) => react_1.default.createElement("label", { className: "modal-field" },
            react_1.default.createElement("span", null, label),
            react_1.default.createElement("select", { value: f[key] || '', onChange: ev => this.form({ [key]: ev.target.value }) }, options.map(([v, l]) => react_1.default.createElement("option", { key: v, value: v }, l))));
        const opts = [['', 'Выберите сущность'], ...w.entities.filter(e=>!f.relation||['Персонаж','Фракция'].includes(e.kind)).map(e => [e.id, e.name])];
        const folders = [['', 'Без папки'], ...w.folders.map(x => [x.id, x.name])];
        const submit = () => { var _a, _b, _c; if (m === 'create')
            return this.newEntity(); if (m === 'world' || m === 'clean')
            return this.addWorld(m === 'clean'); if (m === 'confirm') {
            f.action();
            close();
            return;
        } if (m === 'folder') {
            if (!((_a = f.name) === null || _a === void 0 ? void 0 : _a.trim()))
                return;
            this.patchWorld({ folders: [...w.folders, { id: (0, model_1.uid)(), name: f.name.trim(), parent: f.parent || '' }] });
        } if (m === 'field') {
            const e = w.entities.find(x => x.id === f.id);
            if (!e || !((_b = f.name) === null || _b === void 0 ? void 0 : _b.trim()))
                return;
            if(f.original&&f.original!==f.name.trim())return this.notify('Имя существующего поля нельзя менять здесь');if(!f.original&&Object.prototype.hasOwnProperty.call(e.fields,f.name.trim()))return this.notify('Такое поле уже существует');if(!this.setField(e,f.name.trim(),f.fieldType||'text',f.value,f.options))return this.notify('Проверьте значение свойства');
        } if(m==='template'){const e=w.entities.find(x=>x.id===f.id);if(!e||!this.saveTemplate(e,f.name))return this.notify('Введите название шаблона');this.notify('Шаблон сохранён');} if (m === 'edge') {
            if (!f.source || !f.target || f.source === f.target)
                return this.notify('Выберите две разные сущности');
            const edge = { id: f.id || (0, model_1.uid)(), source: f.source, target: f.target, label: f.label || '', type: f.type || 'normal',color:/^#[0-9a-f]{6}$/i.test(f.color||'')?f.color:undefined,lineStyle:['straight','dashed','curve'].includes(f.lineStyle)?f.lineStyle:'curve',width:Math.max(1,Math.min(5,Number(f.width)||1.8)) };
            this.patchWorld({ edges: f.id ? w.edges.map(x => x.id === f.id ? edge : x) : [...w.edges, edge] });
        } if(m==='tarrusEpoch'){if(!this.saveEpoch(f))return;}if(m==='calendar'){if(!this.saveCalendar(f))return;}if(m==='worldDate'){if(!this.setWorldDate(f))return;}if(m==='epoch'){if(!this.saveEpoch(f))return;}if(m==='atlas'){if(!this.saveAtlasMap(f))return this.notify('Проверьте название карты');} if (m === 'pin') {
            if (!f.id)
                return this.notify('Выберите сущность');
            if(!this.saveMapPin(f.id,f.x,f.y,f.mapId||''))return this.notify('Не удалось сохранить пин');
            this.setState({ mapAdd: false });
            this.select(f.id);
        } if (m === 'settings') {
            if (!((_c = f.name) === null || _c === void 0 ? void 0 : _c.trim()))
                return;
            this.patchWorld({ name: f.name.trim(), description: f.description || '' });
        } close(); };
        return react_1.default.createElement("div", { className: "modal-overlay", onMouseDown: ev => { if (ev.target === ev.currentTarget)
                close(); } },
            react_1.default.createElement("form", { className: "modal", onSubmit: ev => { ev.preventDefault(); submit(); } },
                react_1.default.createElement("div", { className: "modal-head" },
                    react_1.default.createElement("h2", null, titles[m]),
                    iconButton('Закрыть', 'x', close)),
                react_1.default.createElement("div", { className: "modal-body" },
                    m === 'create' && react_1.default.createElement(react_1.default.Fragment, null,
                        input('Название', 'name', 'Например, Пепельный город'),
                        select('Тип', 'kind', model_1.kinds.map(k => [k, k])),select('Шаблон','template',[['','Пустая статья'],...this.templates().filter(t=>t.kind===f.kind).map(t=>[t.id,t.name])]),
                        select('Папка', 'folder', folders)),
                    (m === 'world' || m === 'clean') && react_1.default.createElement(react_1.default.Fragment, null,
                        m === 'clean' && react_1.default.createElement("div", { className: "notice" }, "\u0414\u0435\u043C\u043E\u043D\u0441\u0442\u0440\u0430\u0446\u0438\u043E\u043D\u043D\u044B\u0439 \u043C\u0438\u0440 \u0431\u0443\u0434\u0435\u0442 \u0443\u0434\u0430\u043B\u0451\u043D. \u0414\u0440\u0443\u0433\u0438\u0435 \u043C\u0438\u0440\u044B \u043D\u0435 \u0438\u0437\u043C\u0435\u043D\u044F\u0442\u0441\u044F."),
                        input('Название мира', 'name', 'Мой новый мир')),
                    m === 'folder' && react_1.default.createElement(react_1.default.Fragment, null,
                        input('Название папки', 'name'),
                        select('Родительская папка', 'parent', folders)),
                    m === 'field' && react_1.default.createElement(react_1.default.Fragment, null,
                        input('Название поля', 'name'),select('Тип свойства','fieldType',wikiTypes),f.fieldType==='select'&&input('Варианты через запятую','options'),f.fieldType==='relation'?select('Связанная карточка','value',opts.filter(([id])=>id!==f.id)):f.fieldType==='checkbox'?select('Значение','value',[['','Нет'],['false','Нет'],['true','Да']]):input('Значение', 'value')),m==='template'&&react_1.default.createElement(react_1.default.Fragment,null,input('Название шаблона','name'),react_1.default.createElement('p',{className:'muted'},'Сохраняется структура блоков, заголовки и типы свойств. Тексты, секретные блоки и значения свойств не копируются.')),
                    m === 'edge' && react_1.default.createElement(react_1.default.Fragment, null,
                        select('Источник', 'source', opts),
                        select('Цель', 'target', opts),
                        input('Подпись', 'label', 'Открывает портал…'),
                        select('Тип связи', 'type', [['normal', 'Логическая'], ['cause', 'Причина'], ['effect', 'Последствие'], ['belongs', 'Принадлежность'], ['conflict', 'Конфликт'], ['dependency', 'Зависимость'], ['choice', 'Выбор'], ['secret', 'Скрытая'],['ally','Союз'],['enemy','Вражда'],['family','Родство'],['member','Членство'],['mentor','Наставничество'],['friendship','Дружба']]), input('Цвет (#RRGGBB, пусто — по типу)', 'color'), select('Стиль линии','lineStyle',[['','Кривая (по умолчанию)'],['curve','Кривая'],['straight','Прямая'],['dashed','Пунктир']]), input('Толщина (1–5)','width')),
                    m==='tarrusEpoch'&&react_1.default.createElement(react_1.default.Fragment,null,react_1.default.createElement('p',{className:'muted'},'Это исходное публичное описание. Изменение видно локально сразу; публикация для всех выполняется отдельно.'),react_1.default.createElement('textarea',{rows:9,value:f.description||'',onChange:ev=>this.form({description:ev.target.value}),style:{border:'1px solid var(--line)',borderRadius:6,padding:8,width:'100%'}})),
                    m==='calendar'&&react_1.default.createElement(react_1.default.Fragment,null,input('Название','name'),input('Обозначение эры','era'),react_1.default.createElement('label',{className:'modal-field'},react_1.default.createElement('span',null,'Месяцы: название, двоеточие, число дней (каждый с новой строки)'),react_1.default.createElement('textarea',{rows:9,value:f.months||'',onChange:ev=>this.form({months:ev.target.value}),style:{border:'1px solid var(--line)',borderRadius:6,padding:8}})),input('Дни недели через запятую','week')),
                    m==='worldDate'&&react_1.default.createElement(react_1.default.Fragment,null,input('Год (может быть отрицательным; пусто — удалить дату)','year'),select('Месяц','month',this.calendar().months.map((m,i)=>[String(i+1),m.name+' ('+m.days+' дн.)'])),input('День','day')),
                    m==='epoch'&&react_1.default.createElement(react_1.default.Fragment,null,input('Название эпохи','name'),input('Начальный год','start'),input('Последний год','end'),input('Цвет #RRGGBB','color'),react_1.default.createElement('label',{className:'modal-field'},react_1.default.createElement('span',null,'Описание'),react_1.default.createElement('textarea',{rows:5,value:f.description||'',onChange:ev=>this.form({description:ev.target.value}),style:{border:'1px solid var(--line)',borderRadius:6,padding:8}})),select('Видимость','secret',[['no','Обычная'],['yes','Секрет мастера']])),
                    m==='atlas'&&react_1.default.createElement(react_1.default.Fragment,null,input('Название карты','name'),input('Описание','description'),select('Связать с локацией на родительской карте','anchor',[['','Без привязки'],...w.entities.filter(e=>e.kind==='Локация').map(e=>[e.id,e.name])]),select('Видимость','secret',[['no','Обычная'],['yes','Секрет мастера']])),
                    m === 'pin' && select('Карточка', 'id', opts.filter(([id]) => !id || ['Квест', 'Локация'].includes(w.entities.find(e => e.id === id).kind))),
                    m === 'confirm' && react_1.default.createElement("p", null, f.description),
                    m === 'settings' && react_1.default.createElement(react_1.default.Fragment, null,
                        input('Название', 'name'),
                        input('Описание', 'description'))),
                react_1.default.createElement("div", { className: "modal-foot" },
                    m === 'edge' && f.id && react_1.default.createElement("button", { type: "button", className: "btn danger", onClick: () => { this.patchWorld({ edges: w.edges.filter(x => x.id !== f.id) }); close(); } }, "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u0432\u044F\u0437\u044C"),
                    react_1.default.createElement("div", { className: "toolbar-spacer" }),
                    react_1.default.createElement("button", { type: "button", className: "btn outline", onClick: close }, "\u041E\u0442\u043C\u0435\u043D\u0430"),
                    react_1.default.createElement("button", { type: "submit", className: "btn primary" }, m === 'confirm' ? 'Удалить' : m === 'create' || m === 'world' || m === 'folder' || m === 'clean' ? 'Создать' : 'Сохранить'))));
    }
    palette(){const H=react_1.default.createElement,s=this.state,results=this.findArticles(s.paletteQuery,s.paletteScope,s.paletteKind);return H('div',{className:'modal-overlay',onMouseDown:ev=>{if(ev.target===ev.currentTarget)this.setState({palette:false})}},H('div',{className:'palette'},H('div',{className:'palette-input'},H(icons_1.Icon,{name:'search',size:22}),H('input',{autoFocus:true,placeholder:'Найти статью, тег, текст…',value:s.paletteQuery,onChange:ev=>this.setState({paletteQuery:ev.target.value}),onKeyDown:ev=>{if(ev.key==='Enter'&&results[0])this.openArticle(results[0].w.id,results[0].e.id)}}),H('kbd',null,'Esc')),H('div',{style:{display:'flex',gap:8,padding:8}},H('select',{'aria-label':'Тип статьи',value:s.paletteKind,onChange:ev=>this.setState({paletteKind:ev.target.value})},H('option',{value:'all'},'Все типы'),model_1.kinds.map(k=>H('option',{key:k,value:k},k))),!s.safe&&H('select',{'aria-label':'Область поиска',value:s.paletteScope,onChange:ev=>this.setState({paletteScope:ev.target.value})},H('option',{value:'world'},'Текущий мир'),H('option',{value:'all'},'Все миры'))),H('div',{className:'palette-results'},H('div',{className:'menu-caption'},'СТАТЬИ · '+results.length),results.slice(0,50).map(({e,w,snippet})=>H('button',{key:w.id+'-'+e.id,onClick:()=>this.openArticle(w.id,e.id)},H('div',{className:'mini-icon'},H(icons_1.Icon,{name:model_1.icons[e.kind]})),H('div',{style:{minWidth:0,flex:1}},H('strong',null,e.name),H('small',null,e.kind+' · '+w.name),H('small',{style:{display:'block',whiteSpace:'normal',color:'var(--muted)'}},snippet)),H(icons_1.Icon,{name:'arrow-up-right',size:15}))),!results.length&&H('p',{className:'muted'},'Ничего не найдено.'),H('div',{className:'menu-caption'},'КОМАНДЫ'),tabs.filter(t=>(!s.safe||t[0]!=='sessions')&&t[2].toLowerCase().includes(s.paletteQuery.toLowerCase())).map(([id,ic,l])=>H('button',{key:id,onClick:()=>this.setState({tab:id,palette:false})},H(icons_1.Icon,{name:ic}),l)),!s.safe&&H('button',{onClick:()=>this.create()},H(icons_1.Icon,{name:'plus'}),'Создать статью'))));}
    render() {
        const s = this.state, w = this.world();
        return react_1.default.createElement("div", { className: 'workspace ' + (s.zen ? 'zen' : '') + (s.sidebar && !s.zen ? ' has-sidebar' : '') + (s.inspector && !s.zen && s.tab!=='sessions' && s.tab!=='relations' ? ' has-inspector' : '') },
            s.sidebar && !s.zen && this.sidebar(),
            react_1.default.createElement("main", { className: "main" },
                this.header(),
                w.demo && !s.safe && react_1.default.createElement("div", { className: "demo-banner" },
                    react_1.default.createElement("div", { className: "demo-icon" },
                        react_1.default.createElement(icons_1.Icon, { name: "sparkles", size: 16 })),
                    react_1.default.createElement("div", null,
                        react_1.default.createElement("strong", null, "\u0412\u044B \u0432 \u0434\u0435\u043C\u043E\u043D\u0441\u0442\u0440\u0430\u0446\u0438\u043E\u043D\u043D\u043E\u043C \u043C\u0438\u0440\u0435"),
                        react_1.default.createElement("span", null, " \u0418\u0441\u0441\u043B\u0435\u0434\u0443\u0439\u0442\u0435 \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u043E\u0441\u0442\u0438 Fable \u0438\u043B\u0438 \u043D\u0430\u0447\u043D\u0438\u0442\u0435 \u0441 \u0447\u0438\u0441\u0442\u043E\u0433\u043E \u043B\u0438\u0441\u0442\u0430.")),
                    react_1.default.createElement("button", { onClick: () => this.modal('clean', { name: '' }) },
                        "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0447\u0438\u0441\u0442\u044B\u0439 \u043C\u0438\u0440 ",
                        react_1.default.createElement(icons_1.Icon, { name: "arrow-right", size: 14 }))),
                s.safe && react_1.default.createElement("div", { className: "safe-banner" },
                    react_1.default.createElement(icons_1.Icon, { name: "eye-off", size: 15 }),
                    " \u0420\u0435\u0436\u0438\u043C \u0438\u0433\u0440\u043E\u043A\u0430: \u0441\u0435\u043A\u0440\u0435\u0442\u043D\u044B\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438, \u0431\u043B\u043E\u043A\u0438 \u0438 \u0441\u0432\u044F\u0437\u0438 \u0441\u043A\u0440\u044B\u0442\u044B."),
                s.tab === 'wiki' ? this.wiki() : s.tab === 'doc' ? this.doc() : s.tab === 'graph' ? this.graph() : s.tab === 'map' ? this.mapView() : s.tab === 'timeline' ? this.timeline() : s.tab==='relations'?react_1.default.createElement(window.FableRelations.View,{key:w.id+':'+s.safe,world:w,safe:s.safe,onSave:atlas=>{if(!this.state.safe&&this.world().id===w.id)this.patchWorld({relationshipAtlas:atlas});},onNative:id=>this.edgeModal(id)}):s.tab==='campaign'?this.campaign():s.tab==='sessions'?(s.safe?react_1.default.createElement('div',{className:'view'},'Планы сессий недоступны в режиме игрока.'):react_1.default.createElement(window.FableSessionBoard.View)):s.tab==='data'?this.dataView():this.table()),
            s.inspector && !s.zen && s.tab!=='sessions' && s.tab!=='relations' && this.inspector(),
            react_1.default.createElement("input", { hidden: true, type: "file", accept: ".json,application/json", ref: r => this.fileInput = r, onChange: ev => { var _a; const f = (_a = ev.target.files) === null || _a === void 0 ? void 0 : _a[0]; if (f)
                    this.importWorld(f); ev.target.value = ''; } }),
            react_1.default.createElement("input", { hidden: true, type: "file", accept: "image/*", ref: r => this.mapInput = r, onChange: async (ev) => { var _a; const f = (_a = ev.target.files) === null || _a === void 0 ? void 0 : _a[0]; if (f)
                    try {
                        const wid=this.world().id,mid=this.activeMap().id;if(f.size>2*1024*1024){this.notify('Карта должна быть до 2 МБ');return;}const src=await imageFile(f);if(this.world().id!==wid||this.state.safe)return;if(!this.saveMapImage(mid,src))return;
                        this.setState({ mapZoom: 1, mapPan: { x: 0, y: 0 } });
                        this.notify('Карта загружена');
                    }
                    catch (err) {
                        this.notify(err.message);
                    } } }),
            s.palette && this.palette(),
            this.modalView(),
            s.toast && react_1.default.createElement("div", { className: "toast" },
                react_1.default.createElement(icons_1.Icon, { name: "info", size: 18 }),
                s.toast));
    }
}
exports.App = App;

},"zustand/vanilla":function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createStore = createStore;
function createStore(init) { let data = init(); const subs = new Set(); return { getState: () => data, setState: (next, _replace) => { data = next; subs.forEach(fn => fn(data)); }, subscribe: (fn) => { subs.add(fn); return () => subs.delete(fn); } }; }

}};const cache={};function require(n){if(n==='react')return window.React;if(cache[n])return cache[n].exports;if(!modules[n])throw Error('Unknown module '+n);const m=cache[n]={exports:{}};modules[n](require,m,m.exports);return m.exports;}React.Fragment=React.Fragment||function Fragment(p){return Array.isArray(p.children)?p.children.map((c,i)=>React.isValidElement(c)?React.cloneElement(c,{key:c.key==null?i:c.key}):c):p.children;};ReactDOM.render(React.createElement(require('./app').App),document.getElementById('root'));})();