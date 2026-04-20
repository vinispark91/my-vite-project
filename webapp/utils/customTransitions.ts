import NavContainer from 'sap/m/NavContainer';
import Page from 'sap/m/Page';

/* eslint-disable no-invalid-this */

type Transition = {
    to: (oFromPage: Page, oToPage: Page, fCallback: () => void) => void,
    back: (oFromPage: Page, oToPage: Page, fCallback: () => void) => void
};
const customTransitions: Record<string, Transition> = {};

customTransitions['slideUp'] = {
    //Code based on ui5 slide transition https://github.com/SAP/openui5/blob/master/src/sap.m/src/sap/m/NavContainer.js#L954
    to: function(oFromPage, oToPage, fCallback /*, oTransitionParameters is unused */) {
        oFromPage.addStyleClass('sapMNavItemCenter');
        setTimeout(function() { // iPhone seems to need a zero timeout here, otherwise the to page is black (and may suddenly become visible when the DOM is touched)
            // set the style classes that represent the initial state
            oToPage.addStyleClass('bouvetMNavItemBottom'); // the page to navigate to should be placed just below of the visible area
            oToPage.removeStyleClass('sapMNavItemHidden'); // remove the "hidden" class now which has been added by the NavContainer before the animation was called


            // iPhone needs some time... there is no animation without waiting
            setTimeout(function() {
                let bOneTransitionFinished = false;
                let bTransitionEndPending = true;
                let fAfterTransition = null; // make Eclipse aware that this variable is defined
                fAfterTransition = function() {
                    jQuery(this).unbind('webkitTransitionEnd transitionend');
                    if (!bOneTransitionFinished) {
                        // the first one of both transitions finished
                        bOneTransitionFinished = true;
                    } else {
                        // the second transition now also finished => clean up the style classes
                        bTransitionEndPending = false;
                        oToPage.removeStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter');
                        oFromPage.removeStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemHidden').removeStyleClass('bouvetMNavItemTop');

                        // notify the NavContainer that the animation is complete
                        fCallback();
                    }
                };

                oFromPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);
                oToPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);

                // set the new style classes that represent the end state (and thus start the transition)
                oToPage.addStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemCenter').removeStyleClass('bouvetMNavItemBottom');
                oFromPage.addStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter').addStyleClass('bouvetMNavItemTop');

                setTimeout(function() { // in case rerendering prevented the fAfterTransition call
                    if (bTransitionEndPending) {
                        bOneTransitionFinished = true;
                        fAfterTransition.apply(oFromPage.$().add(oToPage.$()));
                    }
                }, 700);
            }, 150); // this value has been found by testing on actual devices; with "10" there are frequent "no-animation" issues, with "100" there are none, with "50" there are very few
        }, 0); // iPhone seems to need a zero timeout here, otherwise the to page is black (and may suddenly become visible when the DOM is touched)
    },

    back: function(oFromPage, oToPage, fCallback /*, oTransitionParameters is unused */) {
        // set the style classes that represent the initial state
        oToPage.addStyleClass('bouvetMNavItemTop'); // the page to navigate back to should be placed just top of the visible area
        oToPage.removeStyleClass('sapMNavItemHidden'); // remove the "hidden" class now which has been added by the NavContainer before the animation was called
        oFromPage.addStyleClass('sapMNavItemCenter');

        // iPhone needs some time... there is no animation without waiting
        setTimeout(function() {
            let bOneTransitionFinished = false;
            let bTransitionEndPending = true;
            let fAfterTransition = null; // make Eclipse aware that this variable is defined
            fAfterTransition = function() {
                jQuery(this).unbind('webkitTransitionEnd transitionend');
                if (!bOneTransitionFinished) {
                    // the first one of both transitions finished
                    bOneTransitionFinished = true;
                } else {
                    // the second transition now also finished => clean up the style classes
                    bTransitionEndPending = false;
                    oToPage.removeStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter');
                    oFromPage.removeStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemHidden').removeStyleClass('bouvetMNavItemBottom');

                    // notify the NavContainer that the animation is complete
                    fCallback();
                }
            };

            oFromPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);
            oToPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);

            // workaround for bug in current webkit versions: in slided-in elements the z-order may be wrong and will be corrected once a re-layout is enforced
            // see http://code.google.com/p/chromium/issues/detail?id=246965  - still an issue in iOS 6.1.3 as of 03/2015
            if (sap.ui.Device.browser.webkit) {
                setTimeout(function() {
                    oToPage.$().css('box-shadow', '0em 1px 0em rgba(128, 128, 1280, 0.1)'); // add box-shadow
                    setTimeout(function() {
                        oToPage.$().css('box-shadow', ''); // remove it again
                    }, 50);
                }, 0);
            }

            // set the new style classes that represent the end state (and thus start the transition)
            oToPage.addStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemCenter').removeStyleClass('bouvetMNavItemTop'); // transition from left position to normal/center position starts now
            oFromPage.addStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter').addStyleClass('bouvetMNavItemBottom'); // transition from normal position to right position starts now

            setTimeout(function() { // in case rerendering prevented the fAfterTransition call
                if (bTransitionEndPending) {
                    bOneTransitionFinished = true;
                    fAfterTransition.apply(oFromPage.$().add(oToPage.$()));
                }
            }, 700);
        }, 100); // this value has been found by testing on actual devices; with "10" there are frequent "no-animation" issues, with "100" there are none, with "50" there are very few
    }
};

customTransitions['slideDown'] = {
    //Code based on ui5 slide transition https://github.com/SAP/openui5/blob/master/src/sap.m/src/sap/m/NavContainer.js#L954
    to: function(oFromPage, oToPage, fCallback /*, oTransitionParameters is unused */) {
        oFromPage.addStyleClass('sapMNavItemCenter');
        setTimeout(function() { // iPhone seems to need a zero timeout here, otherwise the to page is black (and may suddenly become visible when the DOM is touched)
            // set the style classes that represent the initial state
            oToPage.addStyleClass('bouvetMNavItemTop'); // the page to navigate to should be placed just below of the visible area
            oToPage.removeStyleClass('sapMNavItemHidden'); // remove the "hidden" class now which has been added by the NavContainer before the animation was called


            // iPhone needs some time... there is no animation without waiting
            setTimeout(function() {
                let bOneTransitionFinished = false;
                let bTransitionEndPending = true;
                let fAfterTransition = null; // make Eclipse aware that this variable is defined
                fAfterTransition = function() {
                    jQuery(this).unbind('webkitTransitionEnd transitionend');
                    if (!bOneTransitionFinished) {
                        // the first one of both transitions finished
                        bOneTransitionFinished = true;
                    } else {
                        // the second transition now also finished => clean up the style classes
                        bTransitionEndPending = false;
                        oToPage.removeStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter');
                        oFromPage.removeStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemHidden').removeStyleClass('bouvetMNavItemBottom');

                        // notify the NavContainer that the animation is complete
                        fCallback();
                    }
                };

                oFromPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);
                oToPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);

                // set the new style classes that represent the end state (and thus start the transition)
                oToPage.addStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemCenter').removeStyleClass('bouvetMNavItemTop');
                oFromPage.addStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter').addStyleClass('bouvetMNavItemBottom');

                setTimeout(function() { // in case rerendering prevented the fAfterTransition call
                    if (bTransitionEndPending) {
                        bOneTransitionFinished = true;
                        fAfterTransition.apply(oFromPage.$().add(oToPage.$()));
                    }
                }, 700);
            }, 150); // this value has been found by testing on actual devices; with "10" there are frequent "no-animation" issues, with "100" there are none, with "50" there are very few
        }, 0); // iPhone seems to need a zero timeout here, otherwise the to page is black (and may suddenly become visible when the DOM is touched)
    },

    back: function(oFromPage, oToPage, fCallback /*, oTransitionParameters is unused */) {
        // set the style classes that represent the initial state
        oToPage.addStyleClass('bouvetMNavItemBottom'); // the page to navigate back to should be placed just top of the visible area
        oToPage.removeStyleClass('sapMNavItemHidden'); // remove the "hidden" class now which has been added by the NavContainer before the animation was called
        oFromPage.addStyleClass('sapMNavItemCenter');

        // iPhone needs some time... there is no animation without waiting
        setTimeout(function() {
            let bOneTransitionFinished = false;
            let bTransitionEndPending = true;
            let fAfterTransition = null; // make Eclipse aware that this variable is defined
            fAfterTransition = function() {
                jQuery(this).unbind('webkitTransitionEnd transitionend');
                if (!bOneTransitionFinished) {
                    // the first one of both transitions finished
                    bOneTransitionFinished = true;
                } else {
                    // the second transition now also finished => clean up the style classes
                    bTransitionEndPending = false;
                    oToPage.removeStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter');
                    oFromPage.removeStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemHidden').removeStyleClass('bouvetMNavItemTop');

                    // notify the NavContainer that the animation is complete
                    fCallback();
                }
            };

            oFromPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);
            oToPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);

            // workaround for bug in current webkit versions: in slided-in elements the z-order may be wrong and will be corrected once a re-layout is enforced
            // see http://code.google.com/p/chromium/issues/detail?id=246965  - still an issue in iOS 6.1.3 as of 03/2015
            if (sap.ui.Device.browser.webkit) {
                setTimeout(function() {
                    oToPage.$().css('box-shadow', '0em 1px 0em rgba(128, 128, 1280, 0.1)'); // add box-shadow
                    setTimeout(function() {
                        oToPage.$().css('box-shadow', ''); // remove it again
                    }, 50);
                }, 0);
            }

            // set the new style classes that represent the end state (and thus start the transition)
            oToPage.addStyleClass('bouvetMNavItemSlidingVertical').addStyleClass('sapMNavItemCenter').removeStyleClass('bouvetMNavItemBottom'); // transition from left position to normal/center position starts now
            oFromPage.addStyleClass('bouvetMNavItemSlidingVertical').removeStyleClass('sapMNavItemCenter').addStyleClass('bouvetMNavItemTop'); // transition from normal position to right position starts now

            setTimeout(function() { // in case rerendering prevented the fAfterTransition call
                if (bTransitionEndPending) {
                    bOneTransitionFinished = true;
                    fAfterTransition.apply(oFromPage.$().add(oToPage.$()));
                }
            }, 700);
        }, 100); // this value has been found by testing on actual devices; with "10" there are frequent "no-animation" issues, with "100" there are none, with "50" there are very few
    }
};

customTransitions['slideBack'] = {
    to: function(oFromPage, oToPage, fCallback /*, oTransitionParameters is unused */) {
        oFromPage.addStyleClass('sapMNavItemCenter');
        setTimeout(function() { // iPhone seems to need a zero timeout here, otherwise the to page is black (and may suddenly become visible when the DOM is touched)
            // set the style classes that represent the initial state
            oToPage.addStyleClass('sapMNavItemLeft'); // the page to navigate to should be placed just right of the visible area
            oToPage.removeStyleClass('sapMNavItemHidden'); // remove the "hidden" class now which has been added by the NavContainer before the animation was called


            // iPhone needs some time... there is no animation without waiting
            setTimeout(function() {
                let bOneTransitionFinished = false;
                let bTransitionEndPending = true;
                let fAfterTransition = null; // make Eclipse aware that this variable is defined
                fAfterTransition = function() {
                    jQuery(this).unbind('webkitTransitionEnd transitionend');
                    if (!bOneTransitionFinished) {
                        // the first one of both transitions finished
                        bOneTransitionFinished = true;
                    } else {
                        // the second transition now also finished => clean up the style classes
                        bTransitionEndPending = false;
                        oToPage.removeStyleClass('sapMNavItemSliding').removeStyleClass('sapMNavItemCenter');
                        oFromPage.removeStyleClass('sapMNavItemSliding').addStyleClass('sapMNavItemHidden').removeStyleClass('sapMNavItemRight');

                        // notify the NavContainer that the animation is complete
                        fCallback();
                    }
                };

                oFromPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);
                oToPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);

                // set the new style classes that represent the end state (and thus start the transition)
                oToPage.addStyleClass('sapMNavItemSliding').addStyleClass('sapMNavItemCenter').removeStyleClass('sapMNavItemLeft');
                oFromPage.addStyleClass('sapMNavItemSliding').removeStyleClass('sapMNavItemCenter').addStyleClass('sapMNavItemRight');

                setTimeout(function() { // in case rerendering prevented the fAfterTransition call
                    if (bTransitionEndPending) {
                        bOneTransitionFinished = true;
                        fAfterTransition.apply(oFromPage.$().add(oToPage.$()));
                    }
                }, 400);
            }, 60); // this value has been found by testing on actual devices; with "10" there are frequent "no-animation" issues, with "100" there are none, with "50" there are very few
        }, 0); // iPhone seems to need a zero timeout here, otherwise the to page is black (and may suddenly become visible when the DOM is touched)
    },

    back: function(oFromPage, oToPage, fCallback /*, oTransitionParameters is unused */) {
        // set the style classes that represent the initial state
        oToPage.addStyleClass('sapMNavItemRight'); // the page to navigate back to should be placed just left of the visible area
        oToPage.removeStyleClass('sapMNavItemHidden'); // remove the "hidden" class now which has been added by the NavContainer before the animation was called
        oFromPage.addStyleClass('sapMNavItemCenter');

        // iPhone needs some time... there is no animation without waiting
        setTimeout(function() {
            let bOneTransitionFinished = false;
            let bTransitionEndPending = true;
            let fAfterTransition = null; // make Eclipse aware that this variable is defined
            fAfterTransition = function() {
                jQuery(this).unbind('webkitTransitionEnd transitionend');
                if (!bOneTransitionFinished) {
                    // the first one of both transitions finished
                    bOneTransitionFinished = true;
                } else {
                    // the second transition now also finished => clean up the style classes
                    bTransitionEndPending = false;
                    oToPage.removeStyleClass('sapMNavItemSliding').removeStyleClass('sapMNavItemCenter');
                    oFromPage.removeStyleClass('sapMNavItemSliding').addStyleClass('sapMNavItemHidden').removeStyleClass('sapMNavItemLeft');

                    // notify the NavContainer that the animation is complete
                    fCallback();
                }
            };

            oFromPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);
            oToPage.$().bind('webkitTransitionEnd transitionend', fAfterTransition);

            // workaround for bug in current webkit versions: in slided-in elements the z-order may be wrong and will be corrected once a re-layout is enforced
            // see http://code.google.com/p/chromium/issues/detail?id=246965  - still an issue in iOS 6.1.3 as of 03/2015
            if (sap.ui.Device.browser.webkit) {
                setTimeout(function() {
                    oToPage.$().css('box-shadow', '0em 1px 0em rgba(128, 128, 1280, 0.1)'); // add box-shadow
                    setTimeout(function() {
                        oToPage.$().css('box-shadow', ''); // remove it again
                    }, 50);
                }, 0);
            }

            // set the new style classes that represent the end state (and thus start the transition)
            oToPage.addStyleClass('sapMNavItemSliding').addStyleClass('sapMNavItemCenter').removeStyleClass('sapMNavItemRight'); // transition from left position to normal/center position starts now
            oFromPage.addStyleClass('sapMNavItemSliding').removeStyleClass('sapMNavItemCenter').addStyleClass('sapMNavItemLeft'); // transition from normal position to right position starts now

            setTimeout(function() { // in case rerendering prevented the fAfterTransition call
                if (bTransitionEndPending) {
                    bOneTransitionFinished = true;
                    fAfterTransition.apply(oFromPage.$().add(oToPage.$()));
                }
            }, 400);
        }, 100); // this value has been found by testing on actual devices; with "10" there are frequent "no-animation" issues, with "100" there are none, with "50" there are very few
    }
};


export function addBouvetCustomTransitionsToUI5() {
    log.debug('Adding Bouvet custom transitions to UI5');
    try {
        // TODO add to type
        NavContainer.addCustomTransition('slideUp', customTransitions['slideUp'].to, customTransitions['slideUp'].back);
        NavContainer.addCustomTransition('slideDown', customTransitions['slideDown'].to, customTransitions['slideDown'].back);
        NavContainer.addCustomTransition('slideBack', customTransitions['slideBack'].to, customTransitions['slideBack'].back);
    } catch (ex) {
        log.warn('Failed to addBouvetCustomTransitionsToUI5');
    }
}
