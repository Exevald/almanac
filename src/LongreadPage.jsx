import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight, Clock3, PlayCircle} from 'lucide-react';
import lectures from './lectures.json';
import {longreads} from './longreads.js';
import tickets from './examTickets.json';

function slug(text) {
    return String(text).toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-');
}

function headingText(children) {
    return React.Children.toArray(children).map(child => typeof child === 'string' ? child : child?.props?.children || '').join('');
}

function timecode(seconds) {
    const n = Math.floor(seconds || 0);
    return `${String(Math.floor(n / 3600)).padStart(2, '0')}:${String(Math.floor(n % 3600 / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
}

export default function LongreadPage({item, done, backLabel = 'К этапу курса', onBack, onDone, onOpen}) {
    const headings = [...item.body.matchAll(/^##\s+(.+)$/gm)].map(match => match[1]);
    const moduleItems = longreads.filter(read => read.module === item.module);
    const index = moduleItems.findIndex(read => read.id === item.id);
    const ticket = item.ticketGuide ? tickets.find(entry => entry.number === item.ticketNumber) : null;
    const next = item.ticketGuide ? longreads.find(read => read.id === ticket?.questions[item.questionNumber]?.guide) : moduleItems[index + 1];
    return <div className="longread-layout">
        <article className="longread-article">
            <button className="back-link" onClick={onBack}><ChevronLeft size={17}/> {backLabel}</button>
            <header className="longread-header">
                <div className="longread-kicker"><BookOpen size={16}/> {item.ticketGuide ? 'Подробный ответ по билету' : item.basis === 'books' ? 'Дополнение по книгам' : 'Лонгрид по лекциям'} · {item.minutes} мин чтения
                </div>
                <h1>{item.title}</h1>
                <p>{item.summary}</p>
                <div className="longread-sources-line">
                    {item.lectures.map(ref => <span key={`${ref.number}-${ref.start}`}><PlayCircle
                        size={15}/> Лекция {String(ref.number).padStart(2, '0')} · {timecode(ref.start)}</span>)}
                    {item.books?.map(book => <span key={book}><BookOpen size={15}/>{book}</span>)}
                </div>
            </header>
            <div className="longread-prose">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                    h2: ({children}) => <h2 id={slug(headingText(children))}>{children}</h2>,
                    h3: ({children}) => <h3 id={slug(headingText(children))}>{children}</h3>,
                    a: ({href, children}) => <a href={href} target="_blank"
                                                rel="noopener noreferrer">{children}<ArrowUpRight size={14}/></a>,
                }}>{item.body}</ReactMarkdown>
            </div>
            <div className="longread-end">
                <div><strong>Материал прочитан?</strong><p>Отметка сохранится в этом браузере.</p></div>
                <button className={done ? 'read-done' : ''} onClick={onDone}><Check
                    size={17}/>{done ? 'Прочитано' : 'Отметить прочитанным'}</button>
            </div>
            {next && <button className="next-longread" onClick={() => onOpen(next.id)}>
                <span>{item.ticketGuide ? 'Следующий вопрос билета' : 'Следующий лонгрид'} <strong>{next.title}</strong></span><ChevronRight size={19}/></button>}
        </article>
        <aside className="longread-aside">
            <div className="longread-aside-card"><h3>В этом материале</h3>
                <nav>{headings.map((title, i) => <a key={`${title}-${i}`} href={`#${slug(title)}`}>{title}</a>)}</nav>
            </div>
            <div className="longread-aside-card"><h3>{item.basis === 'books' ? 'Основа материала' : item.basis === 'mixed' ? 'Лекции и книги' : 'Исходные лекции'}</h3>{item.lectures.map(ref => {
                const lecture = lectures.find(l => l.number === ref.number);
                return <a className="longread-lecture-ref" href={lecture?.url} target="_blank" rel="noopener noreferrer"
                          key={`${ref.number}-${ref.start}`}><PlayCircle
                    size={18}/><span>Лекция {String(ref.number).padStart(2, '0')}<small>{timecode(ref.start)}{ref.end != null ? `–${timecode(ref.end)}` : ''}</small></span><ArrowUpRight
                    size={14}/></a>;
            })}{item.books?.map(book => <p key={book} className="longread-book-ref"><BookOpen size={16}/>{book}</p>)}</div>
            <div className="longread-aside-card longread-practice"><Clock3 size={18}/><p>После чтения попробуй объяснить
                механизм своими словами и перейти к практике недели.</p></div>
        </aside>
    </div>;
}
