// What schools (or their communities) have said publicly about what the 2027 budget means in practice.
// One entry per school, keyed by the school id in data.js. Each item is shown as a chip on the school card.
//   icon:  lsa | staff | program | language | office | class   (icons are drawn in app.js)
//   label: a few words, shown in bold
//   detail: one short phrase
//   src:   source ids from the list on the page (every item must have one)
// Only add an item when a public source says it about that school. Research notes: research/school-impacts.md
window.IMPACTS = {
  'majura-primary': {
    by: 'the Majura P&C and The Canberra Times',
    items: [
      { icon: 'lsa', label: 'Learning support assistants', detail: '17 → 10 full-time in 2027, 7 in 2028', src: ['S39'] },
      { icon: 'lsa', label: 'Casual LSA shifts', detail: 'stopped; preschool LSAs moved to the main campus', src: ['S15'] },
      { icon: 'staff', label: 'Executive and relief teachers', detail: 'fewer positions', src: ['S39'] },
      { icon: 'language', label: 'English language support', detail: 'reduced to the minimum', src: ['S39'] },
      { icon: 'office', label: 'Front office', detail: 'one fewer position', src: ['S39'] },
      { icon: 'program', label: 'Kitchen Garden program', detail: 'no 2027 funding', src: ['S39'] }
    ]
  }
};
