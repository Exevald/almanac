import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {
    ArrowUpRight,
    Bookmark,
    BookOpen,
    Check,
    ChevronLeft,
    ChevronRight,
    Circle,
    Clock3,
    FlaskConical,
    GraduationCap,
    Layers3,
    LayoutDashboard,
    ListChecks,
    Map,
    Menu,
    PlayCircle,
    RotateCcw,
    Search,
    ShieldCheck,
    Target,
    X
} from 'lucide-react';
import curriculum from './curriculum.json';
import lectures from './lectures.json';
import {longreads, longreadsForModule, longreadsForWeek, longreadsForLecture} from './longreads.js';
import LongreadPage from './LongreadPage.jsx';
import TicketsPage from './TicketsPage.jsx';
import './style.css';

const questions = [
    {
        module: 1,
        q: 'Что происходит с данными приложения при инкапсуляции на узле-отправителе?',
        options: ['К каждому нижележащему уровню добавляются служебные поля', 'Все заголовки удаляются до отправки', 'IP-адрес заменяется MAC-адресом во всём сообщении', 'Данные сразу превращаются в физический сигнал'],
        answer: 0,
        why: 'Каждый уровень добавляет свой заголовок (а иногда и трейлер), чтобы выполнить собственную задачу.'
    },
    {
        module: 1,
        q: 'Для пакета 12 000 бит и канала 6 Мбит/с какова задержка передачи L/R?',
        options: ['2 мс', '0,5 мс', '12 мс', '6 мс'],
        answer: 0,
        why: '12 000 / 6 000 000 = 0,002 с. Это задержка передачи, а не распространения.'
    },
    {
        module: 2,
        q: 'Что сделает коммутатор с кадром на неизвестный unicast MAC-адрес?',
        options: ['Разошлёт по портам VLAN, кроме входного', 'Отправит только на шлюз по умолчанию', 'Удалит кадр без обработки', 'Отправит всем VLAN'],
        answer: 0,
        why: 'При неизвестном адресе назначения коммутатор выполняет flooding в пределах соответствующей VLAN.'
    },
    {
        module: 2,
        q: 'Зачем ARP-запрос обычно отправляется широковещательно?',
        options: ['Чтобы найти MAC для IPv4-адреса в локальном сегменте', 'Чтобы определить DNS-сервер', 'Чтобы согласовать MSS TCP', 'Чтобы выбрать лучший маршрут BGP'],
        answer: 0,
        why: 'Отправитель знает целевой IPv4-адрес локального соседа, но ещё не знает его MAC.'
    },
    {
        module: 3,
        q: 'Какой маршрут выберет маршрутизатор для 10.1.2.7 при наличии 10.0.0.0/8 и 10.1.2.0/24?',
        options: ['10.1.2.0/24', '10.0.0.0/8', 'Оба с равной вероятностью', 'Ни один'],
        answer: 0,
        why: 'Longest prefix match выбирает наиболее специфичный совпадающий префикс.'
    },
    {
        module: 3,
        q: 'Сколько пригодных адресов узлов обычно в IPv4-подсети /27?',
        options: ['30', '32', '31', '16'],
        answer: 0,
        why: '2^(32−27) = 32 адреса, обычно два зарезервированы под адрес сети и broadcast.'
    },
    {
        module: 4,
        q: 'Как UDP обеспечивает доставку пакета?',
        options: ['Сам по себе не гарантирует доставку', 'Подтверждает каждый сегмент ACK', 'Создаёт соединение перед отправкой', 'Повторяет пакет после каждого тайм-аута'],
        answer: 0,
        why: 'UDP даёт дейтаграммный сервис без встроенной надёжной доставки. При необходимости её реализует приложение.'
    },
    {
        module: 4,
        q: 'Что в TCP ограничивает число неподтверждённых байтов со стороны получателя?',
        options: ['Receive window (rwnd)', 'TTL', 'DNS TTL', 'MAC table'],
        answer: 0,
        why: 'Объявляемое получателем окно rwnd реализует управление потоком. Перегрузку сети ограничивает cwnd.'
    },
    {
        module: 5,
        q: 'Что обычно возвращает DNS-запись типа A?',
        options: ['IPv4-адрес', 'IPv6-адрес', 'Почтовый сервер', 'Публичный ключ TLS'],
        answer: 0,
        why: 'Запись A сопоставляет доменное имя с IPv4-адресом; AAAA — с IPv6.'
    },
    {
        module: 5,
        q: 'Какую роль выполняет HTTP-статус 304?',
        options: ['Подтверждает, что кешированную версию можно использовать', 'Сообщает о создании ресурса', 'Требует аутентификацию прокси', 'Означает ошибку сервера'],
        answer: 0,
        why: '304 Not Modified — ответ на условный запрос при неизменившемся ресурсе.'
    },
    {
        module: 6,
        q: 'Что содержит LSDB в OSPF?',
        options: ['Сведения о топологии области на основе LSA', 'Только таблицу ARP', 'Список открытых TCP-соединений', 'Полную таблицу BGP соседей'],
        answer: 0,
        why: 'OSPF распространяет объявления состояния каналов, из которых роутеры строят базу топологии области.'
    },
    {
        module: 6,
        q: 'Какой алгоритм OSPF использует для расчёта кратчайших путей?',
        options: ['SPF (Дейкстры)', 'Bellman–Ford в чистом виде', 'CSMA/CD', 'Slow start'],
        answer: 0,
        why: 'На согласованной LSDB выполняется SPF-расчёт дерева кратчайших путей.'
    },
    {
        module: 7,
        q: 'Какая задача у атрибута AS_PATH в BGP?',
        options: ['Показывать пройденные AS и помогать избегать междоменных петель', 'Задавать MAC следующего хопа', 'Шифровать маршрут', 'Измерять задержку RTT'],
        answer: 0,
        why: 'AS_PATH перечисляет автономные системы на пути анонса и используется для обнаружения петель и политики.'
    },
    {
        module: 7,
        q: 'Почему iBGP требует дополнительного механизма масштабирования в большой AS?',
        options: ['Из-за требования полного mesh или route reflectors', 'Из-за ограничения MTU Ethernet', 'Потому что работает только по UDP', 'Потому что не поддерживает IPv4'],
        answer: 0,
        why: 'Без route reflectors или конфедераций iBGP-соседям нужен full mesh для распространения маршрутов.'
    },
    {
        module: 8,
        q: 'Что проверяет клиент при установлении TLS-соединения?',
        options: ['Цепочку доверия и имя в сертификате сервера', 'Только MAC-адрес сервера', 'Только открыт ли порт 443', 'Маршрут OSPF сервера'],
        answer: 0,
        why: 'Проверка сертификата включает срок, цепочку доверия и соответствие имени узла.'
    },
    {
        module: 8,
        q: 'Какой принцип помогает ограничить последствия компрометации правила firewall?',
        options: ['Минимально необходимые разрешения', 'Разрешить весь исходящий и входящий трафик', 'Отключить журналирование', 'Использовать одну общую учётную запись'],
        answer: 0,
        why: 'Правила должны разрешать только необходимый трафик с конкретными источниками, назначениями и портами.'
    },
    {
        module: 9,
        q: 'Что означает multicast-группа на IP-уровне?',
        options: ['Один отправитель доставляет данные заинтересованным получателям', 'Каждый пакет обязательно получают все хосты VLAN', 'Это синоним anycast', 'Это только режим Wi-Fi'],
        answer: 0,
        why: 'Multicast ориентирован на группу подписчиков, а не на все узлы сети.'
    },
    {
        module: 9,
        q: 'Какая величина особенно важна для голоса по IP наряду с задержкой?',
        options: ['Джиттер', 'Размер DNS-кеша', 'Число VLAN ID', 'Длина AS_PATH'],
        answer: 0,
        why: 'Колебание времени доставки пакетов усложняет воспроизведение непрерывного медиапотока.'
    },
    {
        module: 10,
        q: 'Что стоит проверить первым при жалобе «сайт не открывается», когда IP-адрес доступен?',
        options: ['Разрешение имени DNS', 'Замена всех маршрутизаторов', 'Настройка OSPF area 0', 'Размер таблицы MAC'],
        answer: 0,
        why: 'Если соединение по IP работает, сравните результат DNS и путь обращения по доменному имени.'
    },
    {
        module: 10,
        q: 'Какое доказательство лучше всего подходит для защиты сетевой лабораторной?',
        options: ['Воспроизводимая конфигурация, трасса и объяснение результата', 'Только скриншот успешного ping', 'Описание без команд и измерений', 'Только схема без проверки'],
        answer: 0,
        why: 'На экзамене ценны причинное объяснение и воспроизводимые измерения.'
    }
];
const moduleNotes = [
    'Проследи путь данных от приложения до сигнала: протоколы задают правила обмена, а инкапсуляция добавляет служебные поля на каждом уровне. Отдельно считай задержку передачи L/R и распространения d/s.',
    'Коммутатор учится по MAC-адресу источника и пересылает кадр в пределах VLAN. Для локального IPv4-узла ARP связывает IP-адрес с MAC. Умей объяснить flooding и широковещательный домен.',
    'Маршрутизатор выбирает наиболее длинный совпадающий префикс. Тренируй CIDR, адрес сети и broadcast, различай TTL, ICMP и MTU. Для IPv6 учитывай соседское обнаружение вместо ARP.',
    'UDP сохраняет границы сообщений, но не гарантирует доставку. TCP добавляет последовательные номера, ACK, повторную передачу, управление потоком и перегрузкой. Не смешивай rwnd и cwnd.',
    'Разбери полный путь запроса: DNS разрешает имя, TCP или QUIC устанавливает транспорт, TLS защищает обмен, HTTP определяет запрос, ответ и кеширование. Объясняй каждую стадию по трассе.',
    'OSPF строит соседства через Hello, распространяет LSA и вычисляет пути по LSDB с помощью SPF. Сопоставляй состояние соседства, содержимое базы и итоговый маршрут.',
    'BGP обменивается префиксами между автономными системами. Атрибуты, фильтры и политика определяют выбор и распространение пути; AS_PATH помогает предотвращать петли.',
    'Строй модель угроз от актива и точки входа. На сетевом уровне проверяй TLS/PKI, правила ACL, сегментацию, мониторинг и VPN. Формулируй, какой риск снижает каждая мера.',
    'Для беспроводной сети учитывай общую среду и помехи; для multicast — членство в группах; для QoS — задержку, джиттер и потери. Отделяй плоскость управления от пересылки.',
    'Финальный проект объединяет адресацию, маршрутизацию, сервисы и защиту. Защита требует измерений, дампов, воспроизводимых конфигураций и объяснения типичных отказов.'
];
const storageKey = 'almanac-networks-progress-v1';

function readSource(read) {
    if (read.basis === 'books') return 'По учебникам';
    const refs = [...new Set(read.lectures.map(ref => `Лекция ${String(ref.number).padStart(2, '0')}`))];
    return [...refs, ...(read.basis === 'mixed' ? ['учебники'] : [])].join(' · ');
}

function readProgress() {
    try {
        return JSON.parse(localStorage.getItem(storageKey)) || {done: [], lectureDone: [], scores: [], readDone: []}
    } catch {
        return {done: [], lectureDone: [], scores: [], readDone: []}
    }
}

function App() {
    const [page, setPage] = useState('dashboard');
    const [moduleId, setModuleId] = useState(1);
    const [weekId, setWeekId] = useState(1);
    const [longreadId, setLongreadId] = useState(null);
    const [ticketId, setTicketId] = useState(null);
    const [longreadReturn, setLongreadReturn] = useState('module');
    const [progress, setProgress] = useState(readProgress);
    const [query, setQuery] = useState('');
    const [mobileMenu, setMobileMenu] = useState(false);
    const [exam, setExam] = useState({active: false, index: 0, answers: [], show: false});
    useEffect(() => localStorage.setItem(storageKey, JSON.stringify(progress)), [progress]);
    const module = curriculum.modules.find(x => x.id === moduleId);
    const week = curriculum.weeks.find(x => x.number === weekId);
    const completed = progress.done.length;
    const nextWeek = curriculum.weeks.find(w => !progress.done.includes(w.number))?.number || 40;
    const pct = Math.round(completed / 40 * 100);
    const best = progress.scores.length ? Math.max(...progress.scores) : null;
    const filteredWeeks = useMemo(() => curriculum.weeks.filter(w => (w.title + ' ' + w.theory + ' ' + w.practice).toLowerCase().includes(query.toLowerCase())), [query]);
    const go = (p) => {
        setPage(p);
        setMobileMenu(false);
        window.scrollTo(0, 0)
    };
    const goWeek = (n) => {
        setWeekId(n);
        setModuleId(curriculum.weeks.find(x => x.number === n).module);
        go('week')
    };
    const goLongread = (id) => {
        const item = longreads.find(read => read.id === id);
        if (!item) return;
        setLongreadId(id);
        setLongreadReturn(['tickets', 'ticket'].includes(page) ? page : page === 'longread' ? longreadReturn : 'module');
        setModuleId(item.module);
        go('longread');
    };
    const goTicket = (number) => {
        setTicketId(number);
        go('ticket');
    };
    const toggleTicket = (number) => setProgress(p => ({
        ...p,
        ticketDone: (p.ticketDone || []).includes(number) ? (p.ticketDone || []).filter(n => n !== number) : [...(p.ticketDone || []), number],
    }));
    const toggleLongread = (id) => setProgress(p => ({
        ...p,
        readDone: (p.readDone || []).includes(id) ? p.readDone.filter(x => x !== id) : [...(p.readDone || []), id],
    }));
    const toggleWeek = () => setProgress(p => ({
        ...p,
        done: p.done.includes(weekId) ? p.done.filter(x => x !== weekId) : [...p.done, weekId]
    }));
    const toggleLecture = (n) => setProgress(p => ({
        ...p,
        lectureDone: p.lectureDone.includes(n) ? p.lectureDone.filter(x => x !== n) : [...p.lectureDone, n]
    }));
    const nav = [['dashboard', LayoutDashboard, 'Обзор'], ['tickets', ListChecks, 'Билеты'], ['path', Map, 'Программа'], ['longreads', BookOpen, 'Лонгриды'], ['lectures', PlayCircle, 'Лекции iSpring'], ['exam', GraduationCap, 'Тест'], ['sources', BookOpen, 'Материалы']];
    const examQuestions = questions;

    function choose(i) {
        if (exam.show) return;
        let a = [...exam.answers];
        a[exam.index] = i;
        setExam({...exam, answers: a})
    }

    function nextExam() {
        if (exam.index < examQuestions.length - 1) setExam({...exam, index: exam.index + 1}); else {
            const score = examQuestions.reduce((n, q, i) => n + (exam.answers[i] === q.answer ? 1 : 0), 0);
            setProgress(p => ({...p, scores: [...p.scores, Math.round(score / examQuestions.length * 100)]}));
            setExam({...exam, show: true})
        }
    }

    return <div className="app-shell">
        <aside className={'sidebar ' + (mobileMenu ? 'open' : '')}>
            <div className="brand">
                <div className="brand-symbol"><Layers3 size={22} strokeWidth={2.5}/></div>
                <div><strong>almanac<span>.</span></strong><small>Сети и безопасность</small></div>
                <button className="mobile-close icon-btn" onClick={() => setMobileMenu(false)}
                        aria-label="Закрыть меню"><X size={20}/></button>
            </div>
            <div className="sidebar-label">Обучение</div>
            <nav>{nav.map(([key, Icon, label]) => <button key={key}
                                                          className={'nav-link ' + (page === key || (key === 'tickets' && page === 'ticket') || (key === 'path' && ['week', 'module'].includes(page)) || (key === 'longreads' && page === 'longread') ? 'active' : '')}
                                                          onClick={() => go(key)}><Icon
                size={19}/><span>{label}</span>{key === 'lectures' && <b className="nav-count">11</b>}{key === 'tickets' && <b className="nav-count">14</b>}{key === 'longreads' && <b className="nav-count">{longreads.length}</b>}</button>)}</nav>
            <div className="sidebar-bottom">
                <div className="sidebar-progress">
                    <div className="sp-head"><span>Ваш прогресс</span><strong>{pct}%</strong></div>
                    <div className="meter"><i style={{width: pct + '%'}}/></div>
                    <small>{completed} из 40 недель завершено</small></div>
                <div className="sidebar-note"><ShieldCheck size={18}/><span>Готовься через понимание механизмов, а не запоминание ответов.</span>
                </div>
            </div>
        </aside>
        {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Закрыть меню"/>}
        <div className="main-area">
            <header className="topbar">
                <button className="mobile-menu icon-btn" onClick={() => setMobileMenu(true)} aria-label="Открыть меню">
                    <Menu size={22}/></button>
                <div className="breadcrumb">Курс <ChevronRight
                    size={14}/><strong>{page === 'dashboard' ? 'Обзор' : page === 'tickets' ? 'Билеты' : page === 'ticket' ? `Билет ${ticketId}` : page === 'path' ? 'Программа' : page === 'week' ? `Неделя ${String(weekId).padStart(2, '0')}` : page === 'module' ? module.title : page === 'longreads' ? 'Лонгриды' : page === 'longread' ? 'Лонгрид' : page === 'lectures' ? 'Лекции' : page === 'exam' ? 'Тест' : 'Материалы'}</strong>
                </div>
                <div className="top-right"><span className="course-badge"><span/> Самостоятельная подготовка</span>
                    <div className="avatar">К</div>
                </div>
            </header>
            <main className="content">
                {page === 'dashboard' && <>
                    <section className="hero">
                        <div className="hero-copy">
                            <div className="hero-kicker"><span className="live-dot"/> 14 билетов · 28 вопросов · 40 недель</div>
                            <h1>Подготовка к экзамену<br/>по компьютерным сетям.</h1><p>Подробные ответы на каждый вопрос билетов, лекции iSpring и инженерная практика.</p>
                            <div className="hero-actions">
                                <button className="primary-btn" onClick={() => go('tickets')}>Открыть билеты <ChevronRight size={18}/></button>
                                <button className="text-btn light" onClick={() => go('path')}>Смотреть программу <ArrowUpRight size={17}/></button>
                            </div>
                        </div>
                        <div className="hero-art" aria-hidden="true">
                            <div className="orbit orbit-a"/>
                            <div className="orbit orbit-b"/>
                            <div className="node central"><Layers3 size={39}/></div>
                            <div className="node n1"><span/></div>
                            <div className="node n2"><span/></div>
                            <div className="node n3"><span/></div>
                            <div className="node n4"><span/></div>
                            <div className="signal s1"/>
                            <div className="signal s2"/>
                            <div className="signal s3"/>
                        </div>
                    </section>
                    <section className="stats-row">
                        <div className="stat">
                            <div className="stat-icon lilac"><Map size={21}/></div>
                            <div><strong>{completed}<span> / 40</span></strong><small>Недель пройдено</small></div>
                        </div>
                        <div className="stat">
                            <div className="stat-icon peach"><PlayCircle size={21}/></div>
                            <div><strong>{progress.lectureDone.length}<span> / 11</span></strong><small>Лекций
                                отмечено</small></div>
                        </div>
                        <div className="stat">
                            <div className="stat-icon blue"><Target size={21}/></div>
                            <div><strong>{(progress.ticketDone || []).length}<span> / 14</span></strong><small>Билетов отработано</small>
                            </div>
                        </div>
                    </section>
                    <div className="section-heading">
                        <div><h2>Продолжить изучение</h2><p>Следующий шаг твоего учебного маршрута</p></div>
                        <button className="text-btn" onClick={() => go('path')}>Вся программа <ChevronRight size={17}/>
                        </button>
                    </div>
                    <div className="continue-card">
                        <div className="continue-icon"><Layers3 size={31}/></div>
                        <div className="continue-copy"><span
                            className="eyebrow">Модуль {String(curriculum.weeks.find(w => w.number === nextWeek).module).padStart(2, '0')} · Неделя {String(nextWeek).padStart(2, '0')}</span>
                            <h3>{curriculum.weeks.find(w => w.number === nextWeek).title}</h3>
                            <p>{curriculum.weeks.find(w => w.number === nextWeek).theory}</p></div>
                        <button className="circle-arrow" aria-label="Открыть неделю" onClick={() => goWeek(nextWeek)}>
                            <ChevronRight size={23}/></button>
                    </div>
                    <div className="section-heading lower">
                        <div><h2>Как устроена подготовка</h2><p>От лекции и теории до уверенного ответа на экзамене</p>
                        </div>
                    </div>
                    <div className="method-grid">
                        <button onClick={() => go('lectures')}>
                            <div className="method-icon purple"><PlayCircle size={22}/></div>
                            <h3>Смотри лекции</h3><p>11 записей из курса iSpring — основной источник лекционного
                            материала.</p><span>Открыть записи <ChevronRight size={15}/></span></button>
                        <button onClick={() => go('path')}>
                            <div className="method-icon orange"><FlaskConical size={22}/></div>
                            <h3>Разбирай на практике</h3><p>40 недель задач, трассировок и лабораторных результатов.</p>
                            <span>Перейти к плану <ChevronRight size={15}/></span></button>
                        <button onClick={() => go('tickets')}>
                            <div className="method-icon cyan"><ListChecks size={22}/></div>
                            <h3>Отработай билеты</h3><p>28 подробных ответов и планы для устной проверки.</p><span>Открыть билеты <ChevronRight
                            size={15}/></span></button>
                    </div>
                </>}
                {['tickets', 'ticket'].includes(page) && <TicketsPage number={page === 'ticket' ? ticketId : null} done={progress.ticketDone || []} readDone={progress.readDone || []} onOpen={goTicket} onBack={() => go('tickets')} onGuide={goLongread} onDone={toggleTicket}/>}
                {page === 'path' && <>
                    <div className="page-head">
                        <div>
                            <div className="eyebrow">Учебный маршрут</div>
                            <h1>Программа курса</h1><p>10 модулей · 40 недель · теория, практика и самопроверка.</p>
                        </div>
                        <div className="head-progress"><strong>{pct}%</strong><span>общий прогресс</span>
                            <div className="meter"><i style={{width: pct + '%'}}/></div>
                        </div>
                    </div>
                    <label className="search-box"><Search size={19}/><input value={query}
                                                                            onChange={e => setQuery(e.target.value)}
                                                                            placeholder="Найти тему или навык"/></label>{query ?
                    <div className="search-results"><p>Найдено недель: {filteredWeeks.length}</p>{filteredWeeks.map(w =>
                        <button key={w.number} onClick={() => goWeek(w.number)}>
                            <span>Неделя {String(w.number).padStart(2, '0')}</span><strong>{w.title}</strong><ChevronRight
                            size={17}/></button>)}</div> :
                    <div className="module-list">{curriculum.modules.map(m => <div className="module-row" key={m.id}>
                        <button className="module-main" onClick={() => {
                            setModuleId(m.id);
                            go('module')
                        }}><span className="module-number">{String(m.id).padStart(2, '0')}</span><span
                            className="module-info"><strong>{m.title}</strong><small>{m.weeks.length} {m.weeks.length === 5 ? 'недель' : 'недели'} · {m.weeks.filter(n => progress.done.includes(n)).length} завершено</small></span><span
                            className="module-meter"><i
                            style={{width: m.weeks.filter(n => progress.done.includes(n)).length / m.weeks.length * 100 + '%'}}/></span><ChevronRight
                            size={20}/></button>
                    </div>)}</div>}</>}
                {page === 'longreads' && <>
                    <div className="page-head">
                        <div><div className="eyebrow">Теория курса</div><h1>Лонгриды</h1><p>28 подробных ответов по билетам и 39 дополнительных разборов. Лекционные темы основаны на записях iSpring; остальные дополнены по учебникам.</p></div>
                        <div className="lecture-summary"><BookOpen size={25}/><strong>{(progress.readDone || []).length} / {longreads.length}</strong><span>прочитано</span></div>
                    </div>
                    {curriculum.modules.map(m => <section className="longreads-catalog-group" key={m.id}>
                        <div className="section-heading"><div><span className="eyebrow">Этап {String(m.id).padStart(2, '0')}</span><h2>{m.title}</h2></div></div>
                        <div className="longread-list">{longreadsForModule(m.id).map(read => <button key={read.id} onClick={() => goLongread(read.id)}>
                            <span className="longread-list-icon"><BookOpen size={20}/></span>
                            <span className="longread-list-copy"><strong>{read.title}</strong><small>{read.summary}</small><em>{read.ticketGuide ? 'Ответ по билету · ' : ''}{readSource(read)} · {read.minutes} мин чтения</em></span>
                            {(progress.readDone || []).includes(read.id) && <span className="longread-read-badge"><Check size={14}/> Прочитано</span>}
                            <ChevronRight size={18}/>
                        </button>)}</div>
                    </section>)}
                </>}
                {page === 'module' && <>
                    <button className="back-link" onClick={() => go('path')}><ChevronLeft size={17}/> Все модули
                    </button>
                    <div className="page-head module-head">
                        <div>
                            <div
                                className="eyebrow">Модуль {String(module.id).padStart(2, '0')} · {module.weeks.length} недель
                            </div>
                            <h1>{module.title}</h1><p>Изучи механизм, проверь его в лабораторной и объясни своими
                            словами.</p></div>
                    </div>
                    <div className="note-card">
                        <div className="note-icon"><BookOpen size={23}/></div>
                        <div><h3>Опорный конспект</h3><p>{moduleNotes[module.id - 1]}</p><small>Учебная выжимка по
                            программе и литературе. Сверяй детали с видеолекциями.</small></div>
                    </div>
                    {longreadsForModule(module.id).length > 0 && <>
                        <div className="section-heading"><div><h2>Лонгриды</h2><p>Несколько материалов для глубокого разбора темы с указанием источника</p></div></div>
                        <div className="longread-list">{longreadsForModule(module.id).map(read => <button key={read.id} onClick={() => goLongread(read.id)}>
                            <span className="longread-list-icon"><BookOpen size={20}/></span>
                            <span className="longread-list-copy"><strong>{read.title}</strong><small>{read.summary}</small><em>{read.ticketGuide ? 'Ответ по билету · ' : ''}{readSource(read)} · {read.minutes} мин чтения</em></span>
                            {(progress.readDone || []).includes(read.id) && <span className="longread-read-badge"><Check size={14}/> Прочитано</span>}
                            <ChevronRight size={18}/>
                        </button>)}</div>
                    </>}
                    <div className="section-heading">
                        <div><h2>Недели модуля</h2><p>Открывай неделю, чтобы увидеть задачи и критерий проверки</p>
                        </div>
                    </div>
                    <div className="weeks-list">{module.weeks.map(n => {
                        const w = curriculum.weeks.find(x => x.number === n);
                        return <button key={n} onClick={() => goWeek(n)}><span
                            className={'week-check ' + (progress.done.includes(n) ? 'done' : '')}>{progress.done.includes(n) ?
                            <Check size={15}/> : <Circle size={16}/>}</span><span
                            className="week-number">Неделя {String(n).padStart(2, '0')}</span><strong>{w.title}</strong><ChevronRight
                            size={18}/></button>
                    })}</div>
                    <div className="module-tip"><Target size={20}/><span>Экзаменационная цель: объясни тему без конспекта и покажи проверяемый результат лабораторной.</span>
                    </div>
                </>}
                {page === 'week' && <>
                    <button className="back-link" onClick={() => {
                        setModuleId(week.module);
                        go('module')
                    }}><ChevronLeft size={17}/> К модулю {String(week.module).padStart(2, '0')}</button>
                    <div className="page-head week-head">
                        <div>
                            <div className="eyebrow">Неделя {String(week.number).padStart(2, '0')} / 40</div>
                            <h1>{week.title}</h1><p>{curriculum.modules.find(m => m.id === week.module).title}</p></div>
                        <button className={'complete-btn ' + (progress.done.includes(weekId) ? 'completed' : '')}
                                onClick={toggleWeek}>{progress.done.includes(weekId) ? <Check size={18}/> : <Circle
                            size={18}/>} {progress.done.includes(weekId) ? 'Неделя завершена' : 'Отметить завершённой'}</button>
                    </div>
                    <div className="lesson-layout">
                        <div className="lesson-main">
                            {longreadsForWeek(weekId).length > 0 && <div className="lesson-block week-longreads"><div className="block-head"><span className="block-icon purple"><BookOpen size={20}/></span><h2>Лонгриды по теме</h2></div><div className="week-longread-links">{longreadsForWeek(weekId).map(read => <button key={read.id} onClick={() => goLongread(read.id)}><span>{read.title}</span><ChevronRight size={17}/></button>)}</div></div>}
                            <div className="lesson-block">
                                <div className="block-head"><span className="block-icon purple"><BookOpen
                                    size={20}/></span><h2>Что понять</h2></div>
                                <p>{week.theory}</p></div>
                            <div className="lesson-block">
                                <div className="block-head"><span className="block-icon orange"><FlaskConical
                                    size={20}/></span><h2>Практика</h2></div>
                                <p>{week.practice}</p></div>
                            <div className="lesson-block">
                                <div className="block-head"><span className="block-icon cyan"><Target size={20}/></span>
                                    <h2>Проверка понимания</h2></div>
                                <p>{week.check}</p></div>
                            <div className="lesson-nav">
                                <button disabled={weekId === 1} onClick={() => goWeek(weekId - 1)}><ChevronLeft
                                    size={18}/> Предыдущая
                                </button>
                                <button disabled={weekId === 40} onClick={() => goWeek(weekId + 1)}>Следующая
                                    неделя <ChevronRight size={18}/></button>
                            </div>
                        </div>
                        <aside className="lesson-aside">
                            <div className="aside-card"><h3>Материалы недели</h3>
                                <div className="aside-item"><BookOpen size={18}/>
                                    <div>
                                        <span>Рекомендуемое чтение</span><strong>{week.reading || 'См. материалы курса'}</strong>
                                    </div>
                                </div>
                                <div className="aside-item"><PlayCircle size={18}/>
                                    <div><span>Лекционная база</span><strong>Записи курса iSpring</strong></div>
                                </div>
                                <button className="aside-link" onClick={() => go('lectures')}>Смотреть
                                    лекции <ArrowUpRight size={16}/></button>
                            </div>
                            <div className="aside-hint"><strong>Как закрыть неделю?</strong><p>Выполни практику, проверь
                                объяснение и сохрани воспроизводимый результат. Затем отметь неделю завершённой.</p>
                            </div>
                        </aside>
                    </div>
                </>}
                {page === 'longread' && longreadId && <LongreadPage item={longreads.find(read => read.id === longreadId)} done={(progress.readDone || []).includes(longreadId)} backLabel={longreadReturn === 'ticket' ? 'К билету' : longreadReturn === 'tickets' ? 'К билетам' : 'К этапу курса'} onBack={() => go(longreadReturn)} onDone={() => toggleLongread(longreadId)} onOpen={goLongread}/>}
                {page === 'lectures' && <>
                    <div className="page-head">
                        <div>
                            <div className="eyebrow">Оригинальный курс iSpring LMS</div>
                            <h1>Записи лекций</h1><p>11 лекций О. Ю. Жарова из курса «Сети и компьютерная безопасность
                            2025».</p></div>
                        <div className="lecture-summary"><PlayCircle size={25}/><strong>{progress.lectureDone.length} /
                            11</strong><span>изучено</span></div>
                    </div>
                    <div className="source-banner"><ShieldCheck size={19}/><p>Лекции открываются в iSpring под твоей
                        учётной записью. После просмотра отметь запись здесь — прогресс сохранится в этом браузере.</p>
                    </div>
                    <div className="lecture-list">{lectures.map(l => <div className="lecture-row" key={l.number}>
                        <div className="lecture-play"><PlayCircle size={24}/></div>
                        <div className="lecture-info">
                            <span>Лекция {String(l.number).padStart(2, '0')} · {new Date(l.date + 'T12:00:00').toLocaleDateString('ru-RU', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                            })}</span><strong>Сети и компьютерная безопасность</strong><small><Clock3
                            size={14}/>{Math.floor(l.duration / 60)} ч {l.duration % 60} мин · О. Ю. Жаров</small></div>
                        <div className="lecture-actions">
                            <button className={'watched ' + (progress.lectureDone.includes(l.number) ? 'on' : '')}
                                    onClick={() => toggleLecture(l.number)}>{progress.lectureDone.includes(l.number) ?
                                <Check size={15}/> : <Circle
                                    size={15}/>} {progress.lectureDone.includes(l.number) ? 'Изучено' : 'Отметить'}</button>
                            <a href={l.url} target="_blank" rel="noopener noreferrer"
                               className="open-lecture">Смотреть <ArrowUpRight size={17}/></a></div>
                        {longreadsForLecture(l.number).length > 0 && <div className="lecture-longread-links">
                            {longreadsForLecture(l.number).map(read => <button key={read.id} onClick={() => goLongread(read.id)}><BookOpen size={13}/>{read.title}<ChevronRight size={13}/></button>)}
                        </div>}
                    </div>)}</div>
                </>}
                {page === 'exam' && <>
                    <div className="page-head">
                        <div>
                            <div className="eyebrow">Проверка знаний</div>
                            <h1>Тренировочный экзамен</h1><p>20 вопросов по всему маршруту. После попытки увидишь разбор
                            каждого ответа.</p></div>
                    </div>
                    {!exam.active ? <div className="exam-start">
                        <div className="exam-emblem"><GraduationCap size={43}/></div>
                        <h2>Проверь понимание сетей</h2><p>Вопросы охватывают уровни сети, IP, TCP/UDP, DNS, HTTP,
                        маршрутизацию и безопасность. Результат останется в этом браузере.</p>
                        <div className="exam-facts"><span><ListChecks size={18}/> 20 вопросов</span><span><Clock3
                            size={18}/> ~20 минут</span><span><Target size={18}/> разбор ошибок</span></div>
                        <button className="primary-btn"
                                onClick={() => setExam({active: true, index: 0, answers: [], show: false})}>Начать
                            экзамен <ChevronRight size={18}/></button>
                        {best !== null && <small>Твой лучший результат: {best}%</small>}</div> : exam.show ?
                        <div className="results">
                            <div className="result-top">
                                <div
                                    className="result-ring">{Math.round(examQuestions.reduce((n, q, i) => n + (exam.answers[i] === q.answer ? 1 : 0), 0) / examQuestions.length * 100)}%
                                </div>
                                <div><h2>Экзамен завершён</h2><p>Верных
                                    ответов: {examQuestions.reduce((n, q, i) => n + (exam.answers[i] === q.answer ? 1 : 0), 0)} из {examQuestions.length}.
                                    Ниже — разбор каждого вопроса.</p>
                                    <button className="secondary-btn"
                                            onClick={() => setExam({active: true, index: 0, answers: [], show: false})}>
                                        <RotateCcw size={17}/> Пройти ещё раз
                                    </button>
                                </div>
                            </div>
                            <div className="review-list">{examQuestions.map((q, i) => <div key={i}
                                                                                           className={'review-item ' + (exam.answers[i] === q.answer ? 'right' : 'wrong')}>
                                <span className="review-number">{String(i + 1).padStart(2, '0')}</span>
                                <div><strong>{q.q}</strong><p>Твой
                                    ответ: {q.options[exam.answers[i]] || 'Нет ответа'}</p>
                                    <p>Правильно: {q.options[q.answer]}</p><small>{q.why}</small></div>
                                <span
                                    className="review-status">{exam.answers[i] === q.answer ? 'Верно' : 'Ошибка'}</span>
                            </div>)}</div>
                        </div> : <div className="quiz">
                            <div className="quiz-top">
                                <span>Вопрос {exam.index + 1} из {examQuestions.length}</span><strong>{Math.round(exam.index / examQuestions.length * 100)}%
                                пройдено</strong></div>
                            <div className="meter quiz-meter"><i
                                style={{width: exam.index / examQuestions.length * 100 + '%'}}/></div>
                            <div className="quiz-card">
                                <div
                                    className="eyebrow">{curriculum.modules.find(m => m.id === examQuestions[exam.index].module).title}</div>
                                <h2>{examQuestions[exam.index].q}</h2>
                                <div className="answers">{examQuestions[exam.index].options.map((opt, i) => <button
                                    key={i} className={exam.answers[exam.index] === i ? 'selected' : ''}
                                    onClick={() => choose(i)}><span>{String.fromCharCode(65 + i)}</span>{opt}
                                </button>)}</div>
                                <div className="quiz-footer">
                                    <button className="text-btn" disabled={exam.index === 0}
                                            onClick={() => setExam({...exam, index: exam.index - 1})}><ChevronLeft
                                        size={16}/> Назад
                                    </button>
                                    <button className="primary-btn" disabled={exam.answers[exam.index] === undefined}
                                            onClick={nextExam}>{exam.index === examQuestions.length - 1 ? 'Завершить' : 'Следующий вопрос'}
                                        <ChevronRight size={17}/></button>
                                </div>
                            </div>
                        </div>}</>}
                {page === 'sources' && <>
                    <div className="page-head">
                        <div>
                            <div className="eyebrow">Библиотека курса</div>
                            <h1>Учебные материалы</h1><p>Начинай с лекций iSpring. Книги и лабораторные PDF используй
                            для углубления и практики.</p></div>
                    </div>
                    <div className="sources-grid">
                        <div className="source-card featured">
                            <div className="source-icon purple"><PlayCircle size={25}/></div>
                            <span className="source-type">Основной источник</span><h2>Лекции О. Ю. Жарова</h2><p>11
                            видеозаписей курса «Сети и компьютерная безопасность 2025» в iSpring LMS.</p>
                            <button onClick={() => go('lectures')}>Открыть лекции <ArrowUpRight size={17}/></button>
                        </div>
                        <div className="source-card">
                            <div className="source-icon orange"><BookOpen size={25}/></div>
                            <span className="source-type">Базовый учебник</span><h2>Computer Networking: A Top-Down
                            Approach</h2><p>J. F. Kurose, K. W. Ross · 8-е издание. Прикладной, транспортный и сетевой
                            уровни.</p></div>
                        <div className="source-card">
                            <div className="source-icon cyan"><BookOpen size={25}/></div>
                            <span className="source-type">Базовый учебник</span><h2>Компьютерные сети</h2><p>Э.
                            Таненбаум, Н. Фимстер, Д. Уэзеролл · 6-е издание. Физический и канальный уровни, протоколы и
                            безопасность.</p></div>
                        <div className="source-card">
                            <div className="source-icon purple"><BookOpen size={25}/></div>
                            <span className="source-type">Углубление</span><h2>OSPF: Anatomy of an Internet Routing
                            Protocol</h2><p>John T. Moy. Подробный механизм OSPF и маршрутизация по состоянию
                            каналов.</p></div>
                        <div className="source-card">
                            <div className="source-icon orange"><BookOpen size={25}/></div>
                            <span className="source-type">Углубление</span><h2>Routing TCP/IP, Volume II</h2><p>Jeff
                            Doyle. BGP, политики маршрутизации и эксплуатационные сценарии.</p></div>
                        <div className="source-card">
                            <div className="source-icon cyan"><FlaskConical size={25}/></div>
                            <span className="source-type">Лабораторные</span><h2>Wireshark, сокеты, DNS, UDP и RIP</h2>
                            <p>Приложенные PDF с заданиями для захвата пакетов, программирования сетевых клиентов и
                                маршрутизации.</p></div>
                    </div>
                    <div className="source-disclaimer"><Bookmark size={18}/><p>Подробные ответы на билеты и лонгриды — переработанные учебные тексты по лекциям и указанным книгам, а не дословные стенограммы. Формулировки билетов взяты из приложенного экзаменационного списка.</p></div>
                </>}
            </main>
        </div>
    </div>
}

createRoot(document.getElementById('root')).render(<App/>);
