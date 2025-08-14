// Real Masjid At-Taqwa Atlanta Data

export const MASJID_INFO = {
  name: 'Masjid At-Taqwa',
  address: '2674 Woodwin Rd, Doraville, GA 30360',
  phone: '678-896-9257',
  email: 'Mohammad30360@hotmail.com',
  schoolEmail: 'Attaqwa.du@gmail.com',
  website: 'https://masjidattaqwaatlanta.org',
  social: {
    facebook: 'https://www.facebook.com/MasjidAttaqwa2674WoodwinRd',
    youtube: 'https://www.youtube.com/@MasjidAttaqwa2674',
  },
  founded: 2005,
  description: `Masjid Attaqwa was founded in 2005. It was the efforts of a few brothers who were looking for a location to begin a Masjid through which they would be able to spread the religion of Islam and nurture a community. It began as a residential home which was slowly renovated and converted, with the help of Allah and the dedication of many brothers and sisters, the daily salah as well as a small school for the children and youth began.`,
  extendedDescription: `As the community grew, the demands and needs also inflated which led to the slow development of the building and its amenities. The one building masjid was expanded with another which transitioned the women's section therein to accommodate the number of attendees. It also allowed the expansion of the school and classes which were available as well the purchasing of the lands around to allow recreational spaces.`,
};

export const IMAMS = [
  {
    id: '1',
    name: 'Imam Mohammad Zahirul Islam',
    title: 'Lead Imam',
    education: [
      'MA in Islamic Studies',
      "Completed the memorization of the Qur'an and recited it in completion at Masjid An-Nabawi",
      'Studied the Alimiyyah program with Shaykh Abdul Ghaffar from Georgia Islamic Institute',
    ],
    history: 'A former Imam and teacher at Masjid Darus-Salam in GA, USA',
    programs: [
      'Tafseer class (English & Bengali)',
      "Qur'an & Islamic Studies for Adults (English & Bengali)",
      "Tahfeedhul Qur'an teacher",
    ],
    languages: ['Bengali', 'English'],
    phone: '678-896-9257',
    email: 'Mohammad30360@hotmail.com',
  },
  {
    id: '2',
    name: 'Imam Abdullah Khan',
    title: 'Assistant Imam',
    education: [
      "BA in the Faculty of Shari'ah from University of Madinah",
      "MA in the Faculty of Qur'an from University of Madinah",
      "Completed the memorization of the Qur'an from Masjid Miqat in Madinah and received Ijaazah from Masjid An-Nabawi",
    ],
    history: "He was the former Imaam of Masjid Al-'Alawah in Madinah",
    programs: [
      'Tafseer class (Arabic)',
      "Shari'ah & Aqeedah class (Arabic; online)",
      "Tahfeedhul Qur'an teacher",
      'Arabic language teacher',
    ],
    languages: ['Bengali', 'English', 'Arabic'],
  },
];

export const PROGRAMS = {
  institute: [
    {
      id: 'tahfeedh',
      name: "Tahfeedhul Qur'an",
      description: "The masjid has a full-time Qur'an memorization class.",
      schedule: 'Full-time',
      active: true,
    },
    {
      id: 'weekend',
      name: 'Weekend Class',
      description:
        "The masjid has a daily weekend class program for the public school students focusing on Qur'an & Islamic Studies.",
      schedule: 'Weekends',
      active: true,
    },
    {
      id: 'homeschool',
      name: 'Homeschooling',
      description:
        "The masjid's homeschool program for supporting the Tahfeedhul Qur'an has temporarily closed. InshaAllah, we look forward to opening this class once again.",
      schedule: 'Temporarily Closed',
      active: false,
    },
  ],
  classes: {
    daily: [
      {
        id: 'tafseer-bengali',
        name: 'Bengali & English Tafseer',
        instructor: 'Imam Mohammad Islam',
        time: 'Daily before Salatul Isha',
        language: ['Bengali', 'English'],
      },
      {
        id: 'tafseer-arabic',
        name: 'Arabic Tafseer',
        instructor: 'Imam Abdullah Khan',
        time: 'Daily after Salatul Isha',
        language: ['Arabic'],
      },
    ],
    adult: {
      brothers: [
        {
          id: 'adult-english',
          name: "English Qur'an & Islamic Studies",
          instructor: 'Imam Mohammad Islam',
          time: 'Sundays, 9:00 AM - 11:00 AM',
          language: ['English'],
        },
        {
          id: 'shariah-aqeedah',
          name: "Shari'ah & Aqeedah",
          instructor: 'Imam Abdullah Khan',
          time: 'Contact for details',
          language: ['Arabic'],
        },
      ],
      sisters: [
        {
          id: 'sisters-bengali',
          name: "Bengali Qur'an & Islamic Studies",
          instructor: 'Ustadha Salina',
          time: 'Saturdays, Salatul Maghrib-Isha',
          language: ['Bengali'],
        },
        {
          id: 'sisters-tajweed',
          name: "Qur'an and Tajweed",
          instructor: 'Nowrin',
          time: 'Contact for details',
          language: ['Bengali', 'English'],
        },
      ],
    },
    kids: [
      {
        id: 'arts-crafts',
        name: 'Arts & Crafts for Kids',
        schedule: 'First Sunday of every month',
      },
    ],
  },
};

export const SERVICES = [
  {
    id: 'nikah',
    name: 'Nikah (Marriage)',
    description: 'Islamic marriage ceremony services',
    contact: 'Contact masjid for details',
  },
  {
    id: 'funeral',
    name: 'Funeral & Burial',
    description:
      'Complete funeral and burial services at our Newton County facility',
    contact: 'Click for more information',
    link: '/funeral-service',
  },
  {
    id: 'counselling',
    name: 'Counselling',
    description: 'Marriage, youth, family, and personal counselling services',
    contact: 'Contact Imam',
  },
  {
    id: 'fatwa',
    name: 'Islamic Fatwa',
    description: 'Islamic rulings and religious questions',
    contact: 'Contact Imam',
  },
];

export const RECENT_ANNOUNCEMENTS = [
  {
    id: 'eid-adha-2025',
    title: 'Eid-Al-Adha - Friday June 6th, 2025',
    date: '2025-06-06',
    type: 'eid',
    priority: 'high',
    content: `Insha'Allah Eid-Al-Adha will be on Friday June 6th, 2025.
    
    As always, 1st Salah, we will be praying outside in the parking lot.
    2nd Salah will be inside the masjid.
    
    1st Salah: 8:00am
    2nd Salah: 9:00am
    
    We are humbly requesting everyone to come in a group instead of individual cars due to limited parking space.
    Please follow the direction of our volunteer brothers for parking.`,
    image:
      'https://i0.wp.com/masjidattaqwaatlanta.org/images/Eid-ul-adha-2025.jpeg',
  },
  {
    id: 'eid-fitr-2025',
    title: 'Eid ul Fitr - Sunday March 30, 2025',
    date: '2025-03-30',
    type: 'eid',
    priority: 'high',
    content: `Insha'Allah Eid will be on Sunday March 30, 2025.
    
    Zakat ul Fitr $10/person and should be paid prior to Eid ul Fitr Salah.
    
    As always, 1st Salah, we will be praying outside in the parking lot.
    2nd Salah will be inside the masjid.
    
    1st Salah: 8:30am
    2nd Salah: 9:30am
    
    We are humbly requesting everyone to come in a group instead of individual cars due to limited parking space.
    Please follow the direction of our volunteer brothers for parking.`,
    image: 'https://i0.wp.com/masjidattaqwaatlanta.org/images/eidulfitr25.jpg',
  },
  {
    id: 'ramadan-2025',
    title: 'Ramadan Calendar 2025/1446',
    date: '2025-02-28',
    type: 'ramadan',
    priority: 'high',
    content: `RAMADAN MUBARAK!!! 
    
    InshaAllah, we will have our 1st Tarawee tonight after Isha and it will be 20 rakhat.
    - Daily brief tafseer and dua will start before maghrib
    - Community iftar will be served throughout the month of ramadan`,
    image: 'https://i0.wp.com/masjidattaqwaatlanta.org/images/ramadan2025.jpg',
    attachment:
      'https://masjidattaqwaatlanta.org/images/Ramadan-Chart-2025.pdf',
  },
  {
    id: 'hifz-graduation-2025',
    title: 'Hifz Graduation 2025',
    date: '2025-01-15',
    type: 'event',
    priority: 'medium',
    content:
      'Annual Hifz graduation ceremony celebrating our students who have completed memorization of the Holy Quran.',
    image:
      'https://i0.wp.com/masjidattaqwaatlanta.org/images/hifz-graduation-2025.jpg',
  },
];

export const DONATION_CAMPAIGNS = [
  {
    id: 'masjid-general',
    title: 'Masjid General Donation',
    description:
      'Support the daily operations and maintenance of Masjid At-Taqwa',
    type: 'masjid',
    targetAmount: 50000,
    currentAmount: 0,
    active: true,
  },
  {
    id: 'new-masjid',
    title: 'At-Taqwa New Masjid Construction',
    description:
      'Help us build a new, larger masjid to accommodate our growing community. Plans have been passed and we are currently in the initial phases.',
    type: 'construction',
    targetAmount: 2000000,
    currentAmount: 0,
    active: true,
  },
  {
    id: 'newton-county',
    title: 'Newton County Project (Funeral)',
    description:
      'Support the development of our cemetery and funeral home facility for the Muslim community',
    type: 'funeral',
    targetAmount: 500000,
    currentAmount: 0,
    active: true,
  },
  {
    id: 'sadaqa',
    title: 'Sadaqa',
    description: 'General charity donation for various community needs',
    type: 'sadaqah',
    targetAmount: 10000,
    currentAmount: 0,
    active: true,
  },
];

// Current Prayer Times (these should be fetched from an API in production)
export const PRAYER_TIMES = {
  date: new Date().toISOString().split('T')[0],
  hijriDate: '3 Rajab 1446', // This should be calculated
  prayers: [
    { name: 'Fajr', adhan: '5:21 AM', iqamah: '6:00 AM' },
    { name: 'Sunrise', time: '6:53 AM' },
    { name: 'Dhuhr', adhan: '1:44 PM', iqamah: '2:00 PM' },
    { name: 'Asr', adhan: '5:27 PM', iqamah: '6:45 PM' },
    { name: 'Maghrib', adhan: '8:37 PM', iqamah: '+5 min' },
    { name: 'Isha', adhan: '10:15 PM', iqamah: '10:30 PM' },
  ],
  jummah: [
    { khutbah: '1:30 PM', iqamah: '2:00 PM' },
    { khutbah: '2:30 PM', iqamah: '3:00 PM' },
  ],
};
