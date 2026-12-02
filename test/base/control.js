const assert = require("assert");
require("../../js");

global.document = global.document || global.dom.window.document;
global.window = global.window || global.dom.window;

describe("UxControl", function() {
    describe("#basic", function() {
        it("should be defined", () => {
            const jQuery = global.jQuery;
            assert.notStrictEqual(jQuery.fn.uxcontrol, undefined);
        });
        it("should give the semantics of a button with the label", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append('<div class="control"></div>');
            const result = jQuery(".control").uxcontrol("Remove");

            const control = jQuery(".control");
            assert.strictEqual(result.get(0), control.get(0));
            assert.strictEqual(control.attr("role"), "button");
            assert.strictEqual(control.attr("tabindex"), "0");
            assert.strictEqual(control.attr("aria-label"), "Remove");
        });
        it("should keep the text as the name without a label", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append('<div class="control">Options</div>');
            jQuery(".control").uxcontrol();

            const control = jQuery(".control");
            assert.strictEqual(control.attr("role"), "button");
            assert.strictEqual(control.attr("tabindex"), "0");
            assert.strictEqual(control.attr("aria-label"), undefined);
            assert.strictEqual(control.text(), "Options");
        });
        it("should turn each of the elements into a control", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="control first"></div><div class="control second"></div>'
            );
            jQuery(".control").uxcontrol("Remove");

            assert.strictEqual(jQuery(".control.first").attr("role"), "button");
            assert.strictEqual(jQuery(".control.second").attr("role"), "button");
        });
    });

    describe("#keyboard", function() {
        const press = (jQuery, element, keyCode) => {
            const event = jQuery.Event("keydown");
            event.keyCode = keyCode;
            element.trigger(event);
            return event;
        };

        it("should click with the enter key from the keyboard", () => {
            const jQuery = global.jQuery;
            const clicks = [];

            jQuery("body").empty();
            jQuery("body").append('<div class="control"></div>');
            jQuery(".control").uxcontrol("Remove");
            jQuery(".control").click((event, keyboard) => clicks.push(keyboard));

            const event = press(jQuery, jQuery(".control"), 13);

            assert.deepStrictEqual(clicks, [true]);
            assert.strictEqual(event.isDefaultPrevented(), true);
            assert.strictEqual(event.isPropagationStopped(), true);
        });
        it("should click with the space key from the keyboard", () => {
            const jQuery = global.jQuery;
            const clicks = [];

            jQuery("body").empty();
            jQuery("body").append('<div class="control"></div>');
            jQuery(".control").uxcontrol("Remove");
            jQuery(".control").click((event, keyboard) => clicks.push(keyboard));

            const event = press(jQuery, jQuery(".control"), 32);

            assert.deepStrictEqual(clicks, [true]);
            assert.strictEqual(event.isDefaultPrevented(), true);
        });
        it("should not click with the other keys", () => {
            const jQuery = global.jQuery;
            const clicks = [];

            jQuery("body").empty();
            jQuery("body").append('<div class="control"></div>');
            jQuery(".control").uxcontrol("Remove");
            jQuery(".control").click((event, keyboard) => clicks.push(keyboard));

            const tab = press(jQuery, jQuery(".control"), 9);
            const escape = press(jQuery, jQuery(".control"), 27);

            assert.deepStrictEqual(clicks, []);
            assert.strictEqual(tab.isDefaultPrevented(), false);
            assert.strictEqual(escape.isPropagationStopped(), false);
        });
        it("should not propagate the enter key to the parents", () => {
            const jQuery = global.jQuery;
            const keys = [];

            jQuery("body").empty();
            jQuery("body").append('<form class="form"><div class="control"></div></form>');
            jQuery(".control").uxcontrol("Remove");
            jQuery(".form").keydown(event => keys.push(event.keyCode));

            press(jQuery, jQuery(".control"), 13);
            press(jQuery, jQuery(".control"), 65);

            assert.deepStrictEqual(keys, [65]);
        });
        it("should click once when turned into a control again", () => {
            const jQuery = global.jQuery;
            const clicks = [];

            jQuery("body").empty();
            jQuery("body").append('<div class="control"></div>');
            jQuery(".control").uxcontrol("Remove");
            jQuery(".control").uxcontrol("Remove");
            jQuery(".control").click((event, keyboard) => clicks.push(keyboard));

            press(jQuery, jQuery(".control"), 13);

            assert.deepStrictEqual(clicks, [true]);
        });
        it("should not set the keyboard flag in a click of the mouse", () => {
            const jQuery = global.jQuery;
            const clicks = [];

            jQuery("body").empty();
            jQuery("body").append('<div class="control"></div>');
            jQuery(".control").uxcontrol("Remove");
            jQuery(".control").click((event, keyboard) => clicks.push(keyboard));

            jQuery(".control").click();

            assert.deepStrictEqual(clicks, [undefined]);
        });
    });
});
