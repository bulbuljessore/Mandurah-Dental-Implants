/* Mandurah Dental Implant Centre — measurement + call tracking
   Wire-up notes for launch:
   1. Replace GA4_ID with the live GA4 measurement ID (G-XXXXXXXXXX).
   2. Replace TRACKING_NUMBER with the call-tracking number issued by the
      provider (Twilio / CallRail / Google forwarding). DISPLAY_NUMBER stays
      as the real practice number so print, Google Business Profile and the
      schema all agree; only the clickable href is swapped.
   3. Events fired: page_view, call_click, book_open, booking_step_complete,
      booking_submit, callback_request, fee_guide_download, calculator_use.  */
(function () {
  var GA4_ID = 'G-XXXXXXXXXX';
  var DISPLAY_NUMBER = '(08) 9534 2555';
  var TRACKING_NUMBER = '';           // e.g. '(08) 6555 0123' — leave blank to keep the real number
  var TRACKING_TEL = '';              // e.g. '0865550123'

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var live = GA4_ID.indexOf('XXXX') === -1;
  if (live) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA4_ID, { send_page_view: true });
  }

  function track(name, params) {
    var payload = params || {};
    window.dataLayer.push(Object.assign({ event: name }, payload));
    if (live) window.gtag('event', name, payload);
  }

  function swapCallTracking() {
    if (!TRACKING_TEL) return;
    var links = document.querySelectorAll('a[href^="tel:"]');
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute('href', 'tel:' + TRACKING_TEL);
      links[i].setAttribute('data-display-number', DISPLAY_NUMBER);
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (t) {
      track('call_click', { placement: t.getAttribute('data-placement') || 'body' });
      return;
    }
    var f = e.target && e.target.closest ? e.target.closest('[data-fee-guide]') : null;
    if (f) track('fee_guide_download', { file: 'implant-fee-guide.pdf' });
  }, true);

  window.MDIC = { track: track, swapCallTracking: swapCallTracking, displayNumber: DISPLAY_NUMBER, trackingNumber: TRACKING_NUMBER };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', swapCallTracking);
  else swapCallTracking();
})();
