import React, {useMemo, useState} from 'react';
import {ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight, Circle, ListChecks, RotateCcw, Search, Target} from 'lucide-react';
import tickets from './examTickets.json';
import {longreads} from './longreads.js';

const byId = Object.fromEntries(longreads.map(item => [item.id, item]));

function oralPlan(body) {
    return [...body.matchAll(/^##\s+(.+)$/gm)]
        .map(match => match[1])
        .filter(title => !/ошибк|проверь|источник|литератур/i.test(title))
        .slice(0, 6);
}

export default function TicketsPage({number, done, readDone, onOpen, onBack, onGuide, onDone}) {
    const [query, setQuery] = useState('');
    const [planShown, setPlanShown] = useState({});
    const ticket = tickets.find(item => item.number === number);
    const filtered = useMemo(() => tickets.filter(item => `${item.number} ${item.questions.map(q => `${q.text} ${q.topic}`).join(' ')}`.toLowerCase().includes(query.toLowerCase())), [query]);

    if (!ticket) return <>
        <div className="page-head"><div><div className="eyebrow">Экзамен · 14 билетов</div><h1>Подготовка по билетам</h1><p>28 вопросов из экзаменационного списка. Для каждого есть подробный ответ, опорные материалы и план устного объяснения.</p></div><div className="lecture-summary"><ListChecks size={25}/><strong>{done.length} / 14</strong><span>отработано</span></div></div>
        <div className="ticket-intro"><Target size={23}/><div><strong>Как готовиться</strong><p>Открой билет, прочитай оба разбора, затем попробуй ответить вслух по памяти. Раскрой план ответа и отметь билет, когда можешь объяснить механизм и привести пример.</p></div><button onClick={() => onOpen(Math.floor(Math.random() * tickets.length) + 1)}><RotateCcw size={16}/> Случайный билет</button></div>
        <label className="search-box"><Search size={19}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Найти билет или тему"/></label>
        <div className="tickets-grid">{filtered.map(item => <button className="ticket-card" key={item.number} onClick={() => onOpen(item.number)}>
            <div className="ticket-card-top"><span>Билет № {String(item.number).padStart(2, '0')}</span>{done.includes(item.number) ? <span className="ticket-status done"><Check size={14}/> Отработан</span> : <span className="ticket-status">{item.questions.filter(q => readDone.includes(q.guide)).length} / 2 прочитано</span>}</div>
            {item.questions.map(q => <div className="ticket-card-question" key={q.number}><small>Вопрос {q.number}</small><strong>{q.text}</strong></div>)}
            <span className="ticket-card-link">Открыть билет <ChevronRight size={17}/></span>
        </button>)}</div>
        {filtered.length === 0 && <p>По запросу ничего не найдено.</p>}
    </>;

    return <>
        <button className="back-link" onClick={onBack}><ChevronLeft size={17}/> Все билеты</button>
        <div className="page-head ticket-head"><div><div className="eyebrow">Экзаменационный билет {String(ticket.number).padStart(2, '0')} / 14</div><h1>Билет № {ticket.number}</h1><p>Два вопроса. Изучи механизмы, затем проговори полный ответ без подсказки.</p></div><button className={'complete-btn ' + (done.includes(ticket.number) ? 'completed' : '')} onClick={() => onDone(ticket.number)}>{done.includes(ticket.number) ? <Check size={18}/> : <Circle size={18}/>} {done.includes(ticket.number) ? 'Билет отработан' : 'Отметить отработанным'}</button></div>
        <div className="ticket-questions">{ticket.questions.map(q => {
            const guide = byId[q.guide];
            const planKey = `${ticket.number}-${q.number}`;
            return <section className="ticket-question" key={q.number}>
                <div className="ticket-question-head"><span>Вопрос {q.number} / 2</span><span>{q.topic}</span></div>
                <h2>{q.text}</h2>
                <p>{guide.summary}</p>
                <button className="primary-btn" onClick={() => onGuide(q.guide)}><BookOpen size={18}/> Читать подробный ответ <ChevronRight size={18}/></button>
                <div className="ticket-oral"><div><strong>План устного ответа</strong><p>Сначала сформулируй ответ по памяти, затем сравни с опорными пунктами.</p></div><button onClick={() => setPlanShown(p => ({...p, [planKey]: !p[planKey]}))}>{planShown[planKey] ? 'Скрыть план' : 'Показать план'}</button></div>
                {planShown[planKey] && <ol className="ticket-plan">{oralPlan(guide.body).map(point => <li key={point}>{point}</li>)}</ol>}
                <div className="ticket-support"><span>Дополнительные разборы</span>{q.support.filter(id => byId[id]).map(id => <button key={id} onClick={() => onGuide(id)}>{byId[id].title} <ArrowUpRight size={14}/></button>)}</div>
                {readDone.includes(q.guide) && <span className="ticket-read"><Check size={15}/> Подробный ответ прочитан</span>}
            </section>;
        })}</div>
        <div className="lesson-nav"><button disabled={number === 1} onClick={() => onOpen(number - 1)}><ChevronLeft size={18}/> Предыдущий билет</button><button disabled={number === 14} onClick={() => onOpen(number + 1)}>Следующий билет <ChevronRight size={18}/></button></div>
    </>;
}
