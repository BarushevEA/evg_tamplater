const {getStringFromFile} = require("./getStringFromFile");

/**
 * Single-pass, prefix-safe injection of HTML templates into a JS bundle string.
 *
 * Replaces every marker key of `htmlTemplates` with its template content in ONE
 * regex pass, so a marker that is a prefix of another marker (e.g.
 * APP_EXAMPLE_____MARKER_TASK vs ..._TASK_LIST) can never be substituted twice
 * and corrupt the bundle into self-referencing templates.
 *
 * @param {string} jsFileStr - bundle content to inject into.
 * @param {Object<string, string>} htmlTemplates - marker -> template file name map.
 * @param {(fileName: string) => string} getTemplatePath - resolves a template file name to an absolute path.
 * @returns {string} bundle content with all markers replaced.
 */
exports.injectTemplates = (jsFileStr, htmlTemplates, getTemplatePath) => {
    // Longest keys first: even though a single pass never re-scans replacements,
    // this guarantees the longest marker wins if two keys could overlap.
    const keys = Object.keys(htmlTemplates).sort((a, b) => b.length - a.length);
    // Guard: an empty map would produce an empty regex ("" matches everywhere),
    // so return the bundle unchanged instead of invoking the callback.
    if (keys.length === 0) {
        return jsFileStr;
    }
    const escapedKeys = keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const markerRegex = new RegExp(escapedKeys.join("|"), "g");

    return jsFileStr.replace(markerRegex, (marker) => {
        const fileName = htmlTemplates[marker];
        const templatePath = getTemplatePath(fileName);
        return getStringFromFile(templatePath);
    });
};