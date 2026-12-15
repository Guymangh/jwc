/* JWC CHAMBERS SETTINGS
   Change the text between the quote marks, save, and refresh the page. */
window.SITE = {
  // COLORS. Use a dark main color and a light accent color.
  //   Navy and gold       #10264f  #f0cf8a
  //   Oxblood and sky     #5b0f1d  #a8d4ef
  //   Evergreen and sand  #0f3d33  #ecd9b0
  //   Charcoal and copper #2b2726  #f0b592   (used now)
  //   Plum and lilac      #3d1a4f  #d9c0f2
  mainColor: "#2b2726",
  accentColor: "#f0b592",

  // CONTACT. Update with your office details anytime.
  sampleContacts: false,
  phone: "+1 (510) 941-1493",
  email: "counsel@jwcchambers.com",
  hours: "Monday to Friday, 9:00 AM – 6:00 PM (local office time)",

  // OFFICES. Two international branches in the United States and Germany.
  offices: [
    {
      country: "United States",
      city: "Phoenix, Arizona",
      label: "US Branch",
      address: "3411 W Holly St, Phoenix, AZ 85009, USA",
      hours: "Mon – Fri, 9:00 AM – 6:00 PM MST",
      focus: "US corporate, commercial litigation, real estate, family, estate planning, and federal immigration matters."
    },
    {
      country: "Germany",
      city: "Berlin",
      label: "European Branch",
      address: "Leipziger Platz 11, 10117 Berlin, Germany",
      hours: "Mon – Fri, 9:00 AM – 6:00 PM CET",
      focus: "Cross-border US–EU business structuring, international contracts, residency, and private client counsel."
    }
  ],

  // PRACTICE AREAS. Delete any you do not offer.
  practiceAreas: ["Business", "Disputes", "Family", "Immigration", "Property", "Estates"],

  // LAWYERS. Update names, credentials, bios, and admissions as needed.
  // Photos are stored in the images folder as lawyer-1.jpg through lawyer-5.jpg.
  lawyers: [
    {
      name: "Jonathan W. Caldwell",
      role: "Managing Partner",
      licensed: "Arizona, California & Cross-Border US–EU Counsel",
      credentials: "J.D., Columbia Law School · 22 years in practice",
      bio: "Leads our Phoenix and Berlin offices, advising founders, closely held companies, and families on transatlantic transactions and governance.",
      photo: "images/lawyer-1.jpg"
    },
    {
      name: "Claire E. Whitaker",
      role: "Business & Corporate Partner",
      licensed: "Arizona, Delaware & Berlin Office",
      credentials: "J.D., University of Virginia School of Law · 16 years in practice",
      bio: "Focuses on commercial contracts, US–German entity structuring, partnership agreements, and middle-market acquisitions.",
      photo: "images/lawyer-2.jpg"
    },
    {
      name: "Arthur H. Sterling",
      role: "Senior Litigation Partner",
      licensed: "Arizona, California & US Federal Courts",
      credentials: "J.D., University of Michigan Law School · 19 years in practice",
      bio: "Represents businesses and individuals in contract disputes, commercial mediation, trial advocacy, and appellate matters.",
      photo: "images/lawyer-3.jpg"
    },
    {
      name: "Margaret L. Donovan",
      role: "Family & Estates Partner",
      licensed: "Arizona & Cross-Border Private Client",
      credentials: "J.D., Boston College Law School · 14 years in practice",
      bio: "Guides families with discretion through divorce, custody arrangements, prenuptial planning, wills, and multi-jurisdictional estates.",
      photo: "images/lawyer-4.jpg"
    },
    {
      name: "Thomas R. Mercer",
      role: "Immigration & Property Counsel",
      licensed: "Arizona & US Federal Immigration Courts",
      credentials: "J.D., Georgetown University Law Center · 12 years in practice",
      bio: "Handles US work and investor visas, family-based residency, naturalization, and residential and commercial real estate transactions.",
      photo: "images/lawyer-5.jpg"
    }
  ]
};
