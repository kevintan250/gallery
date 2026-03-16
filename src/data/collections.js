// /src/data/collections.js
export const collections = [
  {
    id: 'coastal',
    title: 'Coastal',
    filmstrip: [
      '/photos/coastal/strip-1.jpg',
      '/photos/coastal/strip-2.jpg',
      '/photos/coastal/strip-3.jpg',
      '/photos/coastal/strip-4.jpg',
    ],
    canvas: {
      width: 3200,
      height: 2400,
      images: [
        { src: '/photos/coastal/01.jpg', x: 120, y: 80, width: 600, rotation: -2, caption: 'Low tide, March' },
        { src: '/photos/coastal/02.jpg', x: 820, y: 200, width: 500, rotation: 1.5, caption: 'Sea spray at dawn' },
        { src: '/photos/coastal/03.jpg', x: 1500, y: 60, width: 550, rotation: -1, caption: 'Driftwood and kelp' },
        { src: '/photos/coastal/04.jpg', x: 200, y: 700, width: 480, rotation: 2, caption: 'Foggy headlands' },
        { src: '/photos/coastal/05.jpg', x: 900, y: 850, width: 620, rotation: -1.5, caption: 'Tidepools, afternoon light' },
        { src: '/photos/coastal/06.jpg', x: 1700, y: 700, width: 540, rotation: 0.5, caption: 'Cliff face geometry' },
      ],
    },
  },
  {
    id: 'forest',
    title: 'Forest',
    filmstrip: [
      '/photos/forest/strip-1.jpg',
      '/photos/forest/strip-2.jpg',
      '/photos/forest/strip-3.jpg',
      '/photos/forest/strip-4.jpg',
    ],
    canvas: {
      width: 3200,
      height: 2400,
      images: [
        { src: '/photos/forest/01.jpg', x: 100, y: 120, width: 580, rotation: 1, caption: 'Canopy light' },
        { src: '/photos/forest/02.jpg', x: 780, y: 60, width: 520, rotation: -2, caption: 'Moss and bark' },
        { src: '/photos/forest/03.jpg', x: 1450, y: 180, width: 600, rotation: 0.5, caption: 'Forest floor, ferns' },
        { src: '/photos/forest/04.jpg', x: 150, y: 780, width: 500, rotation: -1, caption: 'Morning mist' },
        { src: '/photos/forest/05.jpg', x: 850, y: 900, width: 560, rotation: 2, caption: 'Old growth trunk' },
        { src: '/photos/forest/06.jpg', x: 1600, y: 750, width: 530, rotation: -0.5, caption: 'Stream crossing' },
      ],
    },
  },
]
