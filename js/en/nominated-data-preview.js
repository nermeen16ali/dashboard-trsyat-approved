/* Preview only: SAMPLE tenders for the nominated tenders pages. For production, delete this file and its <script> tags.
   Dates are days from today, so the prototype never looks expired. */
(function () {
  const iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const show = (day) => day.split("-").reverse().join("-");
  const IT = "Information technology", SAFE = "Security and safety activities", BUILD = "General construction contracting (building public facilities) - general construction";
  const MAIN = { [IT]: "Communications and information technology", [SAFE]: "Safety and security", [BUILD]: "Contracting" };
  const TWO = "Two separate files (technical and financial)", ONE = "One file for the technical and financial proposal", ICT = "Communications and information technology sector", R = "Riyadh", NO = "Not specified";
  // reference, number, title, agency, activity, region, cities, price, duration, published, deadline, opening, sent (days from today), classification, method, guarantee address, purpose
  const rows = [
    ["261239003826", "300010000493", "Maintenance of pavements and roads in Thar Governorate and its centers", "Thar Governorate Municipality", BUILD, "Najran", "Thar", "4500.00", "2 years", 0, 30, 31, 0, "Building and construction sector", TWO, NO, "Maintenance and rehabilitation of pavements and streets in Thar Governorate and its centers"],
    ["261239004981", "38/SFES/2026", "Operation and technical support of administrative and operational systems", "Special Forces for Environmental Security", IT, R, R, "500.00", "24 months", -1, 29, 30, 0, ICT, TWO, "Upload a copy of the bid bond on the platform with the financial proposal, under Ministerial Decision No. 3555", "Operation and technical support of administrative and operational systems"],
    ["261239005908", "2026/15", "Supply and implementation of advanced cybersecurity solutions for the Emirate of Al Qassim Region", "Emirate of Al Qassim Region", IT, "Al Qassim", "Buraydah", "500.00", "18 months", -1, 29, 30, 0, ICT, TWO, "Emirate of Al Qassim Region, Procurement Department", "Supply and implementation of advanced cybersecurity solutions for the Emirate of Al Qassim Region"],
    ["261239005711", "58/2026", "Supply and installation of fingerprint devices for the Emirate of Tabuk Region and its governorates", "Emirate of Tabuk Region", IT, "Tabuk", "Tayma | Tabuk | Duba | Al Wajh | Umluj | Al Bad", "500.00", "60 days", -1, 14, 15, 0, "Not required", ONE, NO, "Through these tender documents, the Emirate of Tabuk invites companies specialised in attendance systems to supply, install, set up and operate fingerprint devices for the attendance system. They replace old or faulty devices, make staff attendance records more efficient, and keep work running with accurate data."],
    ["261239003518", "4000004081", "Security services for the Industrial Fund building for 2026", "Industrial Development Fund", SAFE, R, R, "100.00", "2 years", -1, 14, 16, 0, "Not required", ONE, "Saudi Industrial Development Fund", "The Fund’s building needs to be covered by specialised security companies and establishments. This request looks for offers to provide security guarding for the Fund’s building in the financial district."],
    ["261239005085", "P26085", "Supply, installation and operation of an ID card printer for the center’s staff", "Saudi Falcons Club Subsidy", IT, R, R, "200.00", "15 days", -4, 2, null, -1, "Not required", ONE, NO, "Supply, installation and operation of an ID card printer for the staff of the National Falcons Center, so that human resources can issue and renew staff cards in-house to the center’s approved visual identity, work more efficiently, issue cards faster and rely less on outside parties.", { type: "Direct purchase", supply: "Yes", finalGuarantee: NO }],
    ["261239004960", "127919", "Operation and maintenance of fingerprint attendance devices", "Ministry of Human Resources and Social Development", IT, R, R, "100.00", "36 months", -2, 14, 15, -1, "Not required", TWO, "Procurement and Contracts Department", "This tender covers the operation, management, maintenance and support of the attendance and access control system at the Ministry of Human Resources and Social Development for (36) months from the start of the contract, to keep the service running and improve its readiness and efficiency."],
    ["261239002818", "2601360", "Upgrade and operation of the attendance security control system from EXGARDE to GARDIS", "Saudi Food and Drug Authority", SAFE, R, R, "300.00", "2 months", -2, 14, 15, -1, "Not required", ONE, "Saudi Food and Drug Authority in Riyadh, main building, Hittin District, Administrative Communications Department", "Upgrade and operation of the attendance security control system from EXGARDE to GARDIS"],
    ["261239005399", "2026100108", "Maintenance of the Mawared system database licenses at the Ministry of Health 2026", "Ministry of Health, Head Office", IT, R, R, "500.00", "36 months", -3, 30, 30, -2, ICT, TWO, "An electronic bid bond sent by the bank directly through Etimad", "Maintenance of the Mawared system database licenses at the Ministry of Health 2026"],
    ["261239005797", "ADAA-043/2026", "Technical support for the human resources platform", "National Center for Performance Measurement", IT, R, R, "1500.00", "12 months", -3, 13, 14, -2, ICT, ONE, "Adaa Center", "Technical support for the human resources platform"],
    ["261139001397", "10692", "Supply of licenses for a database development tool", "Ministry of Communications and Information Technology - Head Office", IT, R, R, "200.00", "36 months", -3, 13, 14, -2, "Not required", ONE, "Building 3400, Imam Saud bin Abdulaziz bin Mohammed Road, Digital City, Al Nakheel District", "Supply of Toad licenses or equivalent on an annual subscription"],
  ];
  const tenders = rows.map(([reference, number, title, agency, activity, region, cities, documentPrice, duration, published, deadline, opening, sent, classification, method, guaranteeAddress, purpose, more]) => ({
    reference, number, title, agency, activity, main: MAIN[activity], region, documentPrice, duration, classification, method, guaranteeAddress, purpose, sent,
    platform: "Etimad Platform", status: "Approved", type: "Public tender",
    publishedOn: iso(published), deadline: `${iso(deadline)}T09:59`, deadlineFull: `${show(iso(deadline))} 09:59`, openingOn: opening === null ? NO : show(iso(opening)),
    place: `${region} - ${cities}`, site: `Inside the Kingdom | ${region} | ${cities}`,
    finalGuarantee: "5%", firstGuarantee: "No", supply: "No", construction: NO, maintenance: NO, ...more,
  }));

  // The tenders added with the heart, kept while the prototype is open so tender management shows them
  const KEY = "trsyat-managed";
  let kept = [];
  try { kept = JSON.parse(sessionStorage.getItem(KEY)) || []; } catch {}
  const managed = {
    has: (reference) => kept.includes(reference),
    set(reference, on) {
      kept = kept.filter((r) => r !== reference);
      if (on) kept.push(reference);
      try { sessionStorage.setItem(KEY, JSON.stringify(kept)); } catch {}
    },
  };
  window.TrsyatNominatedSample = { tenders, managed, iso };
})();
