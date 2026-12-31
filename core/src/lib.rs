//! SPDX-License-Identifier: MIT
mod design;

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use wasm_bindgen::prelude::*;

pub type Config = BTreeMap<String, f64>;
pub type Size = [f64; 3];
type Answers = BTreeMap<String, Option<f64>>;

const TABLE: &str = include_str!("../../cad/parameters.json");

#[derive(Deserialize)]
struct Table {
    parameters: Vec<Parameter>,
    printer: Vec<Parameter>,
    parts: Vec<Label>,
}

#[derive(Deserialize)]
struct Parameter {
    name: String,
    label: String,
    default: f64,
    min: f64,
    max: f64,
    #[serde(default)]
    unit: String,
    #[serde(default)]
    options: Vec<String>,
}

#[derive(Deserialize)]
struct Label {
    id: String,
    label: String,
}

#[derive(Debug, Serialize)]
pub struct Part {
    pub id: String,
    pub label: String,
    pub qty: u32,
    pub size: Size,
}

#[derive(Debug, Serialize)]
pub struct Plan {
    pub config: Config,
    pub errors: Vec<String>,
    pub parts: Vec<Part>,
}

impl Parameter {
    fn accepts(&self, value: f64) -> bool {
        (self.min..=self.max).contains(&value) && (self.options.is_empty() || value.fract() == 0.)
    }

    fn advice(&self) -> String {
        let Self {
            label, min, max, unit, ..
        } = self;
        format!("{label}: enter {min} to {max} {unit}").trim_end().to_owned() + "."
    }
}

fn fits(size: Size, config: &Config) -> bool {
    let bed = [config["bed_x"], config["bed_y"]];
    let lies = |x: f64, y: f64| x <= bed[0] && y <= bed[1];
    (lies(size[0], size[1]) || lies(size[1], size[0])) && size[2] <= config["bed_z"]
}

pub fn plan(answers: &Answers) -> Plan {
    let table: Table = serde_json::from_str(TABLE).expect("cad/parameters.json does not have the expected fields");
    let mut config = Config::new();
    let mut errors = Vec::new();
    for parameter in table.parameters.iter().chain(&table.printer) {
        let answer = answers.get(&parameter.name).copied().unwrap_or(Some(parameter.default));
        match answer.filter(|value| parameter.accepts(*value)) {
            Some(value) => {
                config.insert(parameter.name.clone(), value);
            }
            None => errors.push(parameter.advice()),
        }
    }
    if errors.is_empty() {
        errors = design::problems(&config);
    }
    if !errors.is_empty() {
        return Plan {
            config,
            errors,
            parts: Vec::new(),
        };
    }
    let label = |id: &str| {
        let known = table.parts.iter().find(|part| part.id == id);
        known
            .expect("a planned part is not in cad/parameters.json")
            .label
            .clone()
    };
    let parts: Vec<Part> = design::parts(&config)
        .into_iter()
        .map(|(id, qty, size)| Part {
            id: id.to_owned(),
            label: label(id),
            qty,
            size,
        })
        .collect();
    for part in parts.iter().filter(|part| !fits(part.size, &config)) {
        errors.push(format!("{} is too big for the printer.", part.label));
    }
    Plan { config, errors, parts }
}

#[wasm_bindgen]
pub fn plan_json(answers: &str) -> Result<String, JsValue> {
    let answers = serde_json::from_str(answers).map_err(|error| JsValue::from_str(&error.to_string()))?;
    serde_json::to_string(&plan(&answers)).map_err(|error| JsValue::from_str(&error.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[derive(Deserialize)]
    struct Design {
        case: String,
        config: Answers,
        refused_by: Vec<String>,
    }

    #[test]
    fn accepts_and_refuses_the_agreed_designs() {
        let designs: Vec<Design> = serde_json::from_str(include_str!("../../tests/designs.json")).unwrap();
        for Design {
            case,
            config,
            refused_by,
        } in designs
        {
            let errors = plan(&config).errors;
            assert_eq!(errors.is_empty(), refused_by.is_empty(), "{case}: {errors:?}");
        }
    }

    #[test]
    fn names_the_range_of_an_empty_answer() {
        let empty = Answers::from([("shell_d".to_owned(), None)]);
        assert_eq!(plan(&empty).errors, ["Shell width: enter 13 to 24 mm."]);
    }

    #[test]
    fn turns_a_part_that_only_fits_sideways() {
        let sideways = Answers::from([
            ("shell_d".to_owned(), Some(24.)),
            ("bed_x".to_owned(), Some(60.)),
            ("bed_y".to_owned(), Some(70.)),
        ]);
        assert!(plan(&sideways).errors.is_empty());
    }
}
