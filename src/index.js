import Dom from './dom.js';
import TimeUtils from './utils/time.js';
import ColorUtils from './utils/color.js';
import StringUtils from './utils/string.js';
import Components, { Component } from './components.js';

const DomUtils = Dom;

export { Dom, DomUtils, Components, Component, TimeUtils, ColorUtils, StringUtils };

const LiMUI = {
    Dom,
    Components,
    Time: TimeUtils,
    Color: ColorUtils,
    String: StringUtils,
    Component,
};

export default LiMUI;
