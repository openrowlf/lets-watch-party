/**
 * 2026 Academy Awards Ballot Data
 * 
 * Categories and nominees for the 2026 Oscars.
 * Use this data to seed or reset the categories and nominees tables.
 */

export interface Category {
  name: string;
  displayOrder: number;
  nominees: Nominee[];
}

export interface Nominee {
  name: string;        // Person or movie name
  movie?: string;      // Movie title (if different from name, like for acting)
  imageUrl?: string;   // Optional poster/image URL
}

export const categories: Category[] = [
  {
    name: "Picture",
    displayOrder: 1,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon", imageUrl: "/images/best-picture/last-horizon.jpg" },
      { name: "Midnight in Paris", movie: "Midnight in Paris", imageUrl: "/images/best-picture/midnight-paris.jpg" },
      { name: "The Electric Dream", movie: "The Electric Dream", imageUrl: "/images/best-picture/electric-dream.jpg" },
      { name: "Beneath the Surface", movie: "Beneath the Surface", imageUrl: "/images/best-picture/beneath-surface.jpg" },
      { name: "The Long Road Home", movie: "The Long Road Home", imageUrl: "/images/best-picture/long-road-home.jpg" },
    ],
  },
  {
    name: "Director",
    displayOrder: 2,
    nominees: [
      { name: "Ava DuVernay", movie: "The Last Horizon" },
      { name: "Christopher Nolan", movie: "Midnight in Paris" },
      { name: "Greta Gerwig", movie: "The Electric Dream" },
      { name: "Damien Chazelle", movie: "Beneath the Surface" },
      { name: "Steven Spielberg", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Actor",
    displayOrder: 3,
    nominees: [
      { name: "Timothée Chalamet", movie: "The Last Horizon" },
      { name: "Adam Driver", movie: "Midnight in Paris" },
      { name: "Cillian Murphy", movie: "The Electric Dream" },
      { name: "Paul Mescal", movie: "Beneath the Surface" },
      { name: "Colman Domingo", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Actress",
    displayOrder: 4,
    nominees: [
      { name: "Florence Pugh", movie: "The Last Horizon" },
      { name: "Cate Blanchett", movie: "Midnight in Paris" },
      { name: "Saoirse Ronan", movie: "The Electric Dream" },
      { name: "Zendaya", movie: "Beneath the Surface" },
      { name: "Amy Adams", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Supporting Actor",
    displayOrder: 5,
    nominees: [
      { name: "Josh O'Connor", movie: "The Last Horizon" },
      { name: "Willem Dafoe", movie: "Midnight in Paris" },
      { name: "Kieran Culkin", movie: "The Electric Dream" },
      { name: "Clarence 'Doc' Brown", movie: "Beneath the Surface" },
      { name: "Javier Bardem", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Supporting Actress",
    displayOrder: 6,
    nominees: [
      { name: "Rachel Zegler", movie: "The Last Horizon" },
      { name: "Tilda Swinton", movie: "Midnight in Paris" },
      { name: "Emma Stone", movie: "The Electric Dream" },
      { name: "Michaela Coel", movie: "Beneath the Surface" },
      { name: "Viola Davis", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Original Screenplay",
    displayOrder: 7,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Adapted Screenplay",
    displayOrder: 8,
    nominees: [
      { name: "The Penguin's Tale", movie: "The Penguin's Tale" },
      { name: "Echoes of Tomorrow", movie: "Echoes of Tomorrow" },
      { name: "The Forgotten Garden", movie: "The Forgotten Garden" },
      { name: "Silent Voices", movie: "Silent Voices" },
      { name: "The Last Symphony", movie: "The Last Symphony" },
    ],
  },
  {
    name: "Animated Feature",
    displayOrder: 9,
    nominees: [
      { name: "Into the Spider-Verse 2", movie: "Into the Spider-Verse 2" },
      { name: "The Tiger's Return", movie: "The Tiger's Return" },
      { name: "Imaginary Friend", movie: "Imaginary Friend" },
      { name: "Pixar's Soul 2", movie: "Pixar's Soul 2" },
      { name: "The Dragon's Apprentice", movie: "The Dragon's Apprentice" },
    ],
  },
  {
    name: "International Feature",
    displayOrder: 10,
    nominees: [
      { name: "The Fire Within", movie: "The Fire Within", imageUrl: "/images/intl/fire-within.jpg" },
      { name: "La Vie en Rose", movie: "La Vie en Rose", imageUrl: "/images/intl/la-vie-en-rose.jpg" },
      { name: "Silent Mountains", movie: "Silent Mountains", imageUrl: "/images/intl/silent-mountains.jpg" },
      { name: "The Last Train", movie: "The Last Train", imageUrl: "/images/intl/last-train.jpg" },
      { name: "Memories of Kyoto", movie: "Memories of Kyoto", imageUrl: "/images/intl/memories-kyoto.jpg" },
    ],
  },
  {
    name: "Documentary Feature",
    displayOrder: 11,
    nominees: [
      { name: "Ocean's Warning", movie: "Ocean's Warning" },
      { name: "The Last Generation", movie: "The Last Generation" },
      { name: "Voices of the Amazon", movie: "Voices of the Amazon" },
      { name: "Breaking the Silence", movie: "Breaking the Silence" },
      { name: "The Space Between Us", movie: "The Space Between Us" },
    ],
  },
  {
    name: "Cinematography",
    displayOrder: 12,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Film Editing",
    displayOrder: 13,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Visual Effects",
    displayOrder: 14,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Score",
    displayOrder: 15,
    nominees: [
      { name: "Hans Zimmer", movie: "The Last Horizon" },
      { name: "John Williams", movie: "Midnight in Paris" },
      { name: "Trent Reznor", movie: "The Electric Dream" },
      { name: "Jóhann Jóhannsson", movie: "Beneath the Surface" },
      { name: "Alexandre Desplat", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Original Song",
    displayOrder: 16,
    nominees: [
      { name: "Starfall", movie: "The Last Horizon" },
      { name: "Paris After Dark", movie: "Midnight in Paris" },
      { name: "Electric Dreams", movie: "The Electric Dream" },
      { name: "Beneath the Waves", movie: "Beneath the Surface" },
      { name: "Homeward Bound", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Production Design",
    displayOrder: 17,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Costume Design",
    displayOrder: 18,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Sound",
    displayOrder: 19,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
  {
    name: "Makeup & Hairstyling",
    displayOrder: 20,
    nominees: [
      { name: "The Last Horizon", movie: "The Last Horizon" },
      { name: "Midnight in Paris", movie: "Midnight in Paris" },
      { name: "The Electric Dream", movie: "The Electric Dream" },
      { name: "Beneath the Surface", movie: "Beneath the Surface" },
      { name: "The Long Road Home", movie: "The Long Road Home" },
    ],
  },
];

/**
 * Scoring rules:
 * - 1st place: 7 points
 * - 2nd place: 6 points
 * - 3rd place: 5 points
 * - 4th place: 4 points
 * - 5th place: 3 points
 * 
 * Or the traditional Oscars point system:
 * - 1st: 10 points
 * - 2nd: 7.5 points (not recommended for integer storage)
 */
export const scoringWeights = [7, 6, 5, 4, 3];
