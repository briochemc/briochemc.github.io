// Live widgets that can sit next to a bibliography entry, keyed by the entry's
// key in data/bibliography.yaml. (Kept here and not in the YAML so that the
// Franklin build on this branch never sees a field it does not know.)
//
// A widget is an ES module that exports a factory returning a DOM node, which
// is what every ClimateWidgets widget is. Nothing is fetched until the reader
// opens it.

export interface Widget {
  /** Short name shown on the teaser and above the widget. */
  title: string;
  /** One line under the widget saying what to do with it. */
  caption: string;
  /** URL of the ES module. */
  module: string;
  /** Name of the exported factory. */
  factory: string;
  /** Options passed to the factory. */
  options?: Record<string, unknown>;
  /** Small square preview, served from public/. */
  thumbnail: string;
  /** Height to reserve while the module loads, in px. */
  height: number;
  /** Where the full page for the widget lives. */
  page: string;
}

const CLIMATE_WIDGETS = "https://briochemc.github.io/ClimateWidgets/";

export const widgets: Record<string, Widget> = {
  ClimateWidgets: {
    title: "The Coriolis effect",
    caption:
      "Drag anywhere to throw a ball across the turntable, then switch between the room’s view and the turntable’s.",
    module: CLIMATE_WIDGETS + "lib/coriolis/widget.js",
    factory: "createCoriolisWidget",
    thumbnail: "/coriolis-thumb.png",
    height: 780,
    page: CLIMATE_WIDGETS + "coriolis/",
  },
};
