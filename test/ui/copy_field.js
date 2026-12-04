const assert = require("assert");
require("../../js");

global.document = global.document || global.dom.window.document;
global.window = global.window || global.dom.window;

describe("UxCopyField", function() {
    describe("#basic", function() {
        it("should be defined", () => {
            const jQuery = global.jQuery;
            assert.notStrictEqual(jQuery.fn.uxcopyfield, undefined);
        });
        it("should be registered as an object", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();

            const result = jQuery(".copy-field").attr("data-object");
            assert.strictEqual(result, "copyfield");
        });
        it("should add the copy button after the value", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();

            const button = jQuery(".copy-field > .copy-field-button");
            assert.strictEqual(button.length, 1);
            assert.strictEqual(button.text(), "Copy");
            assert.strictEqual(button.prev().hasClass("copy-field-value"), true);
        });
        it("should not add a second copy button when applied again", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").uxcopyfield();

            const result = jQuery(".copy-field-button").length;
            assert.strictEqual(result, 1);
        });
    });

    describe("#copy", function() {
        afterEach(() => {
            unsetClipboard();
            unsetCommand();
        });

        it("should write the value to the clipboard and show it as copied", async () => {
            const jQuery = global.jQuery;
            const texts = [];
            const events = [];

            setClipboard({
                writeText: text => {
                    texts.push(text);
                    return Promise.resolve();
                }
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="fd8f6331" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();
            await tick();

            assert.deepStrictEqual(texts, ["fd8f6331"]);
            assert.deepStrictEqual(events, ["copied"]);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copied");
        });
        it("should return to its initial state once the timeout is over", async () => {
            const jQuery = global.jQuery;

            setClipboard({
                writeText: () => Promise.resolve()
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield("default", {
                timeout: 20
            });

            jQuery(".copy-field-button").click();
            await tick(5);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);

            await tick(40);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), false);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copy");
            assert.strictEqual(jQuery(".copy-field").data("timer"), undefined);
        });
        it("should use the timeout of the copy field when it has one", async () => {
            const jQuery = global.jQuery;

            setClipboard({
                writeText: () => Promise.resolve()
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field" data-timeout="20">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();

            jQuery(".copy-field").uxcopyfield("copy");
            await tick(5);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);

            await tick(40);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), false);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copy");
        });
        it("should keep the copied state for the complete timeout of a new copy", async () => {
            const jQuery = global.jQuery;

            setClipboard({
                writeText: () => Promise.resolve()
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield("default", {
                timeout: 40
            });

            jQuery(".copy-field-button").click();
            await tick(25);
            jQuery(".copy-field-button").click();
            await tick(25);

            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copied");

            await tick(40);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), false);
        });
        it("should copy only the value of the clicked field", async () => {
            const jQuery = global.jQuery;
            const texts = [];

            setClipboard({
                writeText: text => {
                    texts.push(text);
                    return Promise.resolve();
                }
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field first">' +
                    '<input type="text" class="copy-field-value" value="first" readonly="readonly" />' +
                    "</div>" +
                    '<div class="copy-field second">' +
                    '<input type="text" class="copy-field-value" value="second" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();

            jQuery(".copy-field.second .copy-field-button").click();
            await tick();

            assert.deepStrictEqual(texts, ["second"]);
            assert.strictEqual(jQuery(".copy-field.first").hasClass("copied"), false);
            assert.strictEqual(jQuery(".copy-field.second").hasClass("copied"), true);
        });
        it("should copy once per click when applied again", async () => {
            const jQuery = global.jQuery;
            const texts = [];
            const events = [];

            setClipboard({
                writeText: text => {
                    texts.push(text);
                    return Promise.resolve();
                }
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));

            jQuery(".copy-field-button").click();
            await tick();

            assert.deepStrictEqual(texts, ["token"]);
            assert.deepStrictEqual(events, ["copied"]);
        });
        it("should restore the contents of a button of the markup", async () => {
            const jQuery = global.jQuery;
            const contents = '<i class="icon"></i>Copy token';

            setClipboard({
                writeText: () => Promise.resolve()
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    '<span class="copy-field-button">' +
                    contents +
                    "</span>" +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield("default", {
                timeout: 20
            });

            jQuery(".copy-field-button").click();
            await tick(5);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copied");

            await tick(40);
            assert.strictEqual(jQuery(".copy-field-button").length, 1);
            assert.strictEqual(jQuery(".copy-field-button").html(), contents);
        });
        it("should select the value when the clipboard is refused and the copy command fails", async () => {
            const jQuery = global.jQuery;
            const events = [];

            setClipboard({
                writeText: () => Promise.reject(new Error("NotAllowedError"))
            });
            setCommand(() => false);

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="fd8f6331" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();
            await tick();

            const value = jQuery(".copy-field-value").get(0);
            assert.deepStrictEqual(events, ["refused"]);
            assert.strictEqual(value.selectionStart, 0);
            assert.strictEqual(value.selectionEnd, "fd8f6331".length);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), false);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copy");
        });
        it("should select the value when there is no clipboard nor copy command", () => {
            const jQuery = global.jQuery;
            const events = [];

            setCommand(undefined);

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="fd8f6331" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();

            const value = jQuery(".copy-field-value").get(0);
            assert.deepStrictEqual(events, ["refused"]);
            assert.strictEqual(value.selectionStart, 0);
            assert.strictEqual(value.selectionEnd, "fd8f6331".length);
        });
        it("should select the value when the clipboard can not write text and the copy command fails", () => {
            const jQuery = global.jQuery;
            const events = [];

            setClipboard({});
            setCommand(() => false);

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();

            const value = jQuery(".copy-field-value").get(0);
            assert.deepStrictEqual(events, ["refused"]);
            assert.strictEqual(value.selectionStart, 0);
            assert.strictEqual(value.selectionEnd, "token".length);
        });
        it("should clear the copied state when a copy is refused", async () => {
            const jQuery = global.jQuery;
            const events = [];

            setClipboard({
                writeText: () => Promise.resolve()
            });
            setCommand(() => false);

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();
            await tick();
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);

            setClipboard({
                writeText: () => Promise.reject(new Error("NotAllowedError"))
            });
            jQuery(".copy-field-button").click();
            await tick();

            assert.deepStrictEqual(events, ["copied", "refused"]);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), false);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copy");
            assert.strictEqual(jQuery(".copy-field").data("timer"), undefined);
        });
        it("should refuse the copy of a field with no value", async () => {
            const jQuery = global.jQuery;
            const texts = [];
            const events = [];

            setClipboard({
                writeText: text => {
                    texts.push(text);
                    return Promise.resolve();
                }
            });

            jQuery("body").empty();
            jQuery("body").append('<div class="copy-field"></div>');
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();
            await tick();

            assert.deepStrictEqual(texts, []);
            assert.deepStrictEqual(events, ["refused"]);
        });
        it("should copy with the copy command when there is no clipboard", () => {
            const jQuery = global.jQuery;
            const commands = [];
            const events = [];

            setCommand(name => {
                commands.push(name);
                return true;
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="fd8f6331" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();

            const value = jQuery(".copy-field-value").get(0);
            assert.deepStrictEqual(commands, ["copy"]);
            assert.deepStrictEqual(events, ["copied"]);
            assert.strictEqual(value.selectionStart, 0);
            assert.strictEqual(value.selectionEnd, "fd8f6331".length);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copied");
        });
        it("should copy with the copy command when the clipboard is refused", async () => {
            const jQuery = global.jQuery;
            const events = [];

            setClipboard({
                writeText: () => Promise.reject(new Error("NotAllowedError"))
            });
            setCommand(() => true);

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();
            await tick();

            assert.deepStrictEqual(events, ["copied"]);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);
        });
        it("should copy with the copy command when the clipboard throws", () => {
            const jQuery = global.jQuery;
            const events = [];

            setClipboard({
                writeText: () => {
                    throw new Error("NotAllowedError");
                }
            });
            setCommand(() => true);

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();

            assert.deepStrictEqual(events, ["copied"]);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);
        });
        it("should refuse the copy when the value is removed before the clipboard answers", async () => {
            const jQuery = global.jQuery;
            const commands = [];
            const events = [];

            setClipboard({
                writeText: () => Promise.reject(new Error("NotAllowedError"))
            });
            setCommand(name => {
                commands.push(name);
                return true;
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();
            jQuery(".copy-field-value").remove();
            await tick();

            assert.deepStrictEqual(commands, []);
            assert.deepStrictEqual(events, ["refused"]);
        });
        it("should select the value when the copy command fails", () => {
            const jQuery = global.jQuery;
            const events = [];

            setCommand(() => false);

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="fd8f6331" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("copied", () => events.push("copied"));
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();

            const value = jQuery(".copy-field-value").get(0);
            assert.deepStrictEqual(events, ["refused"]);
            assert.strictEqual(value.selectionStart, 0);
            assert.strictEqual(value.selectionEnd, "fd8f6331".length);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), false);
            assert.strictEqual(jQuery(".copy-field-button").text(), "Copy");
        });
        it("should select the value when the copy command throws", () => {
            const jQuery = global.jQuery;
            const events = [];

            setCommand(() => {
                throw new Error("SecurityError");
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").bind("refused", () => events.push("refused"));

            jQuery(".copy-field-button").click();

            const value = jQuery(".copy-field-value").get(0);
            assert.deepStrictEqual(events, ["refused"]);
            assert.strictEqual(value.selectionStart, 0);
            assert.strictEqual(value.selectionEnd, "token".length);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), false);
        });
        it("should copy the value through the copy method", async () => {
            const jQuery = global.jQuery;
            const texts = [];

            setClipboard({
                writeText: text => {
                    texts.push(text);
                    return Promise.resolve();
                }
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();

            const result = jQuery(".copy-field").uxcopyfield("copy");
            await tick();

            assert.strictEqual(result, true);
            assert.deepStrictEqual(texts, ["token"]);
            assert.strictEqual(jQuery(".copy-field").hasClass("copied"), true);
        });
        it("should copy each field on its own through the copy method", async () => {
            const jQuery = global.jQuery;
            const texts = [];
            const events = [];

            setClipboard({
                writeText: text => {
                    texts.push(text);
                    return Promise.resolve();
                }
            });

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field first">' +
                    '<input type="text" class="copy-field-value" value="first" readonly="readonly" />' +
                    "</div>" +
                    '<div class="copy-field second">' +
                    '<input type="text" class="copy-field-value" value="second" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field.first").bind("copied", () => events.push("first"));
            jQuery(".copy-field.second").bind("copied", () => events.push("second"));

            jQuery(".copy-field").uxcopyfield("copy");
            await tick();

            assert.deepStrictEqual(texts, ["first", "second"]);
            assert.deepStrictEqual(events, ["first", "second"]);
            assert.strictEqual(jQuery(".copy-field.first").hasClass("copied"), true);
            assert.strictEqual(jQuery(".copy-field.second").hasClass("copied"), true);
            assert.notStrictEqual(
                jQuery(".copy-field.first").data("timer"),
                jQuery(".copy-field.second").data("timer")
            );
        });
    });

    describe("#select", function() {
        it("should select the complete value with a click in it", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="fd8f6331" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();

            jQuery(".copy-field-value").click();

            const value = jQuery(".copy-field-value").get(0);
            assert.strictEqual(value.selectionStart, 0);
            assert.strictEqual(value.selectionEnd, "fd8f6331".length);
        });
    });

    describe("#value", function() {
        it("should retrieve the value of the field", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();

            const result = jQuery(".copy-field").uxcopyfield("value");
            assert.strictEqual(result, "token");
        });
        it("should set the value of the field", () => {
            const jQuery = global.jQuery;

            jQuery("body").empty();
            jQuery("body").append(
                '<div class="copy-field">' +
                    '<input type="text" class="copy-field-value" value="token" readonly="readonly" />' +
                    "</div>"
            );
            jQuery(".copy-field").uxcopyfield();
            jQuery(".copy-field").uxcopyfield("value", {
                value: "other"
            });

            const result = jQuery(".copy-field-value").val();
            assert.strictEqual(result, "other");
        });
    });
});

const tick = (timeout = 10) => new Promise(resolve => setTimeout(resolve, timeout));

const setClipboard = clipboard => {
    Object.defineProperty(global.window.navigator, "clipboard", {
        value: clipboard,
        configurable: true
    });
};

const unsetClipboard = () => {
    delete global.window.navigator.clipboard;
};

const setCommand = command => {
    Object.defineProperty(global.document, "execCommand", {
        value: command,
        configurable: true
    });
};

const unsetCommand = () => {
    delete global.document.execCommand;
};
