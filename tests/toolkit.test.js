import test from 'node:test';
import assert from 'node:assert/strict';
import LiMUI, { Dom, DomUtils, Components, Component, TimeUtils, ColorUtils, StringUtils } from '../src/index.js';
import DirectDomEntry from '../src/dom.js';
import DirectComponents from '../src/components.js';
import DirectDom from '../src/utils/dom.js';

test('namespace and individual imports refer to the same modules', () => {
    assert.equal(LiMUI.Dom, DomUtils);
    assert.equal(Dom, DirectDomEntry);
    assert.equal(LiMUI.Components, Components);
    assert.equal(Components, DirectComponents);
    assert.equal(Components.Component, Component);
    assert.equal(LiMUI.Component, Component);
    assert.equal(LiMUI.Time, TimeUtils);
    assert.equal(LiMUI.Color, ColorUtils);
    assert.equal(LiMUI.String, StringUtils);
    assert.equal(DirectDom, DomUtils);
    assert.equal(TimeUtils.secondsToMinutes(65), '1:05');
    assert.equal(ColorUtils.sanitize('red'), '#ff0000');
    assert.equal(StringUtils.wordCount('one'), 1);
    assert.equal(StringUtils.wordCount('one two\nthree'), 3);
    assert.equal(StringUtils.wordCount('   '), 0);
});

test('generated IDs handle collisions', () => {
    const previousDocument = globalThis.document;
    const previousRandom = Math.random;
    globalThis.document = { getElementById: id => id === 'a' ? {} : null };
    Math.random = () => 0;
    try {
        assert.equal(Dom.getUniqueId(), 'a1');
    } finally {
        Math.random = previousRandom;
        if (previousDocument === undefined) delete globalThis.document;
        else globalThis.document = previousDocument;
    }
});

test('DOM helpers and components build, interact and remove', () => {
    class Element extends EventTarget {
        constructor(tag) {
            super();
            this.tagName = tag.toUpperCase();
            this.children = [];
            this.attributes = {};
            this.style = {};
            this.value = '';
            this.listeners = {};
            const classes = new Set();
            this.classList = {
                add: (...names) => names.forEach(name => classes.add(name)),
                remove: (...names) => names.forEach(name => classes.delete(name)),
                contains: name => classes.has(name),
            };
        }

        appendChild(child) {
            child.parentNode = this;
            this.children.push(child);
            return child;
        }

        append(child) {
            this.appendChild(child);
        }

        prepend(child) {
            child.parentNode = this;
            this.children.unshift(child);
        }

        before(element) {
            if (element.parentNode) element.parentNode.removeChild(element);
            const index = this.parentNode.children.indexOf(this);
            element.parentNode = this.parentNode;
            this.parentNode.children.splice(index, 0, element);
        }

        after(element) {
            if (element.parentNode) element.parentNode.removeChild(element);
            const index = this.parentNode.children.indexOf(this);
            element.parentNode = this.parentNode;
            this.parentNode.children.splice(index + 1, 0, element);
        }

        get previousElementSibling() {
            return this.parentNode.children[this.parentNode.children.indexOf(this) - 1];
        }

        get nextElementSibling() {
            return this.parentNode.children[this.parentNode.children.indexOf(this) + 1];
        }

        contains(element) {
            return this === element || this.children.some(child => child.contains?.(element));
        }

        closest() { return null; }
        querySelector() { return null; }
        focus() { this.focused = true; }
        click() { this.emit('click', { target: this }); }
        setPointerCapture() {}
        set value(value) { this.inputValue = String(value); }
        get value() { return this.inputValue; }
        set innerHTML(html) {
            this.markup = html;
            const tag = /^<([a-z0-9]+)/i.exec(html)?.[1];
            if (tag) this.firstChild = new Element(tag);
        }
        get innerHTML() { return this.markup; }
        getBoundingClientRect() {
            const top = this.parentNode.children.indexOf(this) * 20;
            return { left: 0, right: 100, top, bottom: top + 20 };
        }

        addEventListener(type, listener, options) {
            super.addEventListener(type, listener, options);
            (this.listeners[type] ||= []).push(listener);
        }

        emit(type, event) {
            this.listeners[type]?.forEach(listener => listener(event));
        }

        removeChild(child) {
            this.children.splice(this.children.indexOf(child), 1);
            child.parentNode = null;
        }

        remove() {
            if (this.parentNode) this.parentNode.removeChild(this);
        }

        setAttribute(name, value) {
            this.attributes[name] = String(value);
            if (name === 'value') this.value = value;
        }
    }

    const previousDocument = globalThis.document;
    const parent = new Element('main');
    globalThis.document = {
        createElement: tag => new Element(tag),
        createTextNode: text => ({ textContent: text }),
        getElementById: () => null,
        querySelector: selector => selector === '#app' ? parent : null,
        body: new Element('body'),
    };

    try {
        const heading = DomUtils.create('h2', { text: 'Hello', classAdd: 'title' });
        assert.equal(heading.children[0].textContent, 'Hello');
        assert.equal(heading.classList.contains('title'), true);

        let clicked = false;
        const changes = [];
        const drops = [];
        const shortcuts = [];
        const form = new Component({
            el: '#app',
            components: {
                name: { type: 'input', label: 'Name', description: 'Your name', value: 'Ada' },
                save: { type: 'button', text: 'Save', click: () => { clicked = true; } },
                shortcut: { type: 'button', keybind: 'k', click: (event, component) => shortcuts.push([event.key, component.name]) },
                shortcutMap: { type: 'button', keybind: { j: (event, component) => shortcuts.push([event.key, component.name]) } },
                notes: { type: 'textarea', rows: 2, cols: 12 },
                city: { type: 'datalist', label: 'City', value: 'Oslo' },
                color: { type: 'colorInput', label: 'Color', description: 'Choose a color', value: '#123456' },
                customAria: { type: 'input', description: 'Help', aria: { label: 'Custom name', describedby: 'external-help' } },
                noAria: { type: 'input', description: 'Help', aria: false },
                enabled: { type: 'switch', value: true },
                pinned: { type: 'classSwitch', value: false, on: 'on', off: 'off' },
                choice: { type: 'radio', label: 'Choice', options: { one: 'One', two: 'Two' } },
                otherChoice: { type: 'radio', label: 'Other choice', groupName: 'preference', options: { one: 'One', two: 'Two' } },
                sortable: { type: 'sortable', sortChange: (...args) => changes.push(args.slice(1)) },
                files: { type: 'filedrop', accept: '.png,image/jpeg', drop: files => drops.push(files) },
                alignment: { type: 'iconsSelect', value: 'left', options: { left: 'left', right: 'right' }, change: () => { changes.push('alignment'); } },
                opacity: { type: 'rangeSlider', value: 65, min: 0, max: 100, suffix: '%' },
                tabs: { type: 'tabs', controls: { first: 'First', second: 'Second' }, activeTab: 'second' },
                emptyTabs: { type: 'tabs', controls: {} },
                first: { text: 'First panel' },
                second: { text: 'Second panel' },
            },
        });
        assert.equal(parent.children[0], form.container);
        assert.equal(form.getValue('name'), 'Ada');
        assert.equal(form.getElement('name').attributes['aria-describedby'], form.getComponent('name').description.id);
        assert.equal(form.getElement('customAria').attributes['aria-label'], 'Custom name');
        assert.equal(form.getElement('customAria').attributes['aria-describedby'], 'external-help');
        assert.equal(form.getElement('noAria').attributes['aria-describedby'], undefined);
        assert.equal(form.getComponent('color').ariaElement.attributes['aria-describedby'], form.getComponent('color').description.id);
        form.setValue('name', 'Grace');
        assert.equal(form.getValue('name'), 'Grace');
        form.getElement('save').dispatchEvent(new Event('click'));
        assert.equal(clicked, true);
        assert.equal(form.getElement('notes').attributes.rows, '2');
        assert.equal(form.getElement('notes').attributes.cols, '12');
        assert.equal(form.getValue('city'), 'Oslo');
        form.setValue('city', 'London');
        assert.equal(form.getValue('city'), 'London');
        assert.equal(form.getComponent('city').label.attributes.for, form.getElement('city').id);
        assert.equal(form.getElement('city').attributes.list, form.getComponent('city').beforeElement.attributes.id);
        form.setValue('enabled', false);
        assert.equal(form.getValue('enabled'), false);
        assert.equal(form.getComponent('enabled').beforeElement.classList.contains('checked'), false);
        form.setValue('enabled', true);
        assert.equal(form.getComponent('enabled').beforeElement.classList.contains('checked'), true);
        assert.equal(form.getElement('enabled').attributes.role, 'switch');
        assert.equal(form.getElement('choice').attributes.role, 'radiogroup');
        assert.equal(form.getElement('choice').attributes['aria-labelledby'], form.getComponent('choice').label.id);
        assert.notEqual(form.getElement('choice').children[0].children[0].attributes.name, form.getElement('otherChoice').children[0].children[0].attributes.name);
        assert.equal(form.getElement('otherChoice').children[0].children[0].attributes.name, 'preference');
        form.setValue('choice', 'two');
        assert.equal(form.getValue('choice'), 'two');
        assert.equal(form.getComponent('choice').value, 'two');
        assert.equal(form.getElement('choice').children[0].classList.contains('checked'), false);
        assert.equal(form.getElement('choice').children[1].classList.contains('checked'), true);
        assert.equal(Object.keys(form.getComponent('emptyTabs').tabs).length, 0);
        form.setValue('pinned', true);
        assert.equal(form.getComponent('pinned').beforeElement.className, 'on switch-element');
        const alignment = form.getComponent('alignment');
        assert.equal(alignment.icons[0].classList.contains('selected'), true);
        form.setValue('alignment', 'right');
        assert.equal(alignment.icons[1].classList.contains('selected'), true);
        alignment.icons[0].dispatchEvent(new Event('click'));
        assert.equal(form.getValue('alignment'), 'left');
        assert.deepEqual(changes, ['alignment']);
        changes.length = 0;
        form.setValue('opacity', 25);
        assert.equal(form.getValue('opacity'), '25');
        assert.equal(form.getElement('opacity').value, '25%');
        assert.equal(form.getComponent('opacity').handleElement.style.left, '25%');

        const sortable = form.getElement('sortable');
        const items = ['one', 'two', 'three'].map(name => {
            const item = new Element('div');
            item.name = name;
            sortable.append(item);
            return item;
        });
        sortable.style.userSelect = 'text';
        sortable.emit('pointerdown', { button: 0, target: items[0], pointerId: 1, clientX: 10, clientY: 10 });
        assert.equal(sortable.style.userSelect, 'none');
        sortable.emit('pointermove', { pointerId: 1, clientX: 10, clientY: 50 });
        sortable.emit('pointerup', { pointerId: 1 });
        assert.equal(sortable.style.userSelect, 'text');
        assert.deepEqual(sortable.children.map(item => item.name), ['two', 'three', 'one']);
        assert.deepEqual(changes, [[0, 2]]);
        assert.equal(items[0].classList.contains('sorting'), false);
        sortable.emit('keydown', { altKey: true, key: 'ArrowUp', target: items[0], preventDefault() {} });
        assert.deepEqual(sortable.children.map(item => item.name), ['two', 'one', 'three']);
        assert.deepEqual(changes, [[0, 2], [2, 1]]);
        assert.equal(items[0].focused, true);

        const filedrop = form.getElement('files');
        const dropFiles = files => filedrop.emit('drop', { preventDefault() {}, dataTransfer: { files } });
        const png = { name: 'image.PNG', type: 'image/png' };
        const jpeg = { name: 'photo.jpg', type: 'image/jpeg' };
        const text = { name: 'notes.txt', type: 'text/plain' };
        dropFiles([png, jpeg]);
        assert.deepEqual(form.getValue('files'), [png, jpeg]);
        dropFiles([png, text]);
        assert.equal(drops.length, 1);
        form.getComponent('files').multiple = false;
        dropFiles([png, jpeg]);
        assert.equal(drops.length, 1);
        let picker;
        const appendToBody = document.body.appendChild.bind(document.body);
        document.body.appendChild = element => { picker = element; return appendToBody(element); };
        filedrop.emit('click', {});
        assert.equal(picker.multiple, false);
        picker.emit('change', { target: { files: [png] } });
        assert.equal(drops.length, 2);
        filedrop.emit('click', {});
        picker.emit('change', { target: { files: [text] } });
        assert.equal(drops.length, 2);
        assert.equal(form.getValue('files'), null);
        let opened = false;
        filedrop.click = () => { opened = true; };
        filedrop.emit('keydown', { key: ' ', preventDefault() {} });
        assert.equal(opened, true);
        assert.equal(filedrop.attributes.role, 'button');
        assert.equal(form.getWrapper('first').style.display, 'none');
        assert.equal(form.getWrapper('second').style.display, '');
        assert.equal(form.getComponent('tabs').tabs.second.classList.contains('active'), true);
        const tabs = form.getComponent('tabs');
        assert.equal(tabs.element.attributes.role, 'tablist');
        assert.equal(tabs.tabs.second.attributes['aria-selected'], 'true');
        assert.equal(tabs.tabs.second.attributes['aria-controls'], form.getWrapper('second').id);
        assert.equal(form.getWrapper('second').attributes['aria-labelledby'], tabs.tabs.second.id);
        tabs.tabs.second.emit('keydown', { key: 'ArrowRight', preventDefault() {} });
        assert.equal(tabs.tabs.first.attributes['aria-selected'], 'true');
        assert.equal(tabs.tabs.first.focused, true);
        assert.doesNotThrow(() => form.addComponentEvents({ on: 'active', element: new Element('div') }));

        const pressKey = key => {
            const event = new Event('keydown', { cancelable: true });
            Object.defineProperty(event, 'key', { value: key });
            document.body.dispatchEvent(event);
            return event;
        };
        assert.equal(pressKey('k').defaultPrevented, true);
        assert.equal(pressKey('j').defaultPrevented, true);
        assert.deepEqual(shortcuts, [['k', 'shortcut'], ['j', 'shortcutMap']]);
        form.disableEvents();
        assert.equal(pressKey('k').defaultPrevented, false);
        assert.equal(shortcuts.length, 2);
        form.enableEvents();

        form.startKeyListener();
        form.keyPressed = 'A';
        document.body.dispatchEvent(new Event('keyup'));
        assert.equal(form.keyPressed, null);
        const firstListener = form.keyDownMethod;
        form.stopKeyListener();
        form.startKeyListener();
        assert.notEqual(form.keyDownMethod, firstListener);
        assert.equal(typeof form.keyDownMethod, 'function');
        form.remove();
        assert.equal(parent.children.length, 0);
    } finally {
        if (previousDocument === undefined) {
            delete globalThis.document;
        } else {
            globalThis.document = previousDocument;
        }
    }
});
