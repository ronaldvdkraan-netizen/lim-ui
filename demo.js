import './styles/components.scss';
import './styles/demo.scss';
import { Components, Dom } from './src/index.js';

function formatValue(value, depth = 0) {
    if (typeof value === 'function') return value.toString();
    if (Array.isArray(value)) return `[${value.map(item => formatValue(item, depth)).join(', ')}]`;

    if (value && typeof value === 'object') {
        const entries = Object.entries(value);
        if (!entries.length) return '{}';

        const indent = '    '.repeat(depth + 1);
        const endIndent = '    '.repeat(depth);
        const lines = entries.map(([key, item]) => {
            const name = /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
            return `${indent}${name}: ${formatValue(item, depth + 1)},`;
        });
        return `{\n${lines.join('\n')}\n${endIndent}}`;
    }

    return JSON.stringify(value);
}

function example(section, title, type, config, extra = {}) {
    const components = { example: { ...config, ...(type ? { type } : {}) }, ...extra };
    const card = Dom.create('article', { class: 'example' });
    const header = Dom.create('div', { class: 'example-heading', parent: card });
    Dom.create('h3', { text: title, parent: header });
    Dom.create('code', { text: type || 'default', parent: header });

    const codeId = Dom.getUniqueId();
    const toggle = Dom.create('button', {
        class: 'code-toggle',
        type: 'button',
        text: '</>',
        title: `Show code for ${title}`,
        'aria-label': `Show code for ${title}`,
        'aria-expanded': 'false',
        'aria-controls': codeId,
        parent: header,
    });
    const preview = Dom.create('div', { class: 'preview', parent: card });
    const exampleCode = [
        "import { Components, Dom } from 'lim-ui';",
        '',
        'new Components.Component({',
        "    el: '#app',",
        `    components: ${formatValue(components, 1)},`,
        '});',
    ].join('\n');
    const code = Dom.create('code', { text: exampleCode });
    const source = Dom.create('pre', { id: codeId, class: 'example-code', append: code, parent: card });
    source.hidden = true;
    toggle.addEventListener('click', () => {
        source.hidden = !source.hidden;
        toggle.setAttribute('aria-expanded', String(!source.hidden));
        toggle.setAttribute('aria-label', `${source.hidden ? 'Show' : 'Hide'} code for ${title}`);
        toggle.title = `${source.hidden ? 'Show' : 'Hide'} code for ${title}`;
    });
    document.querySelector(`#${section}-examples`).append(card);
    return new Components.Component({ el: preview, components });
}

example('inputs', 'Text input', 'input', { label: 'Project name', value: 'Studio notes' });
example('inputs', 'Textarea', 'textarea', { label: 'Description', value: 'A little room for ideas.', rows: 3 });
example('inputs', 'Color input', 'colorInput', { label: 'Accent color', value: '#2c8069' });
example('inputs', 'Time input', 'timeInput', { label: 'Duration', value: '01:30' });
example('inputs', 'Suggestions', 'datalist', {
    label: 'City',
    options: { amsterdam: 'Amsterdam', london: 'London', tokyo: 'Tokyo' },
});

example('selection', 'Select', 'select', {
    label: 'Workspace',
    value: 'personal',
    options: { personal: 'Personal', team: 'Team', shared: 'Shared' },
});
example('selection', 'Checkbox', 'checkbox', { label: 'Send notifications', value: true });
example('selection', 'Switch', 'switch', { label: 'Available for work', value: true });
example('selection', 'Class switch', 'classSwitch', {
    label: 'Pin item', value: false, on: 'pin-on', off: 'pin-off', text: 'Pin',
});
example('selection', 'Radio group', 'radio', {
    label: 'View', value: 'grid', options: { grid: 'Grid', list: 'List' },
});
example('selection', 'Icon select', 'iconsSelect', {
    label: 'Alignment', value: 'left', options: { left: 'left', center: 'center', right: 'right' },
});

example('interactive', 'Button', 'button', {
    text: 'Create project',
    click: (event) => { event.target.textContent = 'Created'; },
});
example('interactive', 'Range slider', 'rangeSlider', {
    label: 'Opacity', value: 65, min: 0, max: 100, round: true, suffix: '%',
});
example('interactive', 'File drop', 'filedrop', { drop: () => {} });
example('interactive', 'Sortable', 'sortable', {
    after: (component) => {
        ['Research', 'Design', 'Build'].forEach(text => {
            Dom.create('div', { class: 'sort-item', tabindex: 0, text, parent: component.element });
        });
    },
    sortChange: () => {},
});
example('interactive', 'Tabs', 'tabs', {
    controls: { overview: 'Overview', details: 'Details' },
    activeTab: 'overview',
}, {
    overview: { text: 'Your workspace at a glance.' },
    details: { text: 'A closer look at the details.' },
});

example('content', 'Heading', 'header', { heading: 3, text: 'A new idea' });
example('content', 'Link', 'anchor', { html: 'Visit the top', after: (component) => { component.element.href = '#top'; } });
example('content', 'HTML', 'html', { html: '<strong>Ready when you are.</strong>' });
example('content', 'Icon', 'icon', { icon: 'spark' });
example('content', 'Canvas', 'canvas', {
    width: 240,
    height: 70,
    after: (component) => {
        const context = component.element.getContext('2d');
        context.fillStyle = '#d7e9e1';
        context.fillRect(0, 0, 240, 70);
        context.fillStyle = '#28745f';
        context.fillRect(18, 19, 32, 32);
        context.fillStyle = '#174d40';
        context.font = '14px sans-serif';
        context.fillText('A little canvas', 64, 41);
    },
});
example('content', 'Default container', null, { text: 'Just a simple container.' });
example('content', 'Other HTML tags', 'mark', { text: 'Highlighted text' });