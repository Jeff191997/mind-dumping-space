export const siteName = 'Mind Dumping Space';

export const categories = ['Useful', 'Ideas', 'Vent', 'Life'];

export function categoryPath(category) {
  return `/category/${category.toLowerCase()}`;
}

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

export function formatDate(value) {
  return dateFormatter.format(new Date(value));
}
