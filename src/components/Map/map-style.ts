export const MAP_STYLES = [
  'normal',
  'macaron',
  'graffiti',
  'whitesmoke',
  'dark',
  'fresh',
  'darkblue',
  'blue',
  'light',
  'grey',
] as const;

export type MapStyle = (typeof MAP_STYLES)[number];
