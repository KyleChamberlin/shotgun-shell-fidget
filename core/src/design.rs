//! SPDX-License-Identifier: MIT
use crate::{Config, Size};

const PLATE: f64 = 2.;
const RIM: f64 = 4.;
const FREE_HEIGHT: f64 = 2.;

pub fn problems(of: &Config) -> Vec<String> {
    let lowest = of["wall"] + RIM + FREE_HEIGHT;
    if of["height"] < lowest {
        return vec![format!(
            "Height: enter at least {lowest} mm, or the lid does not fit in."
        )];
    }
    Vec::new()
}

pub fn parts(of: &Config) -> Vec<(&'static str, u32, Size)> {
    let (width, depth) = (of["width"], of["depth"]);
    vec![
        ("tray", 1, [width, depth, of["height"]]),
        ("lid", 1, [width, depth, PLATE + RIM]),
    ]
}
