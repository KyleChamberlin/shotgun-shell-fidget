/* SPDX-License-Identifier: CERN-OHL-P-2.0 */
/* [Part] */
part = "barrels"; // [barrels,stock,shell,assembly]

/* [Shells] */
// Across the body. The head is 2 mm wider.
shell_d = 18; // [13:1:24]
// From end to end.
shell_h = 44; // [30:1:70]

/* [Magnets] */
// Across one magnet.
magnet_d = 6; // [4:0.5:10]
// Of one magnet.
magnet_h = 2; // [1:0.1:4]
// Plastic between a shell and the magnet below it. More plastic, less pull.
cover = 0.8; // [0.4:0.2:2]

/* [Stock] */
// From the breech to the end you hold.
stock_l = 45; // [40:1:90]

/* [Fit] */
// Around the barrels, and between them.
wall = 2.4; // [1.6:0.4:4]
// Room around a shell, on each side.
gap = 0.3; // [0.2:0.05:0.5]
// Room around the pin where it turns, on each side.
hinge_gap = 0.2; // [0.1:0.05:0.5]

/* [Hidden] */
$fn = 96;
layer = 0.2;
skin = 0.6;
magnet_play = 0.3;
head = 2;
head_h = 6;
head_flare = head/2;
seat_play = 0.2;
lead_in = 0.6;
edge = 1;
mark_depth = 0.8;
vent_d = 3;
opening_shown = 40;

slot_magnet_up = "N";
barrels_latch_up = "N";
stock_is_turned_over = true;

pin_d = 3;
pin_l = 30;
pin_grip = 0;
hook_r = 4;
hook_w = 18;
hook_side_gap = 0.3;
knuckle = 4.8;
knuckle_relief = 0.5;
underside = 4.6;
flare_l = 18;
squareness = 3;

wrist = [15, 12.5];
butt = [15.5, 13];
wrist_rise = 1.5;
butt_drop = 2.5;
wrist_at = 0.58*stock_l;
butt_at = 0.76*stock_l;

breech_gap = hinge_gap;
hook_play = 0.6+hinge_gap;
pocket_d = magnet_d+magnet_play;
chamber_h = ceil((magnet_h+layer)/layer-0.001)*layer;
slot_floor = skin+chamber_h+cover;
bore_d = shell_d+2*gap;
head_bore_d = bore_d+head;
barrel_d = head_bore_d+2*wall;
pitch = head_bore_d+wall;
barrel_l = slot_floor+shell_h+seat_play;
vent_x = pocket_d/2+1+vent_d/2;

latch_reach = head_bore_d/2+pocket_d/2+1;
latch_y = sqrt(latch_reach*latch_reach-pitch*pitch/4);
crown = max(barrel_d/2+0.4, latch_y+pocket_d/2+1.6);
pivot_y = -head_bore_d/2-knuckle-0.1;
belly = pivot_y-underside;
breech = [pitch/2+barrel_d/2+0.6, (crown-belly)/2];
breech_y = (crown+belly)/2;
pivot_z = barrel_l+breech_gap+knuckle;

assert(shell_d >= magnet_d+9, "The shells are too thin for these magnets.");

function opposite(pole) = pole == "N" ? "S" : "N";
stock_latch_down = opposite(barrels_latch_up);
stock_latch_up = stock_is_turned_over ? opposite(stock_latch_down) : stock_latch_down;
shell_magnet_down = opposite(slot_magnet_up);
shell_magnet_up = opposite(shell_magnet_down);

function ease(t) = (1-cos(180*max(0, min(1, t))))/2;
function mix(a, b, t) = a+(b-a)*t;
function bent(x, power) = sign(x)*pow(abs(x), power);
function rounded_box(half, power, y) = [
  for (i = [0:$fn-1]) let (a = 360*i/$fn)
    [half.x*bent(cos(a), 2/power), y+half.y*bent(sin(a), 2/power)]
];
function two_barrels() = [
  for (i = [0:$fn-1]) let (
    a = 360*i/$fn,
    side = sqrt(cos(a)*cos(a)+0.02)-0.01,
    r = side*pitch/2+sqrt(barrel_d*barrel_d/4-pitch*pitch/4*sin(a)*sin(a))
  ) r*[cos(a), sin(a)]
];
function inset(ring, by, y) = [
  for (p = ring) let (from = p-[0, y]) [0, y]+from*(1-by/norm(from))
];
function at_height(ring, z) = [for (p = ring) [p.x, p.y, z]];

module skin_over(rings) {
  n = len(rings[0]);
  last = len(rings)-1;
  polyhedron(
    points=[for (ring = rings) each ring],
    faces=concat(
      [[for (i = [0:n-1]) i]],
      [for (k = [0:last-1], i = [0:n-1]) let (j = (i+1)%n) [k*n+i, (k+1)*n+i, (k+1)*n+j]],
      [for (k = [0:last-1], i = [0:n-1]) let (j = (i+1)%n) [k*n+i, (k+1)*n+j, k*n+j]],
      [[for (i = [n-1:-1:0]) last*n+i]]
    ),
    convexity=6
  );
}

function breech_outline() = rounded_box(breech, squareness, breech_y);

module barrels_outside() {
  round_part = two_barrels();
  square_part = breech_outline();
  flare_from = barrel_l-edge-flare_l;
  skin_over(concat(
    [at_height(inset(round_part, edge, 0), 0), at_height(round_part, edge)],
    [for (i = [0:24]) at_height(mix(round_part, square_part, ease(i/24)), flare_from+flare_l*i/24)],
    [at_height(inset(square_part, edge, breech_y), barrel_l)]
  ));
}

function stock_section(z) = let (
  to_wrist = ease(z/wrist_at),
  to_butt = ease((z-wrist_at)/(butt_at-wrist_at)),
  half = mix(mix(breech, wrist, to_wrist), butt, to_butt),
  low = mix(mix(belly, belly+wrist_rise, to_wrist), belly-butt_drop, to_butt)
) [half, low+half.y, mix(squareness, 2.3, to_wrist)];
function stock_ring(z, scale=1) = let (s = stock_section(z)) rounded_box(s[0]*scale, s[2], s[1]);

module stock_outside() {
  breech_ring = breech_outline();
  dome = stock_l-butt_at;
  skin_over(concat(
    [at_height(inset(breech_ring, edge, breech_y), 0), at_height(breech_ring, edge)],
    [for (i = [1:16]) let (z = edge+(wrist_at-edge)*i/16) at_height(stock_ring(z), z)],
    [for (i = [1:8]) let (z = wrist_at+(butt_at-wrist_at)*i/8) at_height(stock_ring(z), z)],
    [for (i = [1:14]) at_height(stock_ring(butt_at, max(0.05, cos(90*i/14))), butt_at+dome*sin(90*i/14))]
  ));
}

module stroke(points, width) {
  for (i = [1:len(points)-1]) hull() {
    translate(points[i-1]) circle(d=width, $fn=24);
    translate(points[i]) circle(d=width, $fn=24);
  }
}

module letter(pole, size, width) {
  x = (size.x-width)/2;
  y = (size.y-width)/2;
  if (pole == "N") stroke([[-x, -y], [-x, y], [x, -y], [x, y]], width);
  if (pole == "S") stroke([[x, y], [-x, y], [-x, 0], [x, 0], [x, -y], [-x, -y]], width);
}

module mark(pole, top, size=[4.6, 4.8], width=0.9) {
  translate([0, 0, top-mark_depth]) linear_extrude(mark_depth) letter(pole, size, width);
}

module chamber(from) {
  translate([0, 0, from]) cylinder(d=pocket_d, h=chamber_h);
}

module along_x(d, from, to) {
  translate([from, 0, 0]) rotate([0, 90, 0]) cylinder(d=d, h=to-from);
}

module shell() {
  mark_size = [3.6, 2.4];
  flare_z = shell_h-head_h;
  difference() {
    union() {
      cylinder(d1=shell_d-1.2, d2=shell_d, h=0.6);
      translate([0, 0, 0.6]) cylinder(d=shell_d, h=shell_h-1.2);
      translate([0, 0, flare_z]) cylinder(d1=shell_d, d2=shell_d+head, h=head_flare);
      translate([0, 0, flare_z+head_flare]) cylinder(d=shell_d+head, h=head_h-head_flare-0.5);
      translate([0, 0, shell_h-0.5]) cylinder(d1=shell_d+head, d2=shell_d+head-1, h=0.5);
    }
    chamber(skin);
    translate([0, pocket_d/2+0.8+mark_size.y/2, 0]) mark(shell_magnet_up, skin+chamber_h, mark_size, 0.6);
  }
}

module bore() {
  flare_z = slot_floor+shell_h-head_h-seat_play;
  chamber(skin);
  translate([0, pocket_d/2+1.15+2.4, 0]) mark(slot_magnet_up, skin+chamber_h);
  translate([0, 0, slot_floor]) cylinder(d=bore_d, h=shell_h);
  translate([0, 0, flare_z]) cylinder(d1=bore_d, d2=head_bore_d, h=head_flare);
  translate([0, 0, flare_z+head_flare-0.001]) cylinder(d=head_bore_d, h=barrel_l);
  translate([0, 0, barrel_l-lead_in]) cylinder(d1=head_bore_d, d2=head_bore_d+4*lead_in, h=2*lead_in);
  for (x = [-vent_x, vent_x]) translate([x, 0, -1]) cylinder(d=vent_d, h=slot_floor+2, $fn=32);
}

module hook() {
  translate([0, pivot_y, pivot_z]) along_x(2*hook_r, -hook_w/2, hook_w/2);
  translate([-hook_w/2, pivot_y-hook_r, barrel_l-3]) cube([hook_w, 2*hook_r, pivot_z-barrel_l+3]);
}

module barrels() {
  latch_z = barrel_l-skin-chamber_h;
  difference() {
    union() {
      difference() {
        barrels_outside();
        translate([-100, pivot_y+2.6-100, barrel_l-knuckle_relief]) cube([200, 100, 10]);
      }
      hook();
    }
    for (x = [-pitch/2, pitch/2]) translate([x, 0, 0]) bore();
    translate([0, latch_y, 0]) chamber(latch_z);
    translate([0, pivot_y+2, 0]) rotate(180) mark(barrels_latch_up, latch_z+chamber_h);
    translate([0, pivot_y, pivot_z]) along_x(pin_d+2*hinge_gap, -hook_w, hook_w);
  }
}

module hook_room() {
  reach = hook_r+hook_play;
  half = hook_w/2+hook_side_gap;
  translate([0, pivot_y, knuckle]) along_x(2*reach, -half, half);
  translate([-half, pivot_y-50, -1]) cube([2*half, 50, knuckle+reach+1]);
  translate([-half, pivot_y-1, -1]) cube([2*half, reach+1, knuckle+1]);
}

module knuckle_corner() {
  corner = knuckle*(1-tan(22.5));
  translate([-100, belly, 0]) rotate([90, 0, 90]) linear_extrude(200)
    polygon([[-50, -50], [underside-knuckle*tan(22.5), -50], [underside-knuckle*tan(22.5), 0], [0, corner], [-50, corner+50]]);
}

module stock() {
  difference() {
    stock_outside();
    hook_room();
    knuckle_corner();
    translate([0, latch_y, 0]) chamber(skin);
    translate([0, latch_y-pocket_d/2-1.15-2.4, 0]) mark(stock_latch_up, skin+chamber_h);
    translate([0, pivot_y, knuckle]) along_x(pin_d+2*pin_grip, -pin_l/2-0.3, 100);
  }
}

module pin_in_place() {
  translate([0, pivot_y, pivot_z]) along_x(pin_d, -pin_l/2, pin_l/2);
}

module stock_in_place(angle=0) {
  translate([0, pivot_y, pivot_z]) rotate([angle, 0, 0]) translate([0, -pivot_y, -knuckle]) stock();
}

module shells_in_place(lift=0) {
  for (x = [-pitch/2, pitch/2]) translate([x, 0, slot_floor+lift]) shell();
}

module assembly() {
  rotate([90, 0, 0]) held_together(opening_shown);
}

module held_together(angle=0) {
  color("tan") barrels();
  color("teal") shells_in_place();
  color("sienna") stock_in_place(angle);
  color("silver") pin_in_place();
}

if (part == "barrels") barrels();
if (part == "stock") stock();
if (part == "shell") shell();
if (part == "assembly") assembly();
