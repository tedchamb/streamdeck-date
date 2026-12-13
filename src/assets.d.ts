declare module "*.woff" {
  type FontGlyph = { width: number; path?: string };
  const glyphs: {
    height: number;
    [character: string]: number | FontGlyph;
  };
  export default glyphs;
}
