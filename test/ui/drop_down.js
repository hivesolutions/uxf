const assert = require("assert");
require("../../js");

global.document = global.document || global.dom.window.document;
global.window = global.window || global.dom.window;

describe("UxDropDown", function() {
    const build = jQuery => {
        jQuery("body").empty();
        jQuery("body").append(
            '<ul class="drop-down" data-name="Options">' +
                "<li>First</li>" +
                "<li>Second</li>" +
                "</ul>"
        );
        jQuery(".drop-down").uxdropdown();
    };

    describe("#basic", function() {
        it("should be defined", () => {
            const jQuery = global.jQuery;
            assert.notStrictEqual(jQuery.fn.uxdropdown, undefined);
        });
        it("should turn the button into a control named by its text", () => {
            const jQuery = global.jQuery;

            build(jQuery);

            const button = jQuery(".drop-down-container > .button-drop-down");
            assert.strictEqual(button.attr("role"), "button");
            assert.strictEqual(button.attr("tabindex"), "0");
            assert.strictEqual(button.attr("aria-label"), undefined);
            assert.strictEqual(button.text(), "Options");
        });
    });

    describe("#keyboard", function() {
        const press = (jQuery, element, keyCode) => {
            const event = jQuery.Event("keydown");
            event.keyCode = keyCode;
            element.trigger(event);
            return event;
        };

        it("should toggle the drop down with the enter key in the button", () => {
            const jQuery = global.jQuery;

            build(jQuery);
            const button = jQuery(".drop-down-container > .button-drop-down");

            press(jQuery, button, 13);
            assert.strictEqual(jQuery(".drop-down-container").hasClass("visible"), true);

            press(jQuery, button, 32);
            assert.strictEqual(jQuery(".drop-down-container").hasClass("visible"), false);
        });
    });
});
