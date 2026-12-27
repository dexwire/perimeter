// Where the big places of the map are. Everything else is laid out around them. No drawing.

export const SIZE = 448; // the height map covers this many metres, one sample per metre
export const RADIUS = 200; // how far out heroes can go
export const RIM = 192; // where the cliffs around the valley begin
export const TOWN_FLAT = 42; // level ground for the castle town in the middle
export const VILLAGE_FLAT = 27; // and for the goblins in the hills

export const PLACES = {
  town: { x: 0, z: 0, name: 'Kingshearth' },
  village: { x: -67, z: 56, name: 'Grubble Green' },
  hills: { x: -92, z: 77, name: 'The Tumbledown Hills' },
  forest: { x: -106, z: -56, name: 'The Old Oakwood' },
  snow: { x: 0, z: -120, name: 'Frostpeak' },
  desert: { x: 120, z: -10, name: 'The Sunscorch Desert' },
  volcano: { x: 31, z: 116, name: 'Cinder Mountain' },
  // Below the ground
  crystal: { x: 98, z: -44, name: 'The Crystal Hollow' },
  colony: { x: 128, z: 6, name: 'Emberden' },
  shrooms: { x: -112, z: -62, name: 'The Glowcap Caverns' },
  icecave: { x: 16, z: -116, name: 'The Frozen Halls' },
  magma: { x: 31, z: 116, name: 'The Molten Deep' },
  treehouse: { x: -92, z: -96, name: 'Acorn Keep' }, // the gnomes' oak
  sky: { x: -111, z: 100, name: 'Moonfeather Isle' },
};

/** Around the town, the land is cut like a cake: [name, from, to], in degrees from east over south. */
export const SLICES = [['desert', -48, 35], ['volcano', 35, 107], ['hills', 107, 174], ['forest', 174, 239], ['snow', 239, 312]];
