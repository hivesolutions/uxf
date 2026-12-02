const assert = require("assert");
require("../../js");

global.document = global.document || global.dom.window.document;
global.window = global.window || global.dom.window;

describe("UxIncrementalField", function() {
    afterEach(() => {
        const jQuery = global.jQuery;
        jQuery("body").removeAttr("data-locale");
    });

    const build = jQuery => {
        jQuery("body").empty();
        jQuery("body").append(
            '<input type="text" class="incremental-field" value="1" data-type="natural" />' +
                '<input type="text" class="other" />'
        );
        jQuery(".incremental-field").uxincrementalfield();
    };

    const press = (jQuery, element, keyCode) => {
        const event = jQuery.Event("keydown");
        event.keyCode = keyCode;
        element.trigger(event);
        return event;
    };

    describe("#basic", function() {
        it("should be defined", () => {
            const jQuery = global.jQuery;
            assert.notStrictEqual(jQuery.fn.uxincrementalfield, undefined);
        });
        it("should name the minus and the plus buttons", () => {
            const jQuery = global.jQuery;

            build(jQuery);

            const minusButton = jQuery(".incremental-field > .button.minus");
            const plusButton = jQuery(".incremental-field > .button.plus");
            assert.strictEqual(minusButton.attr("role"), "button");
            assert.strictEqual(minusButton.attr("tabindex"), "0");
            assert.strictEqual(minusButton.attr("aria-label"), "Decrease");
            assert.strictEqual(plusButton.attr("role"), "button");
            assert.strictEqual(plusButton.attr("tabindex"), "0");
            assert.strictEqual(plusButton.attr("aria-label"), "Increase");
        });
        it("should name the buttons in the locale of the body", () => {
            const jQuery = global.jQuery;

            jQuery("body").attr("data-locale", "pt-pt");
            build(jQuery);

            assert.strictEqual(
                jQuery(".incremental-field > .button.minus").attr("aria-label"),
                "Diminuir"
            );
            assert.strictEqual(
                jQuery(".incremental-field > .button.plus").attr("aria-label"),
                "Aumentar"
            );
        });
    });

    describe("#keyboard", function() {
        it("should increment with the enter key in the plus button", () => {
            const jQuery = global.jQuery;

            build(jQuery);
            const plusButton = jQuery(".incremental-field > .button.plus");
            plusButton.focus();

            press(jQuery, plusButton, 13);

            assert.strictEqual(jQuery(".incremental-field .text-field").val(), "2");
            assert.strictEqual(document.activeElement, plusButton.get(0));
        });
        it("should decrement with the space key in the minus button", () => {
            const jQuery = global.jQuery;

            build(jQuery);
            jQuery(".incremental-field .text-field").uxtextfield("value", { value: "3" });
            const minusButton = jQuery(".incremental-field > .button.minus");
            minusButton.focus();

            press(jQuery, minusButton, 32);

            assert.strictEqual(jQuery(".incremental-field .text-field").val(), "2");
            assert.strictEqual(document.activeElement, minusButton.get(0));
        });
        it("should not change the value with the other keys", () => {
            const jQuery = global.jQuery;

            build(jQuery);
            const plusButton = jQuery(".incremental-field > .button.plus");

            press(jQuery, plusButton, 65);

            assert.strictEqual(jQuery(".incremental-field .text-field").val(), "1");
        });
        it("should not focus the button with a click of the mouse", () => {
            const jQuery = global.jQuery;

            build(jQuery);
            jQuery(".other").focus();
            const plusButton = jQuery(".incremental-field > .button.plus");

            plusButton.click();

            assert.strictEqual(jQuery(".incremental-field .text-field").val(), "2");
            assert.notStrictEqual(document.activeElement, plusButton.get(0));
        });
    });
});
