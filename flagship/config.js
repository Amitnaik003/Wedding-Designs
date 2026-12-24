"use strict";

/*
 * Wedding configuration — edit details here to personalize the entire site.
 */
window.WEDDING_CONFIG = {
  couple: {
    bride: "Ananya",
    groom: "Arjun",
    monogram: "A & A",
    hashtag: "#AnanyaWedsArjun",
    tagline: "Together with our families, we invite you to celebrate three days of colour, music, and vows in Bengaluru."
  },
  families: {
    brideParents: "Smt. Lakshmi & Sri Ramesh Rao",
    groomParents: "Smt. Meera & Sri Suresh Sharma"
  },
  ceremony: {
    iso: "2027-02-14T10:12:00+05:30",
    dateRange: "12–14 February 2027",
    displayDate: "Sunday, 14 February 2027",
    displayTime: "10:12 AM IST",
    city: "Bengaluru"
  },
  venue: {
    name: "Mallige Gardens Convention Hall",
    address: "Palace Road, Bengaluru 560052",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Mallige%20Gardens%20Convention%20Hall%2C%20Palace%20Road%2C%20Bengaluru%20560052"
  },
  events: [
    {
      id: "haldi",
      code: "01 / FRI",
      dayKey: "fri",
      dayLabel: "12",
      monthDay: "Feb · Fri",
      name: "Haldi",
      dateTimeIso: "2027-02-12T10:00:00+05:30",
      endIso: "2027-02-12T13:00:00+05:30",
      timeText: "12 Feb · 10:00 AM",
      shortTime: "10:00 AM",
      place: "Bride’s home",
      locationFull: "Bride's home, Bengaluru",
      dress: "Wear yellow",
      note: "Marigolds, turmeric blessings, and morning filter coffee in the courtyard.",
      tone: "haldi",
      icon: "#i-sun"
    },
    {
      id: "sangeet",
      code: "02 / SAT",
      dayKey: "sat",
      dayLabel: "13",
      monthDay: "Feb · Sat",
      name: "Sangeet",
      dateTimeIso: "2027-02-13T18:00:00+05:30",
      endIso: "2027-02-13T23:00:00+05:30",
      timeText: "13 Feb · 6:00 PM",
      shortTime: "6:00 PM",
      place: "Mallige Lawns",
      locationFull: "Mallige Lawns, Palace Road, Bengaluru",
      dress: "Festive & ready to dance",
      note: "Lantern-lit lawns, family performances, and dancing under open skies.",
      tone: "sangeet",
      icon: "#i-music"
    },
    {
      id: "muhurtham",
      code: "03 / SUN",
      dayKey: "sun",
      dayLabel: "14",
      monthDay: "Feb · Sun",
      name: "Muhurtham",
      dateTimeIso: "2027-02-14T10:12:00+05:30",
      endIso: "2027-02-14T13:00:00+05:30",
      timeText: "14 Feb · 10:12 AM",
      shortTime: "10:12 AM",
      place: "Main Mantap",
      locationFull: "Main Mantap, Mallige Gardens, Palace Road, Bengaluru",
      dress: "Silk sarees & traditional wear",
      note: "Sacred vows inside the carved garden mandap followed by a traditional banana-leaf sadya.",
      tone: "muhurtham",
      icon: "#i-mantap",
      featured: true
    },
    {
      id: "reception",
      code: "04 / SUN",
      dayKey: "sun",
      dayLabel: "14",
      monthDay: "Feb · Sun",
      name: "Reception",
      dateTimeIso: "2027-02-14T19:00:00+05:30",
      endIso: "2027-02-14T22:30:00+05:30",
      timeText: "14 Feb · 7:00 PM",
      shortTime: "7:00 PM",
      place: "Grand Ballroom",
      locationFull: "Grand Ballroom, Mallige Gardens, Palace Road, Bengaluru",
      dress: "Formal or Indo-western",
      note: "Starlit toasts, live strings, and dinner with both families.",
      tone: "reception",
      icon: "#i-moon"
    }
  ],
  story: [
    {
      year: "2021",
      title: "A shared auto in the rain.",
      description: "Two strangers, one umbrella, and a very long evening jam on Outer Ring Road. By the time the downpour cleared, we had made plans to meet again.",
      caption: "Plate 01 · Outer Ring Road, Monsoon",
      image: "assets/story-rain.jpg",
      alt: "Illustration of an auto-rickshaw and umbrella on a rain-lit Bengaluru street at dusk."
    },
    {
      year: "2023",
      title: "Sunday filter coffee.",
      description: "One brass tumbler in Basavanagudi quietly became a Sunday ritual neither of us ever wanted to miss.",
      caption: "Plate 02 · Basavanagudi Mornings",
      image: "assets/story-coffee.jpg",
      alt: "Illustration of two brass South Indian filter coffees with jasmine garlands on a stone garden table."
    },
    {
      year: "2026",
      title: "A sunrise yes.",
      description: "He asked as the mist lifted over Nandi Hills at dawn. She said yes before he could finish the sentence.",
      caption: "Plate 03 · Dawn at Nandi Hills",
      image: "assets/story-hills.jpg",
      alt: "Illustration of a golden sunrise over misty hills seen from a stone arch terrace with garlands and rings."
    }
  ]
};
