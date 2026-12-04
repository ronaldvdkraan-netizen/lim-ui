/**
 * @module Component
 */

import DomUtils from '../utils/dom.js';
import TimeUtils from '../utils/time.js';
import ColorUtils from '../utils/color.js';

export default class Component {

    constructor (config) {

        if (config.tagName && typeof config.tagName == 'string') {
            config = {el: config};
        }

        this.container = config.container ? DomUtils.select(config.container) : document.createElement('div');
        DomUtils.addClass(this.container, (config.class || 'component'));

        if (config.id) this.container.id = config.id;
        if (config.style) this.container.setAttribute('style', config.style);
    
        this.components = {};

        if (config.components) {
            this.addComponents(config.components);
        }

        this.parentElement = config.el || config.parentElement || config.parent;
        if (this.parentElement) {
            this.appendToDom(DomUtils.select(this.parentElement));
        }

        if (config.click) {
            this.container.addEventListener('click', (event) => {
                config.click(event, this);
            });
        }

        return this;
    }
    
    addClass (classname) {
        DomUtils.addClass(this.container, classname);
    }

    removeClass (classname) {
        DomUtils.removeClass(this.container, classname);
    }

    startKeyListener () {

        if (!this.keyDownMethod) {

            this.keyDownMethod = (event) => {

                // Avoid shortcuts while editing a form control.
                const activeTag = document.activeElement?.tagName; 

                this.keyPressed = event.key;

                if (this.keyPressed == 'Enter' || this.keyPressed == 'Escape') {
                    if (activeTag == 'INPUT') {
                        document.activeElement.blur();
                    }
                    if (activeTag == 'TEXTAREA') {
                        return;
                    }

                } else if (activeTag == 'INPUT' || activeTag == 'TEXTAREA' || activeTag == 'SELECT') {
                    return;
                }

                // Treat Command and Control as the same modifier.
                if (this.keyPressed && event.ctrlKey || event.metaKey) {
                    this.keyPressed = 'Control+' + this.keyPressed;
                }
                if (this.keyPressed === ' ') {
                    this.keyPressed = 'Space';
                }

                this.triggerKeyBindEvents(event);
            };
            this.keyUpMethod = () => {
                this.keyPressed = null;
            };

            document.body.addEventListener('keydown', this.keyDownMethod, false);
            document.body.addEventListener('keyup', this.keyUpMethod, false);
        }

    }

    stopKeyListener () {

        if (this.keyDownMethod !== undefined) {
            document.body.removeEventListener('keydown', this.keyDownMethod, false);
            document.body.removeEventListener('keyup', this.keyUpMethod, false);
            this.keyDownMethod = undefined;
            this.keyUpMethod = undefined;
        }

    }

    triggerKeyBindEvents (event) {

        if (this.eventsDisabled) return;

        Object.keys(this.components).forEach((key) => {

            if (this.components[key].keybind === undefined) {
                return;
            }

            let component = this.components[key];
            let keybind = component.keybind;
            
            if (typeof keybind == 'string') {
                if (keybind === this.keyPressed) {
                    if (typeof component.click == 'function'){
                        component.click(event, component);
                        event.preventDefault(); 
                    }
                }
            }

            if (typeof keybind == 'object') {
                Object.keys(keybind).forEach((key) => {
                    if (key === this.keyPressed) {
                        keybind[key](event, component);
                        event.preventDefault(); 
                    }
                });
            }

        });

    }

    addComponents (components) {

        for (let compName in components) {
            this.addComponent(compName, components[compName]);
        };

        for (let component in components) {
            if (this.components[component].afterLoad) {
                this.components[component].afterLoad();
            }
        }

    }

    addComponent (name, component) {

        if (typeof name == 'object') {
            component = name;
            name = Object.keys(this.components).length;
        }

        if (component.preload) {
            component.preload(); 
        }

        component.parent = this;
        component.siblings = this.components;
        component.getSibling = (name) => {
            return component.siblings[name];
        };

        component.getChildren = () => {
            const children = [];
            for (const name in component.siblings) {
                if (component.siblings[name].parentComponent == component.name) {
                    children.push(component.siblings[name]);
                }
            }
            return children;
        }
        
        component.name = name;

        let type = component.type;

        let wrapper = component.wrapper = component.wrapper ? DomUtils.create(component.wrapper) : document.createElement('div');
        wrapper.classList.add('component-element', 'name-' + name, 'type-' + (component.type || 'default'));

        if (component.style) {wrapper.setAttribute('style', component.style)};
        if (component.styles) DomUtils.setStyles(wrapper, component.styles);

        component.hide = () => {wrapper.style.display = 'none';};
        component.show = () => {wrapper.style.display = '';};
        component.toggle = () => {component[(wrapper.style.display == 'none' ? 'show': 'hide')]();};
        component.setVisibility = (visible) => {component[(visible ? 'show' : 'hide')]()};

        component.addEvent = (event, func) => {this.addEvent(component, event, func);};

        if (component.visible === false || component.hidden === true) {
            component.hide();
        }

        if (component.class) {
            component.class.split(' ').forEach((c) => wrapper.classList.add(c));
        }

        if (component.label) {
            if (typeof component.label == 'string' && component.label.indexOf('<') !== 0) {
                component.label = DomUtils.create('label', {text: component.label});
            } else {
                component.label = DomUtils.create(component.label);
            }
            component.label.classList.add('label');
            if (component.labelClass) {
                component.labelClass.split(' ').forEach(
                    (c) => component.label.classList.add(c)
                );
            }
            wrapper.appendChild(component.label);
            wrapper.classList.add('has-label');
        }

        if (component.description) {
            component.description = DomUtils.create('small', {
                html: component.description,
                class: 'description',
            });
            if (component.descriptionDisplay != 'after') {
                wrapper.appendChild(component.description);
            }
        }

        if (component.before) {
            component.before(component);
        }

        if (type) {
            let addFunction = component.addFunction = 'add' + type.charAt(0).toUpperCase() + type.slice(1);
            if (!this[addFunction]) {
                addFunction = 'addOther';
            }
            this[addFunction](component);
        } else {
            component.element = wrapper;
            if (component.text) {
                wrapper.textContent = component.text;
            }
            if (component.html != null) {
                if (typeof component.html == 'string') {
                    wrapper.innerHTML = component.html;
                } else {
                    wrapper.append(component.html);
                }
            }
        }

        if (component.elementClass) DomUtils.addClass(component.element, component.elementClass);
        if (component.elementStyle) DomUtils.setStyle(component.element, component.elementStyle);
        if (component.elementStyles) DomUtils.setStyles(component.element, component.elementStyles);

        const ariaElement = component.ariaElement || component.element;
        if (component.aria !== false) {
            if (component.description) {
                component.description.id = DomUtils.getUniqueId();
                ariaElement.setAttribute('aria-describedby', component.description.id);
            }
            if (component.aria) {
                for (const name in component.aria) {
                    const attribute = name.startsWith('aria-') ? name : 'aria-' + name;
                    if (component.aria[name] != null) ariaElement.setAttribute(attribute, component.aria[name]);
                }
            }
        }

        this.addComponentEvents(component);

        if (component.after) {
            component.after(component);
        }

        if (component.parentComponent) {
            if (typeof component.parentComponent == 'object') {
                component.parentComponent = component.parentComponent.name;
            }
            let parent = this.getComponent(component.parentComponent);
            if (parent.type == 'input' || parent.type == 'select') {
                parent.wrapper.appendChild(wrapper);
            } else {
                parent.element.appendChild(wrapper);
            }
        } else {
            this.container.appendChild(wrapper);
        }

        if (type) {
            if (component.elementBeforeLabel) {
                wrapper.prepend(component.element);
            } else {
                wrapper.append(component.element);
            }
        }

        if (component.beforeElement) {
            component.element.before(component.beforeElement);
        }
        if (component.afterElement) {
            component.element.after(component.afterElement);
        }

        if (component.description && component.descriptionDisplay == 'after') {
            wrapper.appendChild(component.description);
        }

        this.components[name] = component;

        if (component.load) {
            component.load(component);
        }

        component.setText = (text) => {
            component.element.textContent = text; 
        };
        component.setHTML = (html) => {
            component.element.innerHTML = html;
        };
        component.addClass = (className) => {
            DomUtils.addClass(component.element, className)
        };
        component.removeClass = (className) => {
            DomUtils.removeClass(component.element, className)
        };
        
        component.remove = () => {
            this.removeComponent(component);
        };

        component.dispatchEvent = (event) => {
            if (!this.eventsDisabled) {
                component.element.dispatchEvent(new Event(event));
            }
        }

        return component;

    }

    getComponent (name) {
        return this.components[name];
    }

    getElement (name) {
        if (!name) {
            return this.container;
        }
        return this.components[name].element;
    }

    getElements () {
        const elements = {};
        for (const name in this.components) {
            elements[name] = this.components[name].element;
        }
        return elements;
    }

    getWrapper (name) {
        return this.getComponent(name).wrapper;
    }
    getOuterElement (name) {
        return this.getWrapper(name);
    }

    getValue (name) {
        return this.components[name].getValue();
    }

    setValue (name, value) {
        if (this.components[name].setValue) {
            this.components[name].setValue(value);
        }
    }

    removeComponent (component) {

        if (component.deconstructor) {
            component.deconstructor();
        }
        ['label', 'description', 'element', 'beforeElement', 'afterElement', 'wrapper']
        .forEach(element => {
            if (component[element]) {
                this.removeElement(component[element]);
            }
        });
        delete this.components[component.name];

    }

    removeElement (element) {
        if (element.parentNode) {
            element.parentNode.removeChild(element);
        }
    }

    removeAll (removeContainer) {
        Object.keys(this.components).forEach((key) => {
            this.removeComponent(this.components[key]);
            delete this.components[key];
        });

        if (removeContainer) {
            this.stopKeyListener();
            if (this.container && this.container.parentNode) {
                this.container.parentNode.removeChild(this.container);
            }
        }
    }

    remove () {
        this.removeAll(true);
    }

    addComponentEvents (component) {

        if (Array.isArray(component.on)) {
            this.addEvents(component, component.on[0], component.on[1]);
        }

        if (component.click) {
            this.addEvent(component, 'click', component.click);
        }

        for (const trigger of ['change', 'keyup', 'keydown', 'input', 'focus', 'blur',
            'pointerover', 'pointermove', 'pointerout', 'pointerleave', 'pointerenter', 'pointerdown', 'pointerup',
            'mouseover', 'mousemove', 'mouseout', 'mouseleave', 'mouseenter', 'mousedown', 'mouseup']) {
            if (component[trigger]) {
                this.addEvent(component, trigger);
            }
        }

        if (component.keybind) {
            this.startKeyListener();
        }

    }

    addEvents (component, events, func) {
        events.split(' ').forEach((event) => {
            event = event.replace(' ', '');
            if (event) {
                this.addEvent(component, event, func);
            }
        });
    }

    addEvent (component, event, func) {

        if (!func) {
            func = component[event];
        }
        (component.eventElements ?? [component.element]).forEach(element => {
            element.addEventListener(event, (event) => {
                if (!this.eventsDisabled) {
                    func(event, component);
                }
            });    
        });

    }

    appendToDom (parent = DomUtils.select(this.parentElement)) {
        parent.appendChild(this.container);
    }

    addInput (component) {

        component.element = document.createElement('input');

        if (component.value != null) {
            component.element.value = component.value;
        }

        if (component.size) {
            if (component.size == 'auto') {
                component.element.setAttribute('oninput', 'this.size = this.value.length || 1');
                component.element.setAttribute('size', 'this.value.length || 1');
                component.resizeField = () => {
                    component.element.setAttribute('size', (component.element.value.length || 1))
                };
            } else {
                component.element.setAttribute('size', component.size);
            }
        }

        if (component.maxLength) {
            component.element.setAttribute('maxlength', component.maxLength);
        }

        if (component.disabled) {
            component.element.disabled = true;
        }

        if (component.label) {
            component.element.id = DomUtils.getUniqueId();
            component.label.setAttribute('for', component.element.id);
        }

        component.getValue = () => {
            return component.element.value;
        };
        component.setValue = (value) => {
            component.value = value;
            component.element.value = value;
        };

        this.addEvents(component, 'change keyup', (event) => {

            if (component.value != event.target.value && component.alterValue) {
                component.value = event.target.value = component.alterValue(event.target.value);
            } else {
                component.value = event.target.value;
            }
            if (component.max != null && isNaN(component.value)) {
                component.value = component.value ?? component.min;
            }
            if (component.min != null && component.value < component.min) {
                component.setValue(component.min);
            }
            if (component.max != null && component.value > component.max) {
                component.setValue(component.max);
            }

        });

    }

    addColorInput (component) {

        const wrapper = document.createElement('div');
        wrapper.className = 'color-input-wrapper';
        wrapper.style.display = 'inline-flex';
        wrapper.style.alignItems = 'center';
        wrapper.style.gap = '8px';

        const textInput = document.createElement('input');
        textInput.type = 'text';

        if (component.value != null) {
            textInput.value = component.value;
        }

        const size = component.size ?? 10;
        textInput.setAttribute('size', size);

        if (component.disabled) {
            textInput.disabled = true;
        }

        if (component.label) {
            textInput.id = DomUtils.getUniqueId();
            component.label.setAttribute('for', textInput.id);
        }
        component.ariaElement = textInput;

        const colorPicker = document.createElement('input');
        colorPicker.type = 'color';
        colorPicker.disabled = Boolean(component.disabled);
        if (component.aria !== false) {
            colorPicker.setAttribute('aria-label', component.label ? `${component.label.textContent} picker` : 'Choose color');
        }
        colorPicker.className = 'rounded h-4 w-4';
        colorPicker.style.cursor = 'pointer';
        colorPicker.style.flexShrink = '0';
        colorPicker.style.border = '1px solid #ccc';
        colorPicker.style.width = '24px';
        colorPicker.style.height = '24px';
        colorPicker.style.padding = '2px';
        
        if (component.value !== '') {
            const sanitizedColor = ColorUtils.sanitize(component.value, false);
            component.value = sanitizedColor || '#ffffff';
        }
        textInput.value = component.value;
        colorPicker.value = component.value;

        textInput.addEventListener('input', (e) => {
            const sanitized = ColorUtils.sanitize(e.target.value, false);
            if (sanitized) {
                component.value = sanitized;
                colorPicker.value = sanitized;
            }
        });

        colorPicker.addEventListener('change', (e) => {
            component.value = e.target.value;
            textInput.value = e.target.value;
            if (component.change) {
                component.change({target: textInput}, component);
            }
        });

        colorPicker.addEventListener('input', (e) => {
            component.value = e.target.value;
            textInput.value = e.target.value;
        });

        textInput.addEventListener('change', (e) => {
            component.value = ColorUtils.sanitize(e.target.value, false);
            textInput.value = component.value;
            colorPicker.value = component.value;
        });

        component.getValue = () => {
            return component.value;
        };
        component.setValue = (value) => {
            const sanitized = ColorUtils.sanitize(value, false);
            component.value = sanitized;
            textInput.value = sanitized;
            colorPicker.value = sanitized;
        };

        wrapper.appendChild(textInput);
        wrapper.appendChild(colorPicker);

        component.element = wrapper;

    }

    addTimeInput (component) {

        component.size = (component.size ?? 5);
        this.addInput(component);

        component.setValue = (value) => {
            if (value.toString().indexOf(':') === -1) {
                value = TimeUtils.millisecondsToString(value);
            }
            component.value = value;
            component.element.value = value;
        };
        
        component.getMsValue = () => {
            return TimeUtils.stringToMilliseconds(component.getValue());
        };

        this.addEvents(component, 'change', (event) => {
            const ms = TimeUtils.stringToMilliseconds(component.getValue());
            component.setValue(TimeUtils.millisecondsToString(ms));
        });

        this.addEvents(component, 'keydown', (event) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
            event.preventDefault();
            let delta = event.key === 'ArrowUp' ? 100 : -100;
            if (event.shiftKey || event.ctrlKey || event.metaKey) {
                delta *= 0.1; 
            }
            const ms = Math.max(0, TimeUtils.stringToMilliseconds(component.getValue()) + delta);
            component.setValue(TimeUtils.millisecondsToString(ms));
            component.element.dispatchEvent(new Event('input'));
            component.element.dispatchEvent(new Event('change'));
        });
    }

    addTextarea (component) {

        component.element = document.createElement('textarea');

        if (component.value != null) {
            component.element.value = component.value;
        }

        if (component.rows) {
            component.element.setAttribute('rows', component.rows);
        }
        if (component.cols) {
            component.element.setAttribute('cols', component.cols);
        }

        if (component.disabled) {
            component.element.disabled = true;
        }

        if (component.spellcheck === false) {
            component.element.setAttribute('spellcheck', false);
        }

        if (component.readonly) {
            component.element.setAttribute('readonly', true)
        }

        if (component.autogrow) {
            const setHeight = () => {
                component.element.style.height = 'auto';
                let height = Math.max(30, component.element.scrollHeight + 3);
                component.element.style.height = height + 'px';
            }
            component.element.classList.add('autogrow');
            component.element.addEventListener('input', () => setHeight());

            document.body.append(component.element);
            setHeight();
            component.wrapper.append(component.element);

        }

        if (component.label) {
            component.element.id = DomUtils.getUniqueId();
            component.label.setAttribute('for', component.element.id);
        }

        component.getValue = () => {
            return component.element.value;
        };
        component.setValue = (value) => {
            component.element.value = value;
            component.value = value;
        }

        this.addEvents(component, 'change keyup', (event) => {

            if (component.value != event.target.value && component.alterValue) {
                component.value = event.target.value = component.alterValue(event.target.value);
            } else {
                component.value = event.target.value;
            }
        });

    }

    addSelect (component) {

        component.element = document.createElement('select');

        const createOption = (parent, value, text) => {
            const element = document.createElement('option');
            const textNode = document.createTextNode(text);
            element.appendChild(textNode);
            element.setAttribute('value', value);
            parent.appendChild(element);
        };

        const createOptGroup = (label, options) => {
            const optGroup = DomUtils.create('optGroup', 
                {label: label, parent: component.element});
            for (const value in options) {
                createOption(optGroup, value, options[value]);
            }
        };

        component.setOptions = (options) => {
            component.element.innerHTML = '';
            for (let value in options) {
                if (typeof options[value] == 'object') {
                    createOptGroup(options[value].label, options[value].options);
                } else {
                    createOption(component.element, value, options[value]);
                }
            };
        }
        if (component.options) {
            component.setOptions(component.options);
        }

        if (component.label) {
            component.element.id = DomUtils.getUniqueId();
            component.label.setAttribute('for', component.element.id);
        }

        component.getValue = () => {
            return component.element.value;
        };
        component.setValue = (value) => {
            component.element.value = value;
            component.value = value;
        }

        component.addOption = (value, text) => {
            const element = document.createElement('option');
            element.textContent = text;
            element.value = value;
            component.element.appendChild(element);
        };

        if (component.value !== undefined) {
            component.element.value = component.value;
        }

        this.addEvents(component, 'change', event => {
            component.value = event.target.value;
        });

    }

    addIconsSelect (component) {

        this.addSelect(component);

        component.icons = [];
        component.beforeElement = DomUtils.create('div', {class: 'select-icons'});
        const updateIcons = () => {
            component.icons.forEach(icon => {
                const selected = icon.value === component.element.value;
                icon.classList[selected ? 'add' : 'remove']('selected');
                if (component.aria !== false) icon.setAttribute('aria-pressed', String(selected));
            });
        };
        const setValue = component.setValue;
        component.setValue = (value) => {
            setValue(value);
            updateIcons();
        };

        for (let key in component.options || {}) {
            const icon = DomUtils.create('button', {
                type: 'button',
                class: 'icon-' + component.options[key],
                parent: component.beforeElement,
                click: () => {
                    component.setValue(key);
                    component.element.dispatchEvent(new Event('change', { bubbles: true }));
                }
            });
            if (component.aria !== false) icon.setAttribute('aria-label', component.options[key]);
            icon.value = key;
            component.icons.push(icon);
        }

        updateIcons();
        this.addEvents(component, 'change', updateIcons);

        component.deconstructor = () => {
            component.icons.forEach((icon) => icon.remove());
            delete component.icons;
        }
    }


    addDatalist (component) {

        const datalistId = DomUtils.getUniqueId();

        this.addInput(component);
        component.element.setAttribute('list', datalistId);
        component.beforeElement = DomUtils.create('datalist', {
            id: datalistId,
        });

        if (component.options) {
            let options = component.options;
            for (let value in options) {
                DomUtils.create('option', {
                    value: value,
                    text: options[value],
                    parent: component.beforeElement,
                });
            };
        }

    }

    addCheckbox (component) {
       
        component.element = DomUtils.create('input', {
            type: 'checkbox',
            checked: component.value,
            id: DomUtils.getUniqueId(),
        });

        component.elementBeforeLabel = true;

        if (component.label) {
            component.element.id = DomUtils.getUniqueId();
            component.label.setAttribute('for', component.element.id);
        }

        component.getValue = () => {
            return component.element.checked;
        };
        component.setValue = (value) => {
            component.element.checked = value;
            component.value = value;
        }

        this.addEvents(component, 'change', event => {
            component.value = event.target.checked;
        });

    }

    addSwitch (component) {

        this.addCheckbox(component);

        component.beforeElement = DomUtils.create('label', {
            class: `switch-element ${(component.value ? 'checked' : '')}`,
            for: component.element.id,
            text: (component.value ? 'checked' : 'unchecked'),
        });
        if (component.aria !== false) {
            component.element.setAttribute('role', 'switch');
            if (component.label) component.beforeElement.setAttribute('aria-hidden', 'true');
        }
    
        const updateSwitch = (value) => {
            component.beforeElement.classList[(value ? 'add' : 'remove')]('checked');
            component.beforeElement.textContent = (value ? 'checked' : 'unchecked');
        };
        const setValue = component.setValue;
        component.setValue = (value) => {
            setValue(value);
            updateSwitch(value);
        };
        this.addEvents(component, 'change', event => {
            updateSwitch(event.target.checked);
        });

    }

    addClassSwitch (component) {

        this.addCheckbox(component);

        component.off = (component.off || '') + ' switch-element';
        component.on = (component.on || '') + ' switch-element';
        
        component.beforeElement = DomUtils.create('label', {
            class: component[(component.value ? 'on' : 'off')],
            for: component.element.id,
            text: (component.text ?? ''),
        });
    
        const updateSwitch = (value) => {
            component.beforeElement.className = component[(value ? 'on' : 'off')];
        };
        const setValue = component.setValue;
        component.setValue = (value) => {
            setValue(value);
            updateSwitch(value);
        };
        this.addEvents(component, 'change', event => {
            updateSwitch(event.target.checked);
        });
    }

    addRadio (component) {

        component.element = DomUtils.create('div');
        if (component.label && component.aria !== false) {
            component.label.id = DomUtils.getUniqueId();
            component.element.setAttribute('role', 'radiogroup');
            component.element.setAttribute('aria-labelledby', component.label.id);
        }

        const radios = [];
        const wrappers = [];
        const groupName = component.groupName ?? DomUtils.getUniqueId();
        const updateSelection = () => {
            radios.forEach((radio, index) => {
                wrappers[index].classList[radio.checked ? 'add' : 'remove']('checked');
            });
        };

        if (component.options) {

            const options = component.options;
            for (let value in options) {

                const wrapper = DomUtils.create('div', {
                    class: 'radio-element-wrapper',
                    parent: component.element,
                });
                wrappers.push(wrapper);

                const uniqId = DomUtils.getUniqueId();
                const radio = DomUtils.create('input', {
                    type: 'radio',
                    name: groupName,
                    value: value,
                    id: uniqId,
                    parent: wrapper,
                    checked: (component.value != null && component.value == value),
                    change: (e) => {
                        component.value = e.target.value;
                        updateSelection();
                    }
                });
                radios.push(radio);
                
                if (typeof options[value] == 'object') {
                    const label = DomUtils.create('div', {
                        append: options[value],
                        click: (e) => radio.click(),
                        parent: wrapper,
                    });
                } else {
                    const label = DomUtils.create('label', {
                        text: options[value],
                        for: uniqId,
                        parent: wrapper,
                    });
                }
            };

            component.eventElements = radios;
            
            component.getValue = () => {
                return radios.filter(r => r.checked).shift()?.value;              
            };
            component.setValue = (value) => {
                let radio = radios.filter(r => (r.value == value)).shift();
                if (radio) {
                    radios.forEach(option => { option.checked = option === radio; });
                    component.value = radio.value;
                    updateSelection();
                }
            }
            updateSelection();

        }

    }

    addRangeSlider (component) {

        this.addInput(component);

        component.deconstructor = () => {
            if (component.sliderElement) {
                component.sliderElement.remove();
                component.outerElement.remove();
            }
        }

        component.handleElement = DomUtils.create('div', {
            class: 'range-slider-handle',
        });
        component.barElement = DomUtils.create('div', {
            class: 'range-slider-bar',
            append: component.handleElement
        });
        component.outerElement= DomUtils.create('div', {
            class: 'range-slider-outer',
            append: component.barElement
        });
        component.wrapper.classList.add('component-range-slider');
        component.beforeElement = component.outerElement;

        const min = component.min ?? 0;
        const max = component.max ?? 1;
        const range = max - min;
        const suffix = component.suffix ?? '';

        const setInputValue = component.setValue;
        component.setValue = (value) => {
            const text = String(value);
            setInputValue(suffix && !text.endsWith(suffix) ? text + suffix : text);
            const number = parseFloat(text);
            const position = range && Number.isFinite(number) ? (number - min) / range : 0;
            component.handleElement.style.left = (Math.min(1, Math.max(0, position)) * 100) + '%';
        };

        let cur = component.value;
        cur = (isNaN(cur) ? 0 : (cur - min) / range);
        cur = Math.min(1, Math.max(0, cur));
        component.handleElement.style.left = (cur * 100) + '%';

        component.element.value = component.element.value.replace(suffix, '') + suffix;
    
        component.element.addEventListener('input', (e) => {

            let value = parseFloat(e.target.value.replace(suffix, ''));
            value = Math.min(Math.max(value, min), max);
            e.target.value = value + suffix;

            cur = (isNaN(value) ? 0 : (value - min) / range);
            cur = Math.min(1, Math.max(0, cur));
            component.handleElement.style.left = (cur * 100) + '%';
        });

        const updateSlider = () => {
            component.setValue(Math.min(max, Math.max(min, cur)) + suffix);
            if (component.input) {
                component.input({target: component.element}, component);
            }
            if (component.change) {
                component.change({target: component.element}, component);
            }
        };

        const calcPosX = (event) => {
            cur = DomUtils.getEventPosition(event, component.barElement, true).x;
            cur = Math.max(0, Math.min(1, cur));
            component.handleElement.style.left = (cur * 100) + '%';

            cur = cur * range + min;

            if (component.decimals) {
                cur = (+cur).toFixed(component.decimals);
            }
            if (component.round || component.decimals === 0) {
                cur = Math.round(cur);
            }

            updateSlider();
        };

        let mouseDown = false;
        component.outerElement.addEventListener('mousedown', (event) => {
            calcPosX(event);
            mouseDown = true;
        });
        component.outerElement.addEventListener('mouseleave', (event) => {
            if (mouseDown) {
                calcPosX(event);
                mouseDown = false;
            }
        });
        component.outerElement.addEventListener('mouseup', () => {
            mouseDown = false;
        });
        component.outerElement.addEventListener('mousemove', (event) => {
            if (mouseDown) {
                calcPosX(event);
            }
        });

        component.getValue = () => {
            return component.element.value.replace(suffix, '');
        };
    }

    addTabs (component) {

        component.element = DomUtils.create('div', {
            class: 'tab-controls',
        });
        if (component.aria !== false) component.element.setAttribute('role', 'tablist');
        component.tabs = {};

        component.hideAllTabs = () => {
            for (let tab in component.tabs) {
                this.components[tab].hide();
                component.tabs[tab].classList.remove('active');
                if (component.aria !== false) {
                    component.tabs[tab].setAttribute('aria-selected', 'false');
                    component.tabs[tab].setAttribute('tabindex', '-1');
                }
            }
        };
        component.activateTab = (tab) => {
            component.hideAllTabs();
            this.components[tab].show();
            component.tabs[tab].classList.add('active');
            if (component.aria !== false) {
                component.tabs[tab].setAttribute('aria-selected', 'true');
                component.tabs[tab].setAttribute('tabindex', '0');
            }
        };

        for (let tab in component.controls) {
            component.tabs[tab] = DomUtils.create('button', {
                class: 'tab-button',
                type: 'button',
                dataControls: tab,
                text: component.controls[tab],
                click: (e) => {
                    component.activateTab(tab);
                },
                parent: component.element,
            });
            if (component.aria !== false) {
                component.tabs[tab].id = DomUtils.getUniqueId();
                component.tabs[tab].setAttribute('role', 'tab');
            }
            component.tabs[tab].addEventListener('keydown', (event) => {
                const tabs = Object.keys(component.tabs);
                const index = tabs.indexOf(tab);
                let next;
                if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
                else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = tabs.length - 1;
                else return;
                event.preventDefault();
                component.activateTab(tabs[next]);
                component.tabs[tabs[next]].focus();
            });
        }
        
        component.afterLoad = () => {
            if (component.aria !== false) {
                for (const tab in component.tabs) {
                    const panel = this.components[tab].wrapper;
                    if (!panel.id) panel.id = DomUtils.getUniqueId();
                    panel.setAttribute('role', 'tabpanel');
                    panel.setAttribute('aria-labelledby', component.tabs[tab].id);
                    component.tabs[tab].setAttribute('aria-controls', panel.id);
                }
            }
            if (!Object.keys(component.tabs).length) return;
            if (component.activeTab) {
                component.activateTab(component.activeTab);
            } else {
                component.activateTab(Object.keys(component.tabs)[0]);
            }
        }

        component.deconstructor = () => {
            Object.values(component.tabs).forEach(tab => tab.remove());
        }

    }

    addAnchor (component) {
        component.element = document.createElement('a');
        if (component.html) {
            component.element.innerHTML = component.html;
        }
    }

    addHeader (component) {

        const tag = 'h' + (component.heading ?? 3);
        component.element = DomUtils.create(tag);
        if (component.text) {
            component.element.textContent = component.text;
        }
        if (component.html) {
            if (typeof component.html == 'string') {
                component.element.innerHTML = component.html;
            } else {
                component.element.appendChild(component.html);
            }
        }

    }

    addHtml (component) {
        component.element = DomUtils.create(component.html);
    }

    addIcon (component) {

        component.element = DomUtils.create('i', {
            class: `icon icon-${component.icon}`, 
        });
        component.currentIcon = component.icon;

        if (component.click) {
            component.element.style.cursor = 'pointer';
        }

        component.changeIcon = (newIcon) => {
            component.element.classList.remove(`icon-${component.currentIcon}`);
            component.element.classList.add(`icon-${newIcon}`);
            component.currentIcon = newIcon;
        };
        component.resetIcon = () => {
            component.element.classList.remove(`icon-${component.currentIcon}`);
            component.element.classList.add(`icon-${component.icon}`);
        };
    }

    addFiledrop (component) {

        if (!component.drop) {
            component.drop = (files) => {
                console.log(files.length + ' files');
            };
        }

        const accept = Array.isArray(component.accept) ? component.accept.join(',') : (component.accept || '');
        const acceptedTypes = accept.toLowerCase().split(',').map(type => type.trim()).filter(Boolean);
        const acceptsFiles = (files) => {
            if (!files.length || (component.multiple === false && files.length > 1)) return false;
            if (!acceptedTypes.length || acceptedTypes.includes('*') || acceptedTypes.includes('*/*')) return true;
            return files.every(file => acceptedTypes.some(type => {
                if (type.startsWith('.')) return file.name.toLowerCase().endsWith(type);
                if (type.endsWith('/*')) return file.type.toLowerCase().startsWith(type.slice(0, -1));
                return file.type.toLowerCase() === type;
            }));
        };

        component.getValue = () => component.value;

        component.clearValue = component.setValue = () => {
            component.value = null;
            if (component.clear) {
                component.clear({event: {target: component.element}}, component);
            }
            showFileNames();
            setTimeout(() => {component.element.classList.remove('dropped')}, 1);
        }

        const showFileNames = () => {
            let c = component.element.querySelector('b');
            if (!c) {
                return;
            }
            c.innerHTML = '';
            if (component.value && component.value.length) {
                for (let i = 0; i < component.value.length; i ++) {
                    if (i > 0) {c.textContent += ', ';}
                    c.textContent += component.value[i].name;
                }
            }
        };

        const filesDropped = (ev) => {
            ev.preventDefault();
            const files = Array.from(ev.dataTransfer.files);
            if (acceptsFiles(files)) {
                component.value = files;
                component.drop(files, component);
                component.element.classList.add('dropped');
                component.element.classList.remove('drag-over');
                showFileNames();
            } else {
                component.element.classList.remove('drag-over');
            }
        }

        const filesSelected = (ev) => {
            if (!acceptsFiles(Array.from(ev.target.files))) return;
            component.value = ev.target.files;
            component.drop(ev.target.files, component);
            component.element.classList.add('dropped');
            showFileNames();
        }

        if (component.html) {
            component.element = DomUtils.create('<div class="file-drop-icon">');
            component.element.innerHTML = component.html;
        } else {
            component.element = DomUtils.create('<div class="file-drop"><span></span><i>Drop a file here</i><b></b></div>');
        }
        component.element.setAttribute('tabindex', '0');
        if (component.aria !== false) component.element.setAttribute('role', 'button');
        component.element.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                component.element.click();
            }
        });
        component.element.addEventListener('click', (ev) => {
            component.clearValue();
            let fileField = DomUtils.create('<input type="file" style="display:none;" />', {
                accept: accept || '*'
            });
            fileField.multiple = component.multiple ?? true;
            document.body.appendChild(fileField);
            fileField.addEventListener('change', (ev) => filesSelected(ev));
            fileField.click();
            fileField.remove();
        });

        component.element.addEventListener('drop', (ev) => {filesDropped(ev);});
        component.element.addEventListener('dragover', (ev) => {
            const items = ev.dataTransfer.items;
            if (items && items.length && items[0].kind === 'file') {
                component.element.classList.add('drag-over');
            }
            ev.preventDefault();
        });

        component.element.addEventListener('dragleave', (ev) => {
            component.element.classList.remove('drag-over');
        });

    }

    addSortable (component) {

        const element = component.element = document.createElement('div');
        const minDist = 8;
        element.classList.add('sortable');
        let drag;

        const moveItem = (item, target) => {
            const children = Array.from(element.children);
            const from = children.indexOf(item);
            const to = children.indexOf(target);
            if (from < 0 || to < 0 || from === to) return;
            if (from < to) {
                target.after(item);
            } else {
                target.before(item);
            }
            if (component.sortChange) component.sortChange(component, from, to);
        };

        const endDrag = () => {
            if (!drag) return;
            drag.item.classList.remove('sorting');
            element.style.userSelect = drag.userSelect;
            drag = null;
        };

        element.addEventListener('pointerdown', (event) => {
            if (drag || event.button !== 0 || event.target.closest('button, input, select, textarea, a')) return;
            const item = Array.from(element.children).find(child => child.contains(event.target));
            if (!item) return;
            drag = { item, pointerId: event.pointerId, x: event.clientX, y: event.clientY, active: false, userSelect: element.style.userSelect };
            element.style.userSelect = 'none';
            element.setPointerCapture(event.pointerId);
        });
        element.addEventListener('pointermove', (event) => {
            if (!drag || event.pointerId !== drag.pointerId) return;
            if (!drag.active && Math.abs(drag.x - event.clientX) + Math.abs(drag.y - event.clientY) < minDist) return;
            drag.active = true;
            drag.item.classList.add('sorting');
            const target = Array.from(element.children).find(child => {
                const rect = child.getBoundingClientRect();
                return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
            });
            if (target) moveItem(drag.item, target);
        });
        element.addEventListener('pointerup', (event) => {
            if (drag && event.pointerId === drag.pointerId) endDrag();
        });
        element.addEventListener('pointercancel', (event) => {
            if (drag && event.pointerId === drag.pointerId) endDrag();
        });
        element.addEventListener('lostpointercapture', endDrag);
        element.addEventListener('keydown', (event) => {
            if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key) || event.target.closest('button, input, select, textarea, a')) return;
            const item = Array.from(element.children).find(child => child.contains(event.target));
            if (!item) return;
            const target = event.key === 'ArrowUp' ? item.previousElementSibling : item.nextElementSibling;
            if (!target) return;
            event.preventDefault();
            moveItem(item, target);
            event.target.focus();
        });

    }

    addCanvas (component) {
        component.element = document.createElement('canvas');
        if (component.width) {
            component.element.setAttribute('width', component.width);
        }
        if (component.height) {
            component.element.setAttribute('height', component.height);
        }
    }

    addOther (component) {
        component.element = document.createElement(component.type);
        if (component.text != null) {
            component.element.textContent = component.text;
        }
        if (component.html != null) {
            component.element.innerHTML = component.html;
        }
    }

    disableEvents () {
        this.eventsDisabled = true;
    }

    enableEvents () {
        this.eventsDisabled = false;
    }

    hide () {
        this.container.style.display = 'none';
    }

    hideComponents (...components) {
        components.forEach((c) => {
            if (typeof c == 'object') {
                c.hide();
            } else {
                this.components[c].hide();
            }
        });
    }

    show () {
        this.container.style.display = '';
    }

    showComponents (...components) {
        components.forEach((c) => {
            if (typeof c == 'object') {
                c.show();
            } else {
                this.components[c].show();
            }
        });
    }

}