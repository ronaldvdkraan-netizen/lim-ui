/**
 * @module ColorUtils
 */

export default new class ColorUtils {

    constructor () {
        this.colors = {
            black: '#000000',
            silver: '#c0c0c0',
            gray: '#808080',
            white: '#ffffff',
            maroon: '#800000',
            red: '#ff0000',
            purple: '#800080',
            fuchsia: '#ff00ff',
            green: '#008000',
            lime: '#00ff00',
            olive: '#808000',
            yellow: '#ffff00',
            navy: '#000080',
            blue: '#0000ff',
            teal: '#008080',
            aqua: '#00FFff',
        }
    }

    isColor (color) {
        if (!color) {
            return false;
        }
        return !!this.getType(color);
 
    }
    
    getType (color) {
        if (!color) {
            return false;
        }
        if (this.isHex(color)) {
            return 'hex';
        }
        if (this.isRGB(color)) {
            return 'rgb';
        }
        if (this.isHSL(color)) {
            return 'hsl';
        }
        return false;
    }

    isHex (color) {
        return (new RegExp(/^#([\da-f]{3}){1,2}$/i).test(color) // HEX
            || new RegExp(/^#([\da-f]{4}){1,2}$/i).test(color) // HEXA
        );
    }

    isRGB (color) {
        return new RegExp(
            /^rgba?\((\s*-?\d+%?\s*[, ]){2}(\s*-?\d+%?\s*,?\s*\)?)([, ]\s*(0?\.\d+)?|1)?\)$/
        ).test(color);
    }

    isHSL (color) {
        color = color.replace('.','');
        return new RegExp(
            /^hsla?\((\s*-?[0-9.]+%?\s*,){2}(\s*-?[0-9.]+%?\s*,?\s*\)?)(,\s*(0?\.\d+)?|1)?\)$/
        ).test(color);
    }

    isUrl (fill) {
        return (new RegExp(/^url\(['"]?#[a-zA-Z0-9\-_]+['"]?\)$/).test(fill));
    }

    isImage (fill) {
        return (this.getFillUrlType(fill) == 'image');
    }

    toHex (color) {
        return this.objectToHex(this.toObject(color));
    }

    toObject (color) {
        
        if (typeof color == 'object') {
            return color;
        }

        if (this.isHex(color)) {
            return this.hexToObject(color);
        }
        if (this.isRGB(color)) {
            return this.rgbToObject(color);
        }
        if (this.isHSL(color)) {
            return this.hslToObject(color);
        }
        return null;
    }

    parseColor (color) {
        // Handle empty, null, or 'none'
        if (!color || color === 'none') {
            return null;
        }

        // Try to convert to object format
        const colorObj = this.toObject(color);
        
        if (!colorObj) {
            return null;
        }

        // Convert to hex and extract opacity
        const hex = this.objectToHex(colorObj);
        const opacity = colorObj.a !== undefined ? colorObj.a : 1;

        return {
            r: colorObj.r,
            g: colorObj.g,
            b: colorObj.b,
            hex: hex,
            opacity: opacity
        };
    }

    rgbToObject (color) {

        let result = color.replace(/, | |\//ig,',');
        result = result.replace(',,',',');
        const rgba = result.replace(/[^0-9%,.]/ig,'').split(',');

        if (rgba.length == 3) {
            rgba.push(1);
        } else {
            rgba[3] = parseFloat(rgba[3]);
        }
        if (rgba.length != 4) {
            return null;
        }
        for (let i = 0; i < 3; i++) {
            if (rgba[i].indexOf('%') == -1) {
                rgba[i] = parseFloat(rgba[i]);
            } else {
                rgba[i] = Math.round((parseInt(rgba[i]) * 0.01) * 255);
            }
        }
        return({r: rgba[0],g: rgba[1],b: rgba[2],a: rgba[3]});
    }

    hexToObject (color) {
        let result;
        if (color.length < 6) {
            result = /^#?([a-f\d]{1})([a-f\d]{1})([a-f\d]{1})([a-f\d]{1})?$/i.exec(color);
        } else {
            result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})?$/i.exec(color);
        }
        if (result.length !== 5) {
            return null;
        }
        result.shift();
        let rgba = result.map(
            hex => parseInt((hex === undefined ? 'FF' : (hex + hex).substring(0,2)), 16)
        );
        return {r:rgba[0],g:rgba[1],b:rgba[2],a:rgba[3]};
    }

    hslToObject (color) {
        const hsla = color.replace(/[^0-9%,.]/ig,'').split(',');
        for (let i = 0; i < hsla.length; i ++) {
            if (hsla[i].indexOf('%') > 0) {
                hsla[i] = parseFloat(hsla[i].replace('%','')) / 100;
            }
            hsla[i] = parseFloat(hsla[i]);
        }

        if (hsla.length < 3) {
            return null;
        }
        let h = hsla[0], s = hsla[1], l = hsla[2];
        let a = s * Math.min(l,1-l);
        let f = (n, k = (n+h/30) %12) => l -  a * Math.max(Math.min(k-3,9-k,1),-1);
        let alpha = hsla.length > 3 ? hsla[3] : 1;
        return {r: parseInt(f(0) * 255), g: parseInt(f(8) * 255), b: parseInt(f(4) * 255), a: alpha};
    }

    objectToHex (obj) {
        if (!obj) {
            return null;
        }
        let hexStr = '#' + [obj.r,obj.g,obj.b].map((c) => (
            c.toString(16).padStart(2, '0')
        )).join('');
        if (obj.a != null && obj.a < 1) {
            hexStr += obj.a.toString(16).padStart(2,'0');
        }
        return hexStr;
    }

    getFillUrlData (fill) {
        if (!this.isUrl(fill)) {
            return null;
        }
        let id = fill.replace(/^url\('?"?|^'?"?\)$|[^a-zA-Z0-9\-_#]/ig,'');
        if (id.length < 2 || id.charAt(0) !== '#') {
            return null;
        }
        let pattern = document.getElementById(id.replace('#',''));
        if (pattern.tagName != 'pattern') {
            return null;
        }
        let child = pattern.firstChild;
        if (!child) {
            return null;
        }
        return {
            element: pattern,
            child: child,
            type: child.tagName
        }
    }

    getFillUrlType (fill) {
        const data = this.getFillUrlData(fill);
        return (data == null ? '' : data.type); 
    }
    
    difference (colorA, colorB) {
        const a = this.toObject(colorA);
        const b = this.toObject(colorB);
        if (!a?.r == null || !b?.r == null) {
            return Infinity;
        }
        return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
    }

    sanitize (string, allowUrl = true) {

        if (string === '') {
            return '';
        }

        // Only keep alphanumeric and _-#(),
        string = string.replace(/[^A-Za-z0-9_\-#(),]+/g, '');
        
        // Convert color keywords to hex rgb
        if (this.colors[string]) {
            string = this.colors[string];
        }
               
        if (!this.isColor(string) && !(allowUrl && this.isUrl(string))) {
            // Did user forget to input a # before a hex value?
            string = '#' + string;
            if (!this.isHex(string)) {
                // Input isn't a valid color or fill, return an empty string
                return '';
            }
        }

        return string;

    }

    // Return a random bright color (use HSL, return object)
    random (saturation = 1, lightness = 0.5) {
        let degree = Math.floor(Math.random() * 360);
        return this.toObject(`hsl(${degree}, ${saturation}, ${lightness})`);
    }

    randomHex () {
        return this.objectToHex(this.random());
    }

}