# Power consumers card

Home Assistant dashboard card for what is drawing power, by room, with each consumer's draw now, its last 24 hours
and the energy used.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/list-light.png#gh-light-mode-only" width="400" alt="A home's plugs sorted by their draw now, a dryer at 842 W first, each with its icon as a power button, a bar, a line of its last 24 hours and its energy, under a chart of the plugs against the total consumption and room pills, with six idle plugs folded into one line">
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/list-dark.png#gh-dark-mode-only" width="400" alt="A home's plugs sorted by their draw now, a dryer at 842 W first, each with its icon as a power button, a bar, a line of its last 24 hours and its energy, under a chart of the plugs against the total consumption and room pills, with six idle plugs folded into one line">
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/tiles-light.png#gh-light-mode-only" width="400" alt="The same plugs as room tiles with each room's draw, and the rows grouped by room, each with a block for every hour of the last 24">
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/tiles-dark.png#gh-dark-mode-only" width="400" alt="The same plugs as room tiles with each room's draw, and the rows grouped by room, each with a block for every hour of the last 24">
</p>

## What is it?

A card for the smart plugs, wall switches and anything else that measures power. Give it whole areas, and every power
sensor in them is on the card, new devices included as they are added. Or name consumers one by one, with a name, an
icon or a switch of their own. The card answers what is drawing power now, where, and what it has drawn over the last
day.

Each consumer shows its draw now, a bar on a scale that keeps small draws visible beside large ones, its last 24 hours
as a line or as a block for each hour, the energy it has used in them, and its icon can turn its switch. Above the list, the
rooms can be pills or tiles that show only one room's consumers, and a chart shows the consumers' draw over the day
against the whole home's. Extras below the list or in tabs show running appliances, what is drawn all night, the
consumers' share of the home and what stands out from the days before.

It reads only Home Assistant's own data, the power sensors' states and the recorder's long-term statistics. No
integration is needed beyond whatever measures the power.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/power-consumers-card`
2. Open Power consumers card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/power-consumers-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/power-consumers-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except `rows` and `height`, which are set in YAML. The eye beside a
consumer from an area sets `exclude`.

| Name                 | Type    | Description                                                                                                                                                                                                                                                                                    | Default         |
| -------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `layout`             | string  | `full` or `line`, see [Layouts](#layouts)                                                                                                                                                                                                                                                      | `full`          |
| `title`              | string  | The card's title. A space hides it, and the header keeps the draw now                                                                                                                                                                                                                          | Power consumers |
| `icon`               | string  | The icon before the title, or at the start of the line. An empty one (`""`) is no icon                                                                                                                                                                                                         | `mdi:flash`     |
| `icon_color`         | boolean | Whether the icon is coloured while something is drawing                                                                                                                                                                                                                                        | `true`          |
| `areas`              | list    | Area ids. Every power sensor in them is a consumer, by its own area or its device's, so new devices come along by themselves                                                                                                                                                                   |                 |
| `entities`           | list    | Consumers named one by one, each a power sensor's entity id or an object with the options below. They come first, in their order, before the areas' consumers                                                                                                                                  |                 |
| `exclude`            | list    | Power sensors from the areas that aren't shown, such as a meter's (see [Meters in an area](#meters-in-an-area))                                                                                                                                                                                |                 |
| `show`               | string  | Which rows are shown. `all`, `top` the largest by `count`, or `fold` with the idle ones folded into one line under the list. An unavailable consumer is never idle. `none` shows no rows, only the header, the chart and the extras, and with the extras in tabs leaves out the consumers' tab | `all`           |
| `count`              | number  | How many consumers `top` shows                                                                                                                                                                                                                                                                 | 6               |
| `idle_below`         | number  | Below this many watts a consumer is idle, in every `show` mode. An idle consumer isn't counted as in use in the header, its row is drawn as idle, and `fold` folds it                                                                                                                          | 10              |
| `sort`               | string  | `power` sorts by the draw now, `fixed` keeps the order of `entities` and then of `areas`                                                                                                                                                                                                       | `power`         |
| `row_style`          | string  | A row's graph. `bar` draws a bar of the draw now and a line of the last 24 hours, `blocks` a block for each hour, coloured by what was drawn                                                                                                                                                   | `bar`           |
| `groups`             | list    | Groups of consumers, each under its title and total, with a switch of its own if it has one (see [Groups](#groups))                                                                                                                                                                            |                 |
| `toggles`            | boolean | Makes each row's round icon a power button for its switch, green while the switch is on. A row it can't turn, with no switch it knows or `toggle: false`, shows its icon on a plain circle, the icon still green while it is on, by its switch or else by drawing at least `idle_below`        | `false`         |
| `chart_max`          | number  | The watts at which every consumer's line of the last 24 hours reaches its top, unless more was drawn, so a standby's few watts stay a flat line. A consumer's own `chart_max` wins                                                                                                             | The most drawn  |
| `rooms`              | string  | The areas above the list, as `pills` or `tiles` with each one's draw. Choosing one shows only its consumers. `none` leaves them out                                                                                                                                                            | `none`          |
| `chart`              | boolean | A chart of the consumers' draw hour by hour over the last 24 hours, with the whole home's behind it when `house_total` is set                                                                                                                                                                  | `false`         |
| `chart_rows`         | number  | The chart's height in rows of a sections view, 1, 2 or 3                                                                                                                                                                                                                                       | 1               |
| `house_total`        | string  | A power sensor for the whole home, such as an electricity meter reader's. The status line, the chart and the share extra compare the consumers with it                                                                                                                                         |                 |
| `extras`             | list    | Any of `share`, `baseline`, `alerts` and `devices`, shown in that order (see [Extras](#extras))                                                                                                                                                                                                |                 |
| `extras_position`    | string  | `below` puts the extras under the list, `tabs` in tabs beside it                                                                                                                                                                                                                               | `below`         |
| `default_tab`        | string  | With the extras in tabs, the tab open at first. `consumers` or one of the extras. A tab the card doesn't show falls back to the first                                                                                                                                                          | `consumers`     |
| `baseline_always_on` | boolean | Whether the `baseline` extra counts the consumers marked `always_on`                                                                                                                                                                                                                           | `false`         |
| `alert_types`        | list    | What the `alerts` extra lists, any of `unavailable` (consumers without a reading), `more` and `less` (than usual)                                                                                                                                                                              | all three       |
| `list_rows`          | number  | The list's greatest height in rows of a sections view while the card follows its content. A longer list scrolls                                                                                                                                                                                | 4               |

### Options set in YAML only

| Name     | Type   | Description                                                                                                   | Default                             |
| -------- | ------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `rows`   | number | The card's height in rows of a sections view, where there is no layout tab, such as a masonry view or a stack | by its content, see [Sizes](#sizes) |
| `height` | number | The card's height in pixels, for a dashboard fitted by the pixel such as a kiosk. Not in the line layout      |                                     |

A consumer in `entities` can be an object with these:

| Name        | Type    | Description                                                                                                                                                   | Default                               |
| ----------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `entity`    | string  | The power sensor                                                                                                                                              | required                              |
| `name`      | string  | The name shown                                                                                                                                                | The device's name, or the entity's    |
| `icon`      | string  | The icon shown                                                                                                                                                | The switch's icon, or the sensor's    |
| `icon_off`  | string  | The icon shown in its place while the consumer is off, by its switch or else by drawing less than `idle_below`                                                | The same as when on                   |
| `switch`    | string  | The switch or light the row's power button turns                                                                                                              | The device's own switch (see below)   |
| `toggle`    | boolean | `false` keeps the row's icon from turning its switch, such as for a fridge                                                                                    | `true`                                |
| `always_on` | boolean | Runs all the time by design, such as a fridge or a heat pump, so the `baseline` extra leaves it out                                                           | `false`                               |
| `running`   | string  | A binary sensor that is on while the appliance runs, for the `devices` extra. [Run Cycle Planner](#run-cycle-planner)'s also shows the run on the row         |                                       |
| `alerts`    | boolean | `false` leaves the consumer out of the `alerts` extra, such as an appliance not used every day                                                                | `true`                                |
| `washdata`  | string  | A [WashData](#washdata) appliance's device id, whose cycle the row shows while it runs                                                                        | The power sensor's own, if WashData's |
| `chart_max` | number  | The watts at which the line of the last 24 hours reaches its top, unless more was drawn, so a standby's few watts stay a flat line                            | The most drawn                        |
| `inside`    | string  | The power sensor of the consumer this one is measured inside, such as the wall socket a plug sits in. See [Measured inside another](#measured-inside-another) |                                       |

The card finds a consumer's switch on the power sensor's device. It takes the device's switch or light that is no
setting and has no name of its own, as a plug's main switch has none, and a switch over a light made of it. A device
with several, such as a two-gang wall switch, gets no power button unless `switch` names one.

A group in `groups` has these, all of them optional:

| Name       | Type   | Description                                                                       | Default                                         |
| ---------- | ------ | --------------------------------------------------------------------------------- | ----------------------------------------------- |
| `name`     | string | The group's title                                                                 | Its areas' names, or without areas its switch's |
| `areas`    | list   | Area ids. The card's consumers in them are in the group                           |                                                 |
| `entities` | list   | Power sensors of the card's consumers, which are in the group whatever their area |                                                 |
| `switch`   | string | A switch, a light or a helper that the switch beside the title turns              | No switch                                       |

## What it shows

The header has the title, the consumers' draw added up and a status line with how many are drawing, and with
`house_total`, the whole home's draw and the consumers' share of it. With nothing drawing and no `house_total`, the
status line is left out.

A row is a consumer, with its icon, its name, its area when the card shows more than one, its draw now and its energy
over the last 24 hours. With `row_style: bar`, a bar shows the draw now on a logarithmic scale, so a 5 W router stays
visible beside an 800 W dryer, warm from 300 W up, under a line of the last 24 hours. With `blocks`, each of the 24
hours is a block, faint for nothing drawn, in the theme's accent for small draws and warm for large ones. Tapping a row
opens the power sensor's details. A consumer without a reading says so and is never folded away. The idle consumers, or
those past `count`, slide open under the list from the line that names them.

Sensors named in `entities` or `house_total` that Home Assistant doesn't have are counted on a line over the list, with
their entity IDs behind its info button. A line layout counts them after its title.

The round icon shows the draw, warm from 300 W up, or with `toggles` the switch, green while it is on and in the
theme's accent while it is off, and tapping it turns the switch.

The last 24 hours come from the recorder's long-term statistics of each power sensor, its mean for every hour, with
the hour under way as the sensor's reading now. The energy is worked out from those means, never from an energy
sensor, so it stays right even when a device reports its energy wrong. A power sensor needs `state_class: measurement`
for Home Assistant to keep its statistics. Most integrations set it. With no statistics for any of the sensors, the
chart says that there is no data.

### Layouts

- **`full`** shows the header and whichever of the chart, the rooms, the list and the extras are set.
- **`line`** is one row: the consumers' draw now, with the title, how many are drawing and their share of the whole home
  under it, and a chart of their last 24 hours at the right. Tapping it opens the whole card over it, which Escape or
  a tap outside closes.

<p>
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/line-light.png#gh-light-mode-only" width="510" alt="The consumers as one row, 2.39 kW drawn now by eight of them, 81 percent of the total, with their last 24 hours against the total at the right">
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="510" alt="The consumers as one row, 2.39 kW drawn now by eight of them, 81 percent of the total, with their last 24 hours against the total at the right">
</p>

### Extras

<p>
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/extras-light.png#gh-light-mode-only" width="410" alt="The three largest consumers, then the consumers' share of the total consumption, 54 % of 47.1 kWh, what is drawn at night, 141 W led by a desktop PC, and nothing that stands out">
<img src="https://raw.githubusercontent.com/jesmak/power-consumers-card/main/docs/images/extras-dark.png#gh-dark-mode-only" width="410" alt="The three largest consumers, then the consumers' share of the total consumption, 54 % of 47.1 kWh, what is drawn at night, 141 W led by a desktop PC, and nothing that stands out">
</p>

The extras come in this order, below the list or as tabs, whatever order `extras` names them in.

- **`share`** is the consumers' energy over the last 24 hours against the whole home's, with the four largest by name.
  It needs `house_total`.
- **`baseline`** is what the consumers draw all night. For each, it takes the lowest hourly mean between 02 and 05 of
  each of the last seven nights, and of those the middle night, so one night of laundry doesn't decide it. Consumers marked `always_on` are
  left out unless `baseline_always_on` is set. It adds them up and tells what that comes to in a year.
- **`alerts`** lists consumers without a reading, and those whose last 24 hours used at least half as much again as an
  average day of the week before, or at most two thirds of it, when that is also at least 0.1 kWh off. `alert_types`
  picks which of these it lists, and a consumer with `alerts: false` is left out, such as a washing machine that runs
  twice a week and so always stands out.
- **`devices`** lists the consumers given a `running` sensor, those running first, each with how long it has run or
  stood. Any binary sensor works, such as a threshold helper on the plug's power or an appliance's own integration.

### Run Cycle Planner

[Run Cycle Planner](https://github.com/jesmak/run_cycle_planner) records an appliance's runs and finds their cheapest
start. When a consumer's `running` is the running sensor of one of its devices, the row shows the run while it lasts,
with the program, the time left and a bar of its progress. Without a known end it shows how long the appliance has run.

### WashData

[WashData](https://github.com/3dg1luk43/ha_washdata) follows an appliance's cycles from its plug's power. When a
consumer is a WashData appliance, its row shows the cycle while it runs, with the program, or the state without one,
the time left, the phase and a bar of its progress. An appliance with no programs, such as WashData's threshold
device, shows how long it has run instead. The `devices` extra lists it as running without a `running` sensor of its
own. A consumer is a WashData appliance when its power sensor is WashData's own, the appliance's current
power, or when `washdata` names the appliance's device, such as for a plug that keeps its own power sensor. The card
finds the appliance's entities on its device by what WashData calls them, in any language.

### Groups

A group picks its consumers from those the card has by its own `areas` and `entities`, so a consumer's name, icon and
switch are set there and not in the group. A consumer is in the group that names it in `entities`, or else in the first
group that has its area. Those in no group come last, under Others.

Each group shows its consumers' draw added up, those folded away included, unless it has every consumer, as the header
then says the same. The groups are ordered as the rows are, by their largest consumer, or with `sort: fixed` as they are
listed. A group with a switch stays in view even when all its consumers are folded away. Choosing a room shows its
consumers without the groups.

The group's switch turns only the entity named in `switch`, not its consumers' switches one by one. To turn them all, name
a helper that they follow, such as a switch group or a toggle with an automation.

### Meters in an area

A power sensor in an area is taken as a consumer whatever it measures. An electricity meter reader, a charger that
reports its power in two units, or an appliance whose own integration reports the power its plug already measures, are
in the area too, and would be counted. Leave them out with `exclude`, and give the meter as `house_total` instead. Home
Assistant has no reliable way to tell a whole home's or a phase's total from a consumer, so the card doesn't guess.

### Measured inside another

A plug that measures one device, in a wall socket that is measured too, would count that device twice. Give the plug
`inside` with the socket's power sensor. When both are in the card, the socket's row shows what it measures, the plugs
inside it are set in under it one row each, and a last row shows what the socket draws besides them, never below 0 W,
as two meters seldom agree to the watt. The header, the chart, the rooms, the night-time draw and the share count the
socket alone, as it already holds the plugs. The appliances and the alerts list each plug as a consumer of its own. The
socket and its plugs fold and count towards `count` as one, by the socket, and are in the socket's group, as naming a
plug in a group has no effect. When the socket isn't in the card, the plug is a consumer like any other.

## Sizes

The card takes a whole section, its greatest width, and can be made as narrow as three quarters of one. Under 280
pixels, a row's name takes the row's width beside the icon, its draw and energy go under it, and the bar under them,
without the line of the last 24 hours or the area. Names wrap when they are long. The room pills and the tabs keep to
one line and scroll sideways when they don't fit, fading at the edge where there are more. A mouse drags them.

Under 400 pixels its padding narrows. In the tabs, each extra has an icon beside its name. Where the names and icons
don't fit, the icons are left out, and where the names alone don't fit, the tabs show only the icons, with each name as
a tooltip.

Its height is in whole rows of a sections view, from the layout tab, or from `rows` where there is none. Without either
the card follows its content on whole rows, with the list no taller than `list_rows`, past which it scrolls. The room
left over on the last row goes to the chart, or without one to the rows, each a few pixels taller, and what they can't
take goes between the list's parts, such as above the line of idle consumers. A card a few pixels over a whole row
keeps to the row under it, its rows a little tighter, and a list a few pixels too long for its room does the same rather
than scroll. A `height`
in pixels holds the card to that height instead, wherever the layout tab doesn't set its rows. Outside a sections view,
with neither `rows` nor `height`, the card is as tall as its content and `list_rows` has no say.

Held to a height, the header, the status line, the chart, the room pills and the tabs stay in view and the list scrolls
below them, with the room tiles above it and the line of idle consumers and the extras under it. Names then keep to one
line each, cut short with an ellipsis, with the whole name as a tooltip. The card is never held lower than these and
one row need, and the layout tab allows no fewer rows than that.

| Parts                               | Least rows |
| ----------------------------------- | ---------- |
| The list                            | 3          |
| The chart and the list              | 4          |
| The chart, pills, tabs and the list | 5          |
| A 3-row chart and the list          | 6          |

The line layout is one row.

## Examples

### A home's plugs, the meter left out

```yaml
type: custom:power-consumers-card
title: Power
areas:
  - living_room
  - kitchen
  - office
  - utility_room
exclude:
  - sensor.meter_power
house_total: sensor.meter_power
show: fold
rooms: pills
chart: true
toggles: true
entities:
  - entity: sensor.fridge_power
    toggle: false
    always_on: true
```

### The largest consumers and the extras in tabs

```yaml
type: custom:power-consumers-card
title: Right now
areas:
  - living_room
  - kitchen
  - office
show: top
count: 5
house_total: sensor.meter_power
extras:
  - baseline
  - share
  - alerts
extras_position: tabs
```

### Appliances with a running sensor

```yaml
type: custom:power-consumers-card
title: Appliances
entities:
  - entity: sensor.washing_machine_power
    running: binary_sensor.washing_machine_running
  - entity: sensor.dryer_power
    running: binary_sensor.dryer_running
  - entity: sensor.dishwasher_power
    running: binary_sensor.dishwasher_running
extras:
  - devices
```

### Heaters in groups with a switch each

```yaml
type: custom:power-consumers-card
title: Heaters
sort: fixed
toggles: true
entities:
  - entity: sensor.living_room_heater_power
    icon: mdi:radiator
    icon_off: mdi:radiator-off
  - entity: sensor.bedroom_heater_power
    icon: mdi:radiator
    icon_off: mdi:radiator-off
  - entity: sensor.garage_heater_power
    icon: mdi:radiator
    icon_off: mdi:radiator-off
groups:
  - name: House
    switch: input_boolean.house_heating
    entities:
      - sensor.living_room_heater_power
      - sensor.bedroom_heater_power
  - name: Garage
    switch: input_boolean.garage_heating
    entities:
      - sensor.garage_heater_power
```

## Upgrading from 2.0

`groups` replaces `group_by_area`. A card that has `group_by_area: true` still shows a group for each area, and the visual
editor writes them as `groups` the next time the card is changed in it. Consumers without an area are now under Others.

## Upgrading from 1.x

A card with `height_mode`, `max_height`, `row_step` or `scroll_indicator` shows an error that names them until they are
removed. A card held by `height_mode: fixed` keeps its `height`, or better, gets its rows from the layout tab, or from
`rows` where there is none. In place of `max_height`, `list_rows` sets the list's greatest height in rows. In a sections view
the card ends on whole rows, and its list always shows a thin scrollbar with fading edges when it scrolls.

An empty title no longer takes the header away. The header keeps the draw now, without the title.

The title has an icon before it, coloured while something is drawing. `icon_color: false` leaves out the colour, and
`icon: ""` the icon.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code. English
and Finnish are there. To add a language, copy `en.json`, translate its texts and open a pull request. A file may name
a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`), and
then to English.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/power-consumers-card.js`, which is
the file the Marketplace installs and is committed to the repository.

| Path                          | What it contains                                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------- |
| `src/power-consumers-card.ts` | The card itself                                                                                   |
| `src/editor.ts`               | The visual editor                                                                                 |
| `src/consumers.ts`            | Choosing the consumers and their switches, the last 24 hours, energy, the baseline and the alerts |
| `src/types.ts`                | The configuration                                                                                 |
| `src/list-size.ts`            | The card's height on the rows of a sections view, shared with the author's other cards            |
| `src/look.ts`                 | The look shared with the author's other cards                                                     |
| `src/fade.ts`                 | The fading edges of what scrolls, shared with the author's other cards                            |
| `src/side-scroll.ts`          | The rows of buttons that scroll sideways, the room pills and the tabs                             |
| `src/editor-parts.ts`         | The editor's parts shared with the author's other cards                                           |
| `src/hass.ts`                 | The little of Home Assistant's types the card needs                                               |
| `src/localize/languages/`     | The card's texts, one JSON file per language                                                      |
| `docs/screenshots.json`       | The made-up data the README's screenshots are taken from                                          |
| `tests/`                      | Tests, run with vitest                                                                            |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/power-consumers-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/power-consumers-card?style=for-the-badge
[releases]: https://github.com/jesmak/power-consumers-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/power-consumers-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=power-consumers-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/power-consumers-card.svg?style=for-the-badge
