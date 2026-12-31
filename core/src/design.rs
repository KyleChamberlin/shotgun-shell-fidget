//! SPDX-License-Identifier: MIT
use crate::{Config, Size};

const LAYER: f64 = 0.2;
const SKIN: f64 = 0.6;
const MAGNET_PLAY: f64 = 0.3;
const HEAD: f64 = 2.;
const SEAT_PLAY: f64 = 0.2;
const KNUCKLE: f64 = 4.8;
const HOOK_RADIUS: f64 = 4.;
const UNDERSIDE: f64 = 4.6;
const BUTT_DROP: f64 = 2.5;
const ROOM_AROUND_MAGNET: f64 = 9.;

pub fn problems(of: &Config) -> Vec<String> {
    let thinnest = of["magnet_d"] + ROOM_AROUND_MAGNET;
    if of["shell_d"] < thinnest {
        return vec![format!(
            "Shell width: enter at least {thinnest} mm, or the magnet does not fit in."
        )];
    }
    Vec::new()
}

pub fn parts(of: &Config) -> Vec<(&'static str, u32, Size)> {
    let (shell, wall) = (of["shell_d"], of["wall"]);
    let head_bore = shell + 2. * of["gap"] + HEAD;
    let barrel = head_bore + 2. * wall;
    let pitch = head_bore + wall;
    let pocket = of["magnet_d"] + MAGNET_PLAY;
    let chamber = ((of["magnet_h"] + LAYER) / LAYER - 0.001).ceil() * LAYER;
    let barrel_length = SKIN + chamber + of["cover"] + of["shell_h"] + SEAT_PLAY;
    let latch = ((head_bore / 2. + pocket / 2. + 1.).powi(2) - (pitch / 2.).powi(2)).sqrt();
    let crown = (barrel / 2. + 0.4).max(latch + pocket / 2. + 1.6);
    let belly = -head_bore / 2. - KNUCKLE - 0.1 - UNDERSIDE;
    let width = pitch + barrel + 1.2;
    let sizes = vec![
        (
            "barrels",
            1,
            [
                width,
                crown - belly,
                barrel_length + of["hinge_gap"] + KNUCKLE + HOOK_RADIUS,
            ],
        ),
        ("stock", 1, [width, crown - belly + BUTT_DROP, of["stock_l"]]),
        ("shell", 2, [shell + HEAD, shell + HEAD, of["shell_h"]]),
    ];
    sizes
        .into_iter()
        .map(|(id, quantity, size)| (id, quantity, size.map(to_the_micrometre)))
        .collect()
}

fn to_the_micrometre(size: f64) -> f64 {
    (size * 1000.).round() / 1000.
}
