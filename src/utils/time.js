/**
 * @module TimeUtils
 */

import StringUtils from './string.js';

export default {

    // Frames to minutes
    frameToMinutes (frame, fps) {
        return this.secondsToMinutes(Math.floor(frame / fps));

    },

    // Convert seconds to m:ss
    secondsToMinutes (seconds) {

        if (isNaN(parseInt(seconds))) {
            return seconds;
        }
        return Math.floor(seconds / 60) + ':' + StringUtils.padLeft(Math.floor(seconds % 60), 2);

    },

    stringToMilliseconds (value, errorResult = 0) {

        if (value == undefined) {
            return errorResult;
        }

        // number notation
        if (typeof value == 'number') {
            return value;
        }
        
        if (value == 'auto') {
            return errorResult;
        }

        value = value.replace(/\[|\]|\(|\)/ig,'').trim();

        // [hh]:mm:ss[:.,]xxx notation
        if (value.indexOf(':') > -1) {

            // Millisecond notation can be ':', ',' or '.'. Replace it with :
            value = value.replace('.', ':').replace(',', ':');

            let milliseconds = 0;

            let parts = value.split(':');
            let time = 0;

            // hours
            if (parts.length == 4) {
                let hours = parseInt(parts[0].substr(0, 2));
                parts.shift();
                time += (isNaN(hours) ? 0 : hours * 1000 * 60 * 60);
            }

            // minutes
            let minutes = parseInt(parts[0].substr(0, 2));
            time += (isNaN(minutes) ? 0 : minutes * 1000 * 60);

            // seconds
            let seconds = (parts.length > 1 ? parseInt(parts[1].substr(0, 2)): 0);
            time += (isNaN(seconds) ? 0 : seconds * 1000);

            // milliseconds (can be 2 or 3 digits)
            if (parts.length > 2) {
                if (parts[2].length == 1) {
                    parts[2] += '00';
                }
                if (parts[2].length == 2) {
                    parts[2] += '0';
                }
                milliseconds = parseInt(parts[2]);
            }

            time += (isNaN(milliseconds) ? 0 : milliseconds);
            
            return time;

        }

        // second.|,fraction notation
        value = value.replace(',','.');
        if (value.indexOf('.') > -1) {
            value = parseFloat(value);
            return (isNaN(value) ? 1000 : value * 1000);
        }

        // Xs seconds notation
        if (value.slice(-1) == 's' && value.slice(-2) != 'ms') {
            value = parseInt(value);
            return (isNaN(value) ? 1000 : value * 1000);
        }

        // Xm minute notation
        if (value.slice(-1) == 'm' && value.slice(-2) !== 'ms') {
            value = parseInt(value);
            return (isNaN(value) ? 60000 : value * 60000);
        }

        let time = parseInt(value);

        // Values from 1 to 10 are interpreted as seconds.
        if (!isNaN(time) && time > 0 && time <= 10) {
            time *= 1000;
        }

        // Values from 11 to 99 are interpreted as tens of milliseconds.
        if (!isNaN(time) && time > 10 && time < 100) {
            time *= 10;
        }

        return (isNaN(time) ? errorResult : time);

    },

    // Shorthand
    stringToMs (value, errorResult = 0) {
        return this.stringToMilliseconds (value, errorResult);
    },

    millisecondsToString (value, showMs = true, altValue = false) {

        if (altValue === true) {
            altValue = 'auto';
        }

        if (altValue !== false && value === altValue) {
            return altValue;
        }

        value = this.stringToMilliseconds(value);
        let minutes = StringUtils.padLeft(Math.floor(value / 1000 / 60), 2);
        let seconds = StringUtils.padLeft(Math.floor(value % 60000 / 1000), 2);
        if (!showMs) {
            return `${minutes}:${seconds}`;
        }
        let milliseconds = StringUtils.padLeft(Math.floor((value % 1000) / 10), 2);
        return `${minutes}:${seconds},${milliseconds}`;

    },

    // Shorthand
    msToString (value, showMs = true, altValue = false) {
        return this.millisecondsToString (value, showMs, altValue);
    },

    secondsToString (value, showMs, altValue) {
        value *= 1000;
        return this.msToString (value, showMs, altValue);
    },

    msToSecondsString (value, suffix = ' sec.') {
        return parseFloat((value / 1000).toFixed(2)) + suffix;
    },

    ago (time) {
        const secondsAgo = (Date.now() - time) / 1000;
        if (secondsAgo < 10) return 'Just now';
        if (secondsAgo < 120) return Math.floor(secondsAgo) + ' seconds ago';
        if (secondsAgo < 7200) return Math.floor(secondsAgo / 60) + ' minutes ago';
        return Math.floor(secondsAgo * 3600) + ' hours ago';
    }

}