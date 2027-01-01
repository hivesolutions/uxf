const assert = require("assert");
require("../../js");

global.window = global.window || global.dom.window;
global.document = global.document || global.dom.window.document;

global.dom.reconfigure({ url: "https://localhost/" });

describe("UxLinkAsync", function() {
    describe("#basic", function() {
        it("should be defined", () => {
            const jQuery = global.jQuery;
            assert.notStrictEqual(jQuery.uxlinkasync, undefined);
        });
    });

    describe("#logging", function() {
        let ajax = null;

        beforeEach(() => {
            const jQuery = global.jQuery;
            ajax = jQuery.ajax;
            jQuery("body").data("async", true);
        });

        afterEach(() => {
            const jQuery = global.jQuery;
            jQuery.ajax = ajax;
            jQuery("body").removeData("async");
        });

        it("should log the failures of the async links", () => {
            const jQuery = global.jQuery;
            const href = "https://localhost/#failure";

            jQuery.ajax = options => {
                options.error({ status: 500 }, "error", "Internal Server Error");
                return {};
            };
            let result = null;
            const records = capture(() => {
                result = jQuery.uxlinkasync(href, true);
            });

            assert.strictEqual(result, true);
            assert.strictEqual(document.location.href, href);
            assert.deepStrictEqual(records, [
                [
                    "WARNING",
                    "uxlinkasync",
                    "Async link failed, loading it:",
                    [href, 500, "Internal Server Error"]
                ]
            ]);
        });
        it("should not log the aborted async links", () => {
            const jQuery = global.jQuery;
            const href = "https://localhost/#aborted";

            jQuery.ajax = options => {
                options.error({ status: 0 }, "abort", "abort");
                return {};
            };
            let result = null;
            const records = capture(() => {
                result = jQuery.uxlinkasync(href, true);
            });

            assert.strictEqual(result, true);
            assert.strictEqual(document.location.href, href);
            assert.deepStrictEqual(records, []);
        });
    });

    describe("#leaving", function() {
        let ajax = null;
        let requests = null;
        let ends = null;

        beforeEach(() => {
            const jQuery = global.jQuery;
            ajax = jQuery.ajax;
            requests = [];
            ends = 0;
            jQuery.ajax = options => {
                requests.push(options);
                return {};
            };
            jQuery("body").data("async", true);
            jQuery("body").bind("async_end", () => ends++);
            document.location.href = "https://localhost/#current";
        });

        afterEach(() => {
            const jQuery = global.jQuery;
            jQuery.ajax = ajax;
            jQuery("body").removeData("async");
            jQuery("body").unbind("async_end");
        });

        it("should not load the link that fails while the page is being left", () => {
            const jQuery = global.jQuery;

            jQuery.uxlinkasync("https://localhost/#left", true);
            global.window.dispatchEvent(new global.window.Event("beforeunload"));
            const records = capture(() => {
                requests[0].error({ status: 0 }, "error", "");
                requests[0].complete();
            });

            assert.strictEqual(document.location.href, "https://localhost/#current");
            assert.strictEqual(ends, 1);
            assert.deepStrictEqual(records, []);
        });
        it("should load the link that fails after the page has stayed", () => {
            const jQuery = global.jQuery;
            const href = "https://localhost/#stayed";

            jQuery.uxlinkasync("https://localhost/#left", true);
            global.window.dispatchEvent(new global.window.Event("beforeunload"));
            requests[0].error({ status: 0 }, "error", "");
            requests[0].complete();
            jQuery.uxlinkasync(href, true);
            capture(() => requests[1].error({ status: 0 }, "error", ""));
            requests[1].complete();

            assert.strictEqual(document.location.href, href);
            assert.strictEqual(ends, 1);
        });
        it("should only handle the unload while the request is pending", () => {
            const jQuery = global.jQuery;

            const count = listeners(jQuery).length;
            jQuery.uxlinkasync("https://localhost/#pending", true);
            assert.strictEqual(listeners(jQuery).length, count + 1);
            requests[0].complete();
            assert.strictEqual(listeners(jQuery).length, count);
        });
        it("should not ask before the page is left", () => {
            const jQuery = global.jQuery;
            const event = new global.window.Event("beforeunload", { cancelable: true });

            jQuery.uxlinkasync("https://localhost/#pending", true);
            global.window.dispatchEvent(event);
            requests[0].complete();

            assert.strictEqual(event.defaultPrevented, false);
        });
    });
});

const listeners = jQuery => (jQuery._data(global.window, "events") || {}).beforeunload || [];

const capture = callable => {
    const logger = global.Logging.getLogger();
    const handlers = logger.handlers;
    const records = [];
    logger.handlers = [{ handle: record => records.push(record) }];
    try {
        callable();
    } finally {
        logger.handlers = handlers;
    }
    return records.map(record => [
        record.getLevelString(),
        record.getName(),
        record.getMessage(),
        record.getArgs()
    ]);
};
