const assert = require("assert");
require("../../js");

global.document = global.document || global.dom.window.document;
global.window = global.window || global.dom.window;

describe("UxFocus", function() {
    let element = null;

    beforeEach(() => {
        const jQuery = global.jQuery;
        element = jQuery(
            '<div><form id="form">' +
                '<input type="text" name="first" class="focus" data-value="First" value="First" />' +
                '<div class="drop"><input type="text" name="second" value="Second" /></div>' +
                '<a href="#" name="link">Link</a>' +
                '</form><input type="text" name="search" value="Search" /></div>'
        );
        element.appendTo("body");
    });

    afterEach(() => {
        document.activeElement.blur();
        element.remove();
    });

    const field = name => element.find("[name=" + name + "]");
    const active = () => document.activeElement.getAttribute("name");

    describe("#basic", function() {
        it("should be defined", () => {
            const jQuery = global.jQuery;
            assert.notStrictEqual(jQuery.fn.uxfocus, undefined);
        });
        it("should focus the element with the cursor at the end of its value", () => {
            field("first").uxfocus();
            assert.strictEqual(active(), "first");
            assert.strictEqual(field("first")[0].selectionStart, 5);
        });
        it("should move the focus between the fields of a form", () => {
            field("first").uxfocus();
            field("second").uxfocus();
            assert.strictEqual(active(), "second");
        });
    });

    describe("#keep", function() {
        it("should focus the element when nothing is focused", () => {
            field("first").uxfocus({ keep: true });
            assert.strictEqual(active(), "first");
        });
        it("should keep the focus in another field of the form", () => {
            field("second").focus();
            field("first").uxfocus({ keep: true });
            assert.strictEqual(active(), "second");
            assert.strictEqual(field("first").hasClass("focus"), false);
        });
        it("should keep the cursor of the element when it is already focused", () => {
            field("first").focus();
            field("first")[0].setSelectionRange(2, 2);
            field("first").uxfocus({ keep: true });
            assert.strictEqual(active(), "first");
            assert.strictEqual(field("first")[0].selectionStart, 2);
            assert.strictEqual(field("first").hasClass("focus"), true);
        });
        it("should keep the class of the element that contains the focused field", () => {
            const drop = element.find(".drop").addClass("focus");
            field("second").focus();
            drop.uxfocus({ keep: true });
            assert.strictEqual(active(), "second");
            assert.strictEqual(drop.hasClass("focus"), true);
        });
        it("should move the focus from a field that is not of the form", () => {
            field("search").focus();
            field("first").uxfocus({ keep: true });
            assert.strictEqual(active(), "first");
        });
        it("should move the focus from an element of the form that is not a field", () => {
            field("link").focus();
            assert.strictEqual(active(), "link");
            field("first").uxfocus({ keep: true });
            assert.strictEqual(active(), "first");
        });
    });
});
