import metadata from './longreads/index.json';

const markdownFiles = import.meta.glob('./longreads/*.md', {
    query: '?raw',
    import: 'default',
    eager: true,
});

export const longreads = metadata.map(item => ({
    ...item,
    body: markdownFiles[`./longreads/${item.id}.md`] || '',
}));

export function longreadsForModule(moduleId) {
    return longreads.filter(item => item.module === moduleId);
}

export function longreadsForWeek(weekNumber) {
    return longreads.filter(item => item.weeks?.includes(weekNumber));
}

export function longreadsForLecture(lectureNumber) {
    return longreads.filter(item => item.lectures?.some(ref => ref.number === lectureNumber));
}
