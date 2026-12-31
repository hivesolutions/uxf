if (typeof require !== "undefined") {
    var jQuery = require("../_compat").jQuery;
}

(function(jQuery) {
    jQuery.fn.uxfocus = function(options) {
        // the default values for the focus
        var defaults = {
            keep: false
        };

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
            // in case the matched object is not defined
            // or in case it's an empty list must return
            // immediately initialization is not meant to
            // be run (corruption may occur)
            if (!matchedObject || matchedObject.length === 0) {
                return;
            }

            // retrieves the complete set of currently focused
            // elements and verifies if they are fields of the form
            // of the elements that are going to be focused, meaning
            // that the user is already filling that form
            var focused = jQuery(":focus");
            var form = focused.closest("form");
            var isFilling = focused.is(":input") && form.has(matchedObject).length > 0;

            // in case the keep option is set and the form is already
            // being filled keeps the focus in its field, removing the
            // trigger focus class from the elements that are not focused,
            // as they would be presented as so
            if (options.keep && isFilling) {
                matchedObject.not(focused).not(focused.parents()).removeClass("focus");
                return;
            }

            // blurs the currently focused elements so that none
            // remain focused, this operation is required otherwise
            // any blur operation in the element would be ignored
            focused.blur();

            // iterates over each of the matched
            // objects to focus on them
            matchedObject.each(function(index, element) {
                // retrieves the element reference
                var _element = jQuery(element);

                // removes the trigger focus class from the element
                // in case this is required it will be processed latter
                // as part of the normal focus processing
                _element.removeClass("focus");

                // focus on the element, this should trigger
                // the proper action in the underlying element
                _element.focus();

                // triges the flush operation in the current element
                // so that all of its internal structures are updated
                // to avoid any sync problem in the cursor
                _element.triggerHandler("flush");

                // retrieves the (data) value from the element (from
                // data value) and then retrieves the length from it
                // and then uses it to set the cursor position
                // on the element (moves the cursor)
                var dataValue = _element.attr("data-value");
                var dataValueLength = dataValue ? dataValue.length : 0;
                _element.uxcursor(dataValueLength);
            });
        };

        /**
         * Registers the event handlers for the created objects.
         */
        var _registerHandlers = function() {};

        // initializes the plugin
        initialize();

        // returns the object
        return this;
    };
})(jQuery);
