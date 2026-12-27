// Everything on the PCAPP page (/graphic-design/pcapp) that you may want to change.
//
// Pictures and videos: put the file in public/pcapp/ and write its path, e.g. '/pcapp/main.jpg'.
// Videos can also be a YouTube link. Anything left as '' is hidden from visitors;
// when you are logged in as Site Owner, you see a dashed box showing what is missing.

export const PCAPP = {
  path: '/graphic-design/pcapp',
  title: 'The Pueblo Chemical Agent-Destruction Pilot Plant (PCAPP)',
  summary:
    'For nearly nine years I helped a community understand how chemical weapons in its backyard were being safely destroyed.',
  whatIMade: ['Social media campaigns', 'Photography', 'Video', 'Articles', 'Presentations'],

  facts: [
    ['Organization', 'Pueblo Chemical Stockpile Outreach Office (IEM)'],
    ['My role', 'Outreach Specialist, public affairs'],
    ['Years', 'July 2015 to January 2024'],
  ],

  // Also used on the Graphic Design page card
  mainImage: '',
  mainCaption: '',

  chapters: [
    {
      name: 'Education outreach',
      text: 'I started by explaining the plant and its process, mostly to young students. The test of every explanation was whether a child could follow it.',
      image: '',
      alt: '',
    },
    {
      name: 'Content creator',
      text: 'When that role was phased out, I took over social media content and became a photographer, videographer and writer, often teaching myself as I went.',
      image: '',
      alt: '',
    },
    {
      name: 'Lead photo and video',
      text: 'By the end of the project I was the lead photographer and video editor, mentoring teammates and running broadcast-style live streams.',
      image: '',
      alt: '',
    },
  ],

  responsibilities: [
    ['Translating complex science', 'Met with plant managers, engineers, scientists and state regulators, then turned what I learned into plain language.'],
    ['Photography and video', "Became the team's lead photographer and video editor, and narrated PCAPP video products."],
    ['Social media and writing', 'Planned campaigns and published articles in a consistent brand voice.'],
    ['Education outreach', 'Created and delivered presentations for students, from elementary to high school.'],
    ['Public meetings', "Ran multi-camera live streams and recordings for citizens' advisory commission meetings."],
    ['Mentoring', 'Led workshops so teammates could build photo and video skills.'],
  ],

  plainLanguage: {
    engineer:
      'Mustard agent is neutralized by hot water hydrolysis, and the resulting hydrolysate undergoes biotreatment.',
    everyone:
      'Hot water breaks down the mustard agent. Then tiny living microbes digest much of what is left.',
  },

  campaign: {
    intro:
      'A multi-platform campaign to mark the point where PCAPP had destroyed 75% of its chemical weapons, told through the people who did the work.',
    goal: '', // What the milestone needed to say, and to whom
    approach:
      'I contacted dozens of employees, photographed them, interviewed them on camera, wrote six video scripts and edited every video.',
    team: 'We collaborated to design and add graphics to the photos and videos.',
    results: [
      ['35', 'posts drafted across Facebook, Instagram and X'],
      ['11,470+', 'stakeholders reached in a 5-day window'],
      ['429', 'interactions'],
      ['838', 'engagements'],
    ],

    mainVideo: {
      title: 'Seventy-Five Percent Completion Employee Interviews',
      url: '',
      transcript: '',
    },

    // Campaign posts. platform is 'Facebook', 'Instagram' or 'X'. Add as many as you like.
    posts: [
      { platform: 'Facebook', image: '', caption: '', alt: '' },
      { platform: 'Instagram', image: '', caption: '', alt: '' },
      { platform: 'X', image: '', caption: '', alt: '' },
    ],

    // Employee stories, for example { name: 'Name, job title', url: 'https://youtu.be/...' }
    people: [],

    // One on-site photo with numbered points. x and y are percentages across and down the photo.
    behindTheShot: {
      image: '',
      alt: '',
      points: [
        { x: 24, y: 38, title: 'Protective gear', text: 'Gear changes how you move, see and frame a shot.' },
        { x: 56, y: 24, title: 'Restricted access', text: 'Not every angle was available, so I had to find another one safely.' },
        { x: 74, y: 58, title: 'Tight operating window', text: 'There was little time and often no second take.' },
      ],
    },
  },

  closing:
    'Clear explanations, many kinds of stakeholders, accuracy on deadline and learning fast. The same habits shape how I build software.',
  // Listed at the bottom of the page: [name, link]
  references: [
    ['CDC (Pueblo Chemical Agent-Destruction Pilot Plant)', 'https://www.cdc.gov/chemical-weapons-elimination/closing-facilities/pueblo.html'],
    ['Closing Chemical Agent Destruction Facilities', 'https://www.cdc.gov/chemical-weapons-elimination/closing-facilities/index.html'],
    ['Wikipedia (Pueblo Chemical Agent-Destruction Pilot Plant)', 'https://en.wikipedia.org/wiki/Pueblo_Chemical_Agent-Destruction_Pilot_Plant'],
    ['Program Executive Office, Assembled Chemical Weapons Alternatives', 'https://www.dvidshub.net/unit/PEO-CHEMWEAPONS-ALT'],
  ],
  disclaimer:
    'This page reflects my own work and views. It is not an official U.S. Army or PCAPP publication.',
};
