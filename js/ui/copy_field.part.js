if (typeof require !== "undefined") {
    var jQuery = require("../_compat").jQuery;
}

/**
 * jQuery copy field plugin, this jQuery plugin provides the base
 * infra-structure for the creation of a copy field component.
 *
 * The copy field shows a read-only value with a button that writes
 * it to the clipboard, falling back to the (legacy) copy command of
 * the document when the clipboard is refused or unavailable, and to
 * the selection of the value (for a manual copy) when it fails too.
 *
 * @name uxf-copy-field.js
 * @author João Magalhães <joamag@hive.pt>
 * @version 1.0
 * @category jQuery plugin
 * @copyright Copyright (c) 2008-2024 Hive Solutions Lda.
 * @license Apache License, Version 2.0 - http://www.apache.org/licenses/
 */
(function(jQuery) {
    jQuery.fn.uxcopyfield = function(method, options) {
        // the default values for the copy field, the timeout
        // being the time (in milliseconds) the copied state
        // is kept, before getting back to the initial one
        var defaults = {
            timeout: 2000
        };

        // sets the default method value
        method = method || "default";

        // sets the default options value
        options = options || {};

        // constructs the options
        options = jQuery.extend(defaults, options);

        // sets the jquery matched object
        var matchedObject = this;

        /**
         * Initializer of the plugin, runs the necessary functions to initialize
         * the structures.
         */
        var initialize = function() {
            _appendHtml();
            _registerHandlers();
        };

        /**
         * Creates the necessary HTML for the component.
         */
        var _appendHtml = function() {
            // sets the data object reference in the selected objects
            // so that they may be used latter
            matchedObject.uxobject("copyfield");

            // retrieves the (localized) text of the button that
            // copies the value of the field
            var copy = jQuery.uxlocale("Copy");

            // iterates over all the matched objects to add the
            // button that copies their value (in case they don't
            // have one already, avoiding duplicated buttons)
            matchedObject.each(function(index, element) {
                // retrieves the element reference and the
                // button that may already be contained in it
                var _element = jQuery(element);
                var button = jQuery(".copy-field-button", _element);

                // creates the button that copies the value and
                // adds it to the end of the copy field, in case
                // there's none in it already
                if (button.length === 0) {
                    button = jQuery('<span class="copy-field-button"></span>');
                    button.text(copy);
                    _element.append(button);
                }

                // keeps the (initial) contents of the button, so that
                // they are restored once the copied state is over
                if (button.data("label") === undefined) {
                    button.data("label", button.html());
                }
            });
        };

        /**
         * Registers the event handlers for the created objects.
         */
        var _registerHandlers = function() {
            // filters the copy fields that are already registered (to avoid
            // a double registration, that would copy the value more than
            // once per click) and marks the remaining ones as registered
            var elements = matchedObject.filter(function(index) {
                var _element = jQuery(this);
                var isRegistered = _element.data("registered") || false;
                return isRegistered === false;
            });
            elements.data("registered", true);

            // retrieves the values and the buttons of the
            // copy fields to register them for their clicks
            var value = jQuery(".copy-field-value", elements);
            var button = jQuery(".copy-field-button", elements);

            // registers the value for the click event so that the
            // complete value is selected, ready to be copied
            value.click(function() {
                // retrieves the current element and selects its
                // complete value (text) for a manual copy
                var element = jQuery(this);
                _selectValue(element);
            });

            // registers the button for the click event so that the
            // value of its copy field is copied to the clipboard
            button.click(function() {
                // retrieves the current element and uses it to retrieve
                // the copy field it belongs to, copying its value
                var element = jQuery(this);
                var copyField = element.parents(".copy-field");
                _copy(copyField, options);
            });
        };

        var _copy = function(matchedObject, options) {
            // retrieves the value of the copy field, the text that
            // is going to be written to the clipboard, refusing the
            // copy in case the copy field has no value at all
            var value = jQuery(".copy-field-value", matchedObject);
            var text = value.val();
            if (value.length === 0) {
                _refuse(matchedObject, options);
                return;
            }

            // retrieves the clipboard of the browser, falling back to
            // the copy command in case it's not available (eg: an old
            // browser or a page served without a secure context)
            var clipboard = window.navigator && window.navigator.clipboard;
            if (!clipboard || !clipboard.writeText) {
                _command(matchedObject, options);
                return;
            }

            // writes the text to the clipboard, falling back to the copy
            // command in case the clipboard fails at once (eg: a clipboard
            // that throws instead of rejecting the write)
            var promise = null;
            try {
                promise = clipboard.writeText(text);
            } catch (exception) {
                _command(matchedObject, options);
                return;
            }

            // marks the copy field as copied once the clipboard takes the
            // text, falling back to the copy command in case it's refused,
            // which is then run out of the click (so some browsers refuse
            // it as well, eg: Safari, leaving the value selected instead)
            promise.then(
                function() {
                    _copied(matchedObject, options);
                },
                function() {
                    _command(matchedObject, options);
                }
            );
        };

        var _command = function(matchedObject, options) {
            // refuses the copy in case the value is no longer in the
            // document (eg: removed while the clipboard was answering),
            // as the copy command would copy the other selection of
            // the page instead
            var value = jQuery(".copy-field-value", matchedObject);
            var _value = value.get(0);
            if (!_value || !jQuery.contains(document.documentElement, _value)) {
                _refuse(matchedObject, options);
                return;
            }

            // selects the complete value of the copy field and tries to
            // copy it with the (legacy) copy command of the document,
            // refusing the copy in case the command is not supported,
            // is not allowed or fails (the value is left selected)
            _selectValue(value);
            var result = false;
            try {
                result = document.execCommand ? document.execCommand("copy") : false;
            } catch (exception) {
                // the copy command is not allowed in the current
                // context, the copy is refused (as the result)
            }
            if (result) {
                _copied(matchedObject, options);
            } else {
                _refuse(matchedObject, options);
            }
        };

        var _copied = function(matchedObject, options) {
            // retrieves the button of the copy field and the (localized)
            // text of its copied state
            var button = jQuery(".copy-field-button", matchedObject);
            var copied = jQuery.uxlocale("Copied");

            // retrieves the timeout of the copied state of the copy field,
            // defaulting to the one of the options in case it's not set
            var timeout = matchedObject.attr("data-timeout")
                ? parseInt(matchedObject.attr("data-timeout"))
                : options.timeout;

            // clears the (possible) timer of a previous copy, so that
            // the copied state is kept for the complete timeout
            var timer = matchedObject.data("timer");
            timer && clearTimeout(timer);

            // marks the copy field as copied, changing the text of its
            // button and triggering the copied event
            matchedObject.addClass("copied");
            button.text(copied);
            matchedObject.triggerHandler("copied");

            // schedules the return of the copy field to its initial
            // state, once the timeout of the copied state is over
            timer = setTimeout(function() {
                _reset(matchedObject);
            }, timeout);
            matchedObject.data("timer", timer);
        };

        var _refuse = function(matchedObject, options) {
            // returns the copy field to its initial state (it may be
            // in the copied state of a previous copy) and triggers the
            // refused event, as neither the clipboard nor the copy
            // command took the value
            _reset(matchedObject);
            matchedObject.triggerHandler("refused");
        };

        var _reset = function(matchedObject) {
            // clears the (possible) timer of the copied state and returns
            // the copy field to its initial state, restoring the initial
            // contents of its button
            var button = jQuery(".copy-field-button", matchedObject);
            var timer = matchedObject.data("timer");
            timer && clearTimeout(timer);
            matchedObject.removeData("timer");
            matchedObject.removeClass("copied");
            button.html(button.data("label"));
        };

        var _selectValue = function(value) {
            // focuses the value and selects its complete text, using
            // the native element (the selection is not in jQuery)
            var _value = value.get(0);
            _value.focus();
            _value.select();
        };

        var _value = function(matchedObject, options) {
            // retrieves the element of the value of the copy field
            // and tries to retrieve the value from options
            var element = jQuery(".copy-field-value", matchedObject);
            var value = options.value;

            // in case it's a "normal" get operation (no value defined),
            // the current value of the copy field should be returned
            if (value === undefined) {
                return element.val();
            }

            // otherwise the "target" value is valid and the operation is
            // considered to be a set one, updating the value of the field
            element.val(value);
        };

        // switches over the method
        switch (method) {
            case "value":
                // retrieves the value and returns it to
                // the caller method for proper handling
                var value = _value(matchedObject, options);
                return value;

            case "copy":
                // copies the value of each copy field to the
                // clipboard (as the click in its button), each
                // one with its own value and copied state
                matchedObject.each(function(index, element) {
                    var _element = jQuery(element);
                    _copy(_element, options);
                });
                return true;

            case "default":
                // initializes the plugin
                initialize();
                break;
        }

        // returns the object
        return this;
    };
})(jQuery);
