/* SPDX-License-Identifier: CERN-OHL-P-2.0 */
/* [Part] */
part = "tray"; // [tray,lid,assembly]

/* [Size] */
// Outside, from side to side.
width = 60; // [30:1:200]
// Outside, from front to back.
depth = 40; // [30:1:200]
// Without the lid.
height = 25; // [10:1:200]

/* [Fit] */
// Of the sides and the floor.
wall = 2; // [1.2:0.4:6]
// Room around the rim of the lid, on each side.
gap = 0.3; // [0:0.05:1]

/* [Hidden] */
overlap = 0.01;
plate = 2;
rim = 4;
free_height = 2;

assert(height >= wall + rim + free_height, "The tray is too low for the rim of the lid.");

module block(size) {
  translate([-size.x/2, -size.y/2, 0]) cube(size);
}

module tray() {
  difference() {
    block([width, depth, height]);
    translate([0, 0, wall]) block([width-2*wall, depth-2*wall, height]);
  }
}

module lid() {
  block([width, depth, plate]);
  translate([0, 0, plate-overlap]) block([width-2*(wall+gap), depth-2*(wall+gap), rim+overlap]);
}

module lid_in_place() {
  translate([0, 0, height+plate]) rotate([180, 0, 0]) lid();
}

module assembly() {
  color("tan") tray();
  color("teal", 0.6) lid_in_place();
}

if (part == "tray") tray();
if (part == "lid") lid();
if (part == "assembly") assembly();
