/**
 * @module DomUtils
 */

export default new class DomUtils {

    svgTags = new Set([
        'svg', 'path', 'circle', 'ellipse', 'rect', 'mask', 'image', 'g',
        'line', 'text', 'pattern', 'defs', 'filter', 'effect', 'foreignObject'
    ]);

    svgCamelCaseAttributes = new Set([
        'viewBox',
        'preserveAspectRatio',
        'pathLength',
        'markerWidth',
        'markerHeight',
        'refX',
        'refY',
        'lengthAdjust',
        'textLength',
        'startOffset',
        'spreadMethod',
        'viewTarget',
        'filterRes'
    ]);

    create (input, attrs) { 

        let el;

        // Parse HTML string
        if (input.indexOf('<') === 0) {
            let placeholder = document.createElement('div');
            placeholder.innerHTML = input;
            el = placeholder.firstChild;

        // Use namespace for svg elements
        } else if (this.isSVGElement(input)) {
            el = document.createElementNS("http://www.w3.org/2000/svg", input);
        // Create element of Tagname
        } else {
            el = document.createElement(input);
        }

        if (attrs) {
            this.setAttributes(el, attrs);
        }

        return el;

    }

    clone (source, attrs, deep = true) {
        
        const el = source.cloneNode(deep);
        if (attrs) {
            this.setAttributes(el, attrs);
        }
        return el;

    }

    isSVGElement (el) {
        const tag = (typeof el === 'string' ? el : el.tagName);
        return this.svgTags.has(tag.toLowerCase()) || tag.substring(0, 2) === 'fe';
    }

    setAttributes (el, attrs) {

        for(var key in attrs) {

            let value = attrs[key];

            if (value === undefined || value === null) {
                continue;
            }
 
            if (key == 'html') {
                el.innerHTML = value;
                continue;
            }
            if (key == 'text') {
                el.appendChild(document.createTextNode(value));
                continue;
            }
            if (key == 'append') {
                if (Array.isArray(value)) {
                    value.forEach((child) => (el.append(child)))
                } else {
                    el.appendChild(value);
                }
                continue;
            }
            if (key == 'insertBefore') {
                value.parentNode.insertBefore(el, value);
            }
            if (key == 'insertAfter') {
                value.parentNode.insertAfter(el, value);
            }
            if (key == 'parent' || key == 'wrapper') {
                value.appendChild(el);
                continue;
            }
            if (key == 'styles' && typeof value === 'object') {
                this.setStyles(el, value);
                continue;
            }
            if (Array.isArray(value)) {
                value = value.join(' ');
            }
            if (key == 'classAdd') {
                this.addClass(el, value);
                continue;
            }
            if (key == 'checked') {
                el.checked = value;
                continue;
            }
            if (key == 'click' || key == 'change') {
                el.addEventListener(key, value);
                continue;
            }
            if (typeof value === 'object') {
                continue;
            }
            const attrName = (this.getCase(el, key) === 'camel' ? key : this.toKebabCase(key));
            el.setAttribute(attrName, value);
        }

        return el;

    }

    toKebabCase (str) {
        return str.split(/(?=[A-Z])/).join('-').toLowerCase();
    }

    getCase (el, attr) {
        if (!attr || !/[A-Z]/.test(attr)) {
            return 'kebab';
        }

        if (!this.isSVGElement(el)) {
            return 'kebab';
        }

        const tag = (typeof el === 'string' ? el : el.tagName || '').toLowerCase();
        if (tag.substring(0, 2) === 'fe') {
            return 'camel';
        }

        if (this.svgCamelCaseAttributes.has(attr)) {
            return 'camel';
        }

        // Many structural SVG attrs are camelCase and end with Units/Transform.
        if (/(Units|Transform)$/.test(attr)) {
            return 'camel';
        }

        return 'kebab';
    }
 
    select (input) {
        if (typeof input == 'string') {
            return document.querySelector(input);
        }
        return input;
    }

    selectAll (input) {
        return document.querySelectorAll(input);
    }

    getAttributes (el) {
        let attributes = {};
        for (var attrs = el.attributes, i = 0, n = attrs.length; i < n; i ++) {
            attributes[attrs[i].nodeName] = attrs[i].nodeValue;
        }
        return attributes;
    }

    setStyles (el, styles) {
        for(var key in styles) {
            el.style[key.split(/(?=[A-Z])/).join('-').toLowerCase()] = styles[key];
        }
        return el;
    }
    
    addClass (el, classes) {
        let classList = classes.split(' ');
        for (let i = 0; i < classList.length; i++) {
            el.classList.add(classList[i]);
        }
        return el;
    }

    removeClass (el, classes) {
        let classList = classes.split(' ');
        for (let i = 0; i < classList.length; i++) {
            el.classList.remove(classList[i]);
        }
        return el;
    }
    
    addRemoveClass (el, add, remove) {
        this.addClass(el, add);
        this.removeClass(el, remove);
        return el;
    }

    wrap (el, wrapper) {
        if (typeof wrapper == 'string' || wrapper.tagName) {
            wrapper = this.create(wrapper);
        }
        el.after(wrapper);
        wrapper.append(el);
    }

    addEventListeners (element, triggers, func, options) {
        triggers.split(' ').forEach((event) => {
            element.addEventListener(event, func, options);
        });
    }

    remove (el) {
        if (!el || !el.parentNode) return;
        el.parentNode.removeChild(el);
    }

    getUniqueId (lengthOrId = 6) {

        let id;

        // Increment until we find a unique id
        if (typeof lengthOrId === 'string') {
            id = lengthOrId;
            if (document.getElementById(id)) {
                let i = 1;
                while (document.getElementById(id + i)) {
                    i++;
                }
                id = id + i;
            }
            
        // Generate an ID, then add a suffix if it already exists.
        } else {
            // Start with letter
            let first = ('abcdefghijklmnopqrstuvwxyz')[Math.floor(Math.random() * 26)];
            let length = lengthOrId;
            // Random alphanumeric string
            id = first + Math.random().toString(36).substring(2, length + 1);
            id = this.getUniqueId(id);
        }

        return id;    
            
    }

    autoHeight (textarea) {
        
        const setHeight = function() {
            textarea.style.height = '';
            textarea.style.height = textarea.scrollHeight + 3 + 'px';    
        }

        textarea.addEventListener('input', () => {
            setHeight();
        });

        setHeight();

    }

    // Get the client X and Y (or Touch X and Y on mobile) from a click/touch/drag/hover event
    getEventPosition (event, localElement, getFraction) {

        let point = {};

        if (event.touches && event.touches.length && event.touches[0].clientX) {
            // Mobile
            point.x = event.touches[0].clientX;
            point.y = event.touches[0].clientY;
        } else {
            // Desktop
            point.x = event.clientX;
            point.y = event.clientY;
        }

        // Convert to local {x,y} on default
        if (localElement) {
            let g = {x: point.x, y: point.y} 
            point = this.absToLocalPoint(point.x, point.y, localElement);
            point.screen = g;
            // Convert the pixel position to fractions
            if (getFraction) {
                let rect = this.getRect(localElement, true);
                point.x =  point.x / rect.width;
                point.y = point.y / rect.height;
            }
        }
    
        return point;

    }

    // Convert a global clientX and clientY coordinate to the local position of an element
    absToLocalPoint (x, y, element) {
        let elementRect = this.getRect(element, true);
        x -= elementRect.left;
        y -= elementRect.top;
        return {x: x, y: y};
    }

    // Get the bounding client rectangle of one or multiple dom elements
    getRect (element, readonly, relativeTo) {
        
        if (element.node) {
            element = element.node;
        }

        // Get bounding box of multiple paths
        if (Array.isArray(element)) {
            // Don't calc empty object
            if (!element.length) {
                return false;
            }

            // Start value
            let bbox = {
                bottom: 0,
                left: Infinity,
                right: 0,
                top: Infinity
            }

            for (var i = 0; i < element.length; i ++) {
                var elBBox = this.getRect((element[i].node || element[i].path.node), true, relativeTo);
                if (elBBox.bottom > bbox.bottom) bbox.bottom = elBBox.bottom;
                if (elBBox.left < bbox.left) bbox.left = elBBox.left;
                if (elBBox.right > bbox.right) bbox.right = elBBox.right;
                if (elBBox.top < bbox.top) bbox.top = elBBox.top;
            }
            bbox.x = bbox.left;
            bbox.y = bbox.top;
            bbox.width = bbox.right - bbox.left;
            bbox.height = bbox.bottom - bbox.top;
            return bbox;

        }

        // Temporarily disable clippaths
        let cp = null;
        if (element.hasAttribute('clippath')) {
            console.log('temp removed clippath');
            cp = element.getAttribute('clippath');
            element.removeAttribute('clippath');
        }

        // Get the bounding box of an element
        if (readonly && !relativeTo) {
            // return getter; slightly faster but values can't be modified
            if (cp) {
                element.setAttribute('clippath', cp);
                return element.getBoundingClientRect();
            }
            return element.getBoundingClientRect();
        }

        let bbox = element.getBoundingClientRect();
        if (cp) element.setAttribute('clippath', cp);

        if (relativeTo) {
            let elementRect = this.getRect(relativeTo, true);
            return {
                bottom: bbox.bottom - elementRect.top,
                height: bbox.height,
                left: bbox.left - elementRect.left,
                right: bbox.right - elementRect.left,
                top: bbox.top - elementRect.top,
                width: bbox.width,
                x: bbox.x - elementRect.left,
                y: bbox.y - elementRect.top
            }
        }

        return {
            bottom: bbox.bottom,
            height: bbox.height,
            left: bbox.left,
            right: bbox.right,
            top: bbox.top,
            width: bbox.width,
            x: bbox.x,
            y: bbox.y
        }

    }

    rectToFractions (rect, bounds, keepInBounds) {

        var fractions = {
            x: + ((rect.left - bounds.left) / bounds.width).toFixed(3),
            y: + ((rect.top - bounds.top) / bounds.height).toFixed(3),
            height: + ((rect.height / bounds.height)).toFixed(3),
            width: + ((rect.width / bounds.width)).toFixed(3)
        }

        // Clamp the number between 0 and 1
        if (keepInBounds) {
            fractions.x = Math.min(1, Math.max(0, fractions.x));
            fractions.y = Math.min(1, Math.max(0, fractions.y));
            fractions.height = Math.min(1, Math.max(0, fractions.height));
            fractions.width = Math.min(1, Math.max(0, fractions.width));
        }

        return fractions;
    }

}