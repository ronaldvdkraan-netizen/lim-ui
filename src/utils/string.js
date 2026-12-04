/**
 * @module StringUtils
 */

export default new class StringUtils {

    capitalize (string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    // Let the browser escape text before reading it as HTML.
    toText (string) {
        var tmp = document.createElement("p");
        tmp.textContent = string;
        return tmp.innerHTML;
    }

    lineBreaksToHTML (text) {
        return text.replace(/\r?\n/g, '<br>');
    }

    // Convert a very small subset of markup to safe HTML
    simpleMarkupToHTML (text) {
        let html = this.toText(String(text ?? ''));
        html = html.replace(/^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*[ \t]*$/gm, (match, hashes, heading) => `<h${hashes.length}>${heading}</h${hashes.length}>`);
        html = html.replace(/^ {0,3}(?:\*[ \t]*){3,}$/gm, '<hr>');
        html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
        html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
        html = this.lineBreaksToHTML(html);
        return html;
    }
    
    toClassName (string, nonAlphaNumericChar, maxLength) {
        string = string.replace(/ /g,'-').replace(/[^0-9A-Za-z\-_]/g, '');
        if (maxLength && string.length > maxLength) {
            string = string.substring(0, maxLength);
        }
        return (nonAlphaNumericChar ? string.replace(/-|_/g, nonAlphaNumericChar): string);
    }
    
    // Not suitable for security-sensitive tokens.
    random (length) {
        return [...Array(length)].map(() => Math.random().toString(36)[2]).join('');
    }

    padLeft (string, max, char = '0') {
        return string.toString().length < max ? this.padLeft(char + string, max, char) : string;
    }

    singleSpaces (text) {
        return text.replace(/\s\s+/g, ' ');
    }

    toLinesArray (text, trim = true) {
        let lines = text.split(/\r?\n/);
        if (trim) {
            for (let i = 0; i < lines.length; i++) {
                lines[i] = lines[i].trim();
            }
        }
        return lines;
    }

    wordCount (text) {
        let words = text.match(/\S+/g);
        return (words ? words.length : 0);
    }

    getTextBetween (text, fromStr, toStr) {
        if (text.indexOf(fromStr) === -1 || text.indexOf(toStr) === -1) {
            return false;
        }
        return text.substring(text.indexOf(fromStr) + fromStr.length, text.indexOf(toStr))
    }

}