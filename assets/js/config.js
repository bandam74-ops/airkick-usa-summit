/* =========================================================
   AIRKICK USA SUMMIT — site configuration
   Edit this file only; no other code changes are needed.
   ========================================================= */
window.SUMMIT_CONFIG = {
  // Google Apps Script web-app URL (see backend/google-apps-script.gs).
  // Leave empty "" to run the form in preview mode (no data is sent).
  registrationEndpoint: "",

  // Event start (Arizona does not observe DST → UTC-7). Used for the countdown.
  eventStart: "2027-02-05T19:00:00-07:00",

  // Pass prices in USD. null → shows "TBA" on the site.
  prices: {
    show: null,     // SHOW PASS
    student: null,  // STUDENT PASS (show + student seminar)
    master: null,   // MASTER PASS (show + master seminar)
  },

  // Capacity (from venue info — confirm with venues before launch)
  capacity: {
    show: 700,       // Campo Verde High School auditorium
    seminar: 2000,   // Hamilton High School gym
  },

  // Contact (shown in the footer / directors section)
  contacts: {
    education: { name: "Park Dong-young", email: "", instagram: "", phone: "" },
    event:     { name: "Shin Dong-kwan",  email: "", instagram: "", phone: "" },
  },
};
