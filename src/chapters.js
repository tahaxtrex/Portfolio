/* Sample chapters for the public review of the creative framework. */
export const chapters = {
  morocco: {
    name: 'Rabat', area: 'Morocco', lat: 34.02, lon: -6.84, tag: 'Departure',
    subtitle: 'The first flight.', lead: 'Start on an illustrated street in Agdal.',
    title: 'The Agdal street', body: 'The opening pairs a 3D street with illustrated water and sky.',
    entry: 'Rabat', artifact: 'Scene notes', mark: 'MA'
  },
  nyc: {
    name: 'New York', area: 'United States', lat: 40.71, lon: -74.01, tag: 'Arrival',
    subtitle: 'Across the Atlantic.', lead: 'A cloud bank opens to reveal the city.',
    title: 'The harbor', body: 'The landing is an illustrated view from the water.',
    entry: 'New York', artifact: 'Scene notes', mark: 'NY'
  },
  bremen: {
    name: 'Bremen', area: 'Germany', lat: 53.08, lon: 8.80, tag: 'Engineering',
    subtitle: 'A future chapter.', lead: 'The next story follows an engineering decision.',
    title: 'Bremen', body: 'This chapter is planned for a later pass.',
    entry: 'Bremen', artifact: 'Chapter notes', mark: 'DE'
  },
  teide: {
    name: 'Teide', area: 'Tenerife', lat: 28.27, lon: -16.64, tag: 'Ascent',
    subtitle: 'A volcanic ascent.', lead: 'Move the slider to follow the hiker up the illustrated slope.',
    title: 'From model to mountain', body: 'Choose a local clip to try the transition.',
    entry: 'Teide', artifact: 'Scene notes', mark: 'TF'
  },
  studio: {
    name: 'Rabat in 3D', area: 'Work', lat: 34.02, lon: -6.84, tag: 'Case study',
    subtitle: 'One camera across two renderers.',
    lead: 'Explore how the illustrated street and the 3D street share the same camera.',
    title: 'Building the first flight',
    body: 'Three.js depth-sorts and lights the street. The tile and aircraft window share one outline. The Atlantic is revealed through that outline as the camera moves forward.',
    entry: 'The first flight', artifact: 'Project notes', mark: '3D'
  }
};
export const routes = {
  life: ['morocco', 'nyc', 'bremen', 'teide'],
  work: ['studio']
};
