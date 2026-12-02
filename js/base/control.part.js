if (typeof require !== "undefined") {
    var jQuery = require("../_compat").jQuery;
}

(function(jQuery) {
    jQuery.fn.uxcontrol = function(label) {
        // retrieves the reference to the object in context
        // the one that is going to be turned into a control
        var matchedObject = this;

        // iterates over the complete set of selected elements
        // in order to give each of them the button behaviour
        matchedObject.each(function(index, element) {
            // retrieves the reference to the current element
            // in iteration that is going to be turned into a control
            var _element = jQuery(this);

            // verifies if the element has already been turned into a
            // control and if that's the case returns immediately to
            // avoid registering the key handler more than once
            var isControl = _element.data("control");
            if (isControl) {
                return;
            }
            _element.data("control", true);

            // sets the semantics of a button in the element, so that it
            // is announced by assistive technology and reachable with the
            // keyboard, with its accessible name (label) in case one is
            // provided, otherwise its text is used as its name
            _element.attr("role", "button");
            _element.attr("tabindex", "0");
            label && _element.attr("aria-label", label);

            // registers for the key down event in the element so that
            // both the enter and the space keys run the same handlers as
            // the click, avoiding the default behaviour of the keys (eg:
            // the scroll of the space key or the submit of the enter key)
            // and letting the handlers know the click came from the keyboard
            _element.keydown(function(event) {
                // retrieves the element
                var element = jQuery(this);

                // retrieves the key value
                var keyValue = event.keyCode
                    ? event.keyCode
                    : event.charCode
                    ? event.charCode
                    : event.which;

                // in case the key is neither the enter nor
                // the space, nothing should be done
                if (keyValue !== 13 && keyValue !== 32) {
                    return;
                }

                // stops the event propagation and prevents its default
                // behaviour, then triggers the click on the element with
                // the keyboard flag set as its (extra) parameter
                event.stopPropagation();
                event.preventDefault();
                element.trigger("click", [true]);
            });
        });

        // returns the current context so that it may be used in
        // a chain based processing operation (as expected)
        return this;
    };
})(jQuery);
