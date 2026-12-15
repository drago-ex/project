import naja from 'naja';
import { LiveForm, Nette } from 'live-form-validation';

/* Globals */
window.LiveForm = LiveForm;
window.Nette = Nette;
window.naja = naja;

/*
 * Configure LiveForm before the forms are initialized: a module script runs after the document is parsed, so
 * initOnLoad() sets up the forms at once and LiveForm creates the elements of the messages then; set up with the
 * defaults, a message of a field not directly in its form-error (a file input inside a dropzone) went next to the
 * field instead of to the end of the form-error.
 */
LiveForm.setOptions({
	showMessageClassOnParent: false,
	messageParentClass: 'form-error',
	controlErrorClass: '',
	controlValidClass: '',
	messageErrorClass: 'invalid-feedback fw-semibold',
	enableHiddenMessageClass: 'show-hidden-error',
	disableLiveValidationClass: 'no-live-validation',
	disableShowValidClass: 'no-show-valid',
	messageTag: 'span',
	messageIdPostfix: '_message',
	messageErrorPrefix: '',
	showAllErrors: true,
	showValid: false,
	wait: false
});

/*
 * LiveForm creates the element of a message also for a hidden field (`_do`, the id of an edited record), whose message
 * is never shown; in a grid of a form (`row g-3`) every such element took a gutter and widened the space under the
 * form. The element of a hidden field is hidden too.
 */
const getMessageElement = LiveForm.getMessageElement;
LiveForm.getMessageElement = function (el) {
	const messageEl = getMessageElement.call(this, el);
	if (el.type === 'hidden') {
		messageEl.hidden = true;
	}

	return messageEl;
};

/* Initialize Nette & Naja */
Nette.initOnLoad();
naja.initialize();

/*
 * LiveForm hides the message of a field only on a keydown. A value pasted, chosen from the autofill of the browser
 * or written by some phone keyboards fires none, so the message stayed until the blur, and the blur on the press of
 * the submit button removed it, the button moved up from under the mouse and the click missed it. Any new value
 * hides the message as typing does; the blur validates the field again.
 */
document.addEventListener('input', (event) => {
	const id = event.target instanceof Element ? event.target.getAttribute('data-lfv-message-id') : null;
	const messageEl = id ? document.getElementById(id) : null;
	if (messageEl) {
		messageEl.innerHTML = '';
		messageEl.className = '';
	}
});

/* Register Naja extensions; each entry point registers its own */
export function registerNajaExtensions(...extensions) {
	extensions.forEach(Extension => {
		naja.registerExtension(new Extension());
	});
}
