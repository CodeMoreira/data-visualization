// the function return two colors, one for the background and one for the border
export function generatePastelColor() {
  const hue = Math.floor(Math.random() * 360);
  const saturation = Math.floor(Math.random() * 30) + 30;
  const lightness = Math.floor(Math.random() * 45) + 45;
  const backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness - 10}%)`;
  const borderColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  return [backgroundColor, borderColor];
}
