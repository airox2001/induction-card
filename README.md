# Induction Card

[![Release](https://img.shields.io/github/v/release/airox2001/induction-card)](https://github.com/airox2001/induction-card/releases)
[![License: MIT](https://img.shields.io/github/license/airox2001/induction-card)](LICENSE)

An animated Home Assistant card for an **induction hob** watched by an **energy meter on its line**, in **four styles**:
futuristic, industrial, sport and retro.
It shows the cooking level, a timer for the cooking session, the kWh and the cost of the session and of the day.

![Induction Card in its four styles](images/styles.png)

*Italiano più sotto.*

## What it shows

- **The hob seen from above**, drawn in the card's style. The more power, the more zones light up:
  1 zone = simmer, 2 = medium, 3 = high, 4 = boost. After cooking, an **H** (residual heat) stays on the zones that were lit.
- **The level**: Off, Simmer, Medium, High, Boost, plus Paused, Done! and Unavailable
- **The hob display**: a digit from 1 to 9, **P** for boost, **H** for residual heat
- **A power gauge** with the live reading in W and coloured bands for the levels
- **A timer**: while cooking, the elapsed time and the start time; during a pause, a countdown to the end;
  when done, the total time and from when to when; when off, the last cooking
- **Tiles**: kWh of the session (or of the last cooking), kWh of today (with `energy`), and the peak power with its time.
  With a price, the cost appears under the kWh
- **Current and voltage** under the timer, if you add them
- Tap the hob, the name or the gauge to open the usual Home Assistant details of the power sensor

## Levels and cooking sessions

![Other states: paused with current and voltage, medium, off, meter unavailable](images/states.png)

- At low settings an induction hob does not draw power all the time: it switches on and off every few seconds.
  So the level is taken from the **highest reading of the last 30 seconds** (`hold_time`), and it does not jump to Off at every pulse.
- A cooking session starts when the power goes above `on_above` (30 W).
- When the power drops to zero the card shows **Paused** with a countdown. If the power comes back within
  3 minutes (`grace_time`), it is still the same cooking.
- After 3 minutes at zero the cooking is over: **Done!** appears for 10 minutes, with the total time,
  the kWh, the cost and the peak. Then the card shows Off and keeps the last cooking.
- Cookings shorter than one minute are not kept.

## The four styles

| `style` | Look |
|---|---|
| `futuristic` | Dark glass with cyan and violet neon, pulsing rings on the zones, a segment bar and a neon arc gauge |
| `industrial` | Riveted steel, copper coils that glow orange, red pilot lamps, an analogue meter with brass screws, hazard stripes while cooking |
| `sport` | Carbon fibre, brake discs that spin, red and orange racing stripes, shift lights, a chequered flag when done |
| `retro` | Cream enamel and chrome, coil burners, bakelite knobs that turn with the level, a pilot lamp |

## Installation

The card is not in the default Marketplace / HACS catalog yet, so add it from its link:

**Home Assistant Marketplace (2026.11 and newer):** Settings → Marketplace → **Add from link**, paste `https://github.com/airox2001/induction-card` (type: Dashboard), then install *Induction Card*.

**HACS (2026.10 and older):** HACS → ⋮ → **Custom repositories** → `https://github.com/airox2001/induction-card`, category **Dashboard**, then install *Induction Card*.

**Manual:** copy `induction-card.js` to `/config/www/` and add the resource `/local/induction-card.js` (JavaScript module) in Settings → Dashboards → Resources.

## Configuration

The card is set up in YAML. In a dashboard: Add card, search for *Induction Card* (or Add card → Manual), then paste:

```yaml
type: custom:induction-card
entity: sensor.induction_hob_power
```

| Option | Default | Meaning |
|---|---|---|
| `entity` | required | Power sensor on the hob's line, in W, kW or MW |
| `energy` | none | Energy total of the same meter, in Wh, kWh or MWh. Adds the *Today* tile and makes the session kWh exact |
| `price` | none | Price of energy per kWh: a number (`0.25`) or an entity (`input_number`, `sensor`). Adds the cost under the kWh, in € |
| `current` | none | Current sensor, in A or mA, shown under the timer |
| `voltage` | none | Voltage sensor, in V, shown under the timer |
| `name` | the sensor's name | Name shown on the card. Without it, the sensor's name is used, minus a final "power" |
| `style` | `futuristic` | `futuristic`, `industrial`, `sport` or `retro` |
| `lang` | `it` | Language of the labels: `it` or `en` |
| `on_above` | `30` | W above which the hob counts as on (Simmer) |
| `medium_above` | `800` | W above which the level is Medium |
| `high_above` | `1800` | W above which the level is High |
| `boost_above` | `3000` | W above which the level is Boost |
| `max_power` | `3700` | W at the end of the gauge |
| `grace_time` | `180` | Seconds at zero before a cooking counts as finished |
| `hold_time` | `30` | Seconds of readings used for the level (the highest one counts) |

The four thresholds are put in ascending order by the card. An empty or negative value falls back to the default.

### Full example

```yaml
type: custom:induction-card
entity: sensor.induction_hob_power       # power, W, kW or MW (required)
energy: sensor.induction_hob_energy      # energy total, Wh, kWh or MWh
price: input_number.electricity_price    # or a number, e.g. 0.25
current: sensor.induction_hob_current    # optional, A or mA
voltage: sensor.induction_hob_voltage    # optional, V
name: Induction hob
style: industrial                        # futuristic, industrial, sport, retro
lang: en                                 # it (default) or en
on_above: 30
medium_above: 800
high_above: 1800
boost_above: 3000
max_power: 3700
grace_time: 180
hold_time: 30
```

### A bigger hob

For a hob with a higher power limit (for example 7.4 kW), move the gauge and the levels up:

```yaml
type: custom:induction-card
entity: sensor.induction_hob_power
energy: sensor.induction_hob_energy
price: 0.25
style: sport
lang: en
medium_above: 1200
high_above: 2800
boost_above: 4500
max_power: 7400
```

## Good to know

- **The card only reads.** It has no buttons and switches nothing: the meter on the line only measures.
- **One meter on the line cannot tell the zones apart.** The number of lit zones only pictures the overall level
  (1 zone = simmer ... 4 zones = boost), not which zones are really on.
- **Short pauses at low settings do not end the cooking.** The level uses the highest reading of the last 30 seconds,
  and only after 3 minutes at zero does **Done!** appear.
- The *Today* tile needs an energy sensor with long-term statistics (a `state_class`, as energy meters normally have).
  Without them the tile is hidden.
- The session and the last cooking are kept in the browser and rebuilt from the last 12 hours of history
  when the card opens, so phone and computer show the same thing.
- If the main entity does not exist in Home Assistant (a typo, a renamed entity), the card says **Entity not found: <id>** (*Entità non trovata* in Italian) and recovers by itself when the entity appears.
- Works with card-mod: the card keeps its styles when it redraws.
- With "reduce motion" turned on in the system, the animations stop.
- The fonts (Orbitron, Rajdhani and Righteous) are embedded in the file: no request to Google Fonts or any other server (see *Fonts*).

---

## Italiano

Scheda animata per Home Assistant per il **piano a induzione**, letto da un **misuratore di energia sulla sua linea**,
in **quattro stili**: futuristico, industriale, sport e retrò.

**Cosa mostra**

- Il **piano visto dall'alto**: più potenza, più zone accese (1 zona = mantenimento, 4 zone = boost), e la **H** di calore residuo dopo la cottura
- Il **livello**: Spento, Mantenimento, Medio, Alto, Boost, più In pausa, Finito! e Non disponibile
- Un **indicatore della potenza** in W
- Il **tempo di cottura**: da quando, il conto alla rovescia durante una pausa, la durata a fine cottura, l'ultima cottura a piano spento
- I **kWh e il costo** della cottura e di oggi, e il **picco** con l'orario
- **Corrente e tensione**, se le aggiungi

**Installazione:** la scheda non è ancora nel catalogo, quindi si aggiunge dal suo link: Impostazioni → Marketplace → **Add from link** (aggiungi da link) con `https://github.com/airox2001/induction-card` (tipo: Dashboard), poi installa *Induction Card*.
Con HACS (Home Assistant 2026.10 e precedenti): HACS → ⋮ → Repository personalizzati, stesso link, categoria **Dashboard**.

**Configurazione:** nella dashboard Aggiungi scheda → Manuale, poi incolla:

```yaml
type: custom:induction-card
entity: sensor.piano_induzione_potenza   # potenza in W (obbligatoria)
energy: sensor.piano_induzione_energia   # energia totale in kWh
price: input_number.prezzo_energia      # oppure un numero, es. 0.25
name: Piano induzione
style: futuristic                        # futuristic, industrial, sport, retro
```

Le scritte sono in italiano; con `lang: en` diventano in inglese. Le altre opzioni sono nella tabella qui sopra.

**Da sapere**

- La scheda legge soltanto: non ha pulsanti e non accende né spegne niente.
- Un misuratore sulla linea non distingue le zone: il numero di zone accese indica solo il livello complessivo.
- Le brevi pause a fuoco basso non chiudono la cottura: dopo 3 minuti a zero compare "Finito!".

## Fonts

The card works fully offline: it makes no request to Google Fonts or any other server.
The Orbitron, Rajdhani and Righteous fonts (latin subset) are embedded in `induction-card.js`. They are licensed under the SIL Open Font License 1.1, see [OFL.txt](OFL.txt).

## License

MIT for the code ([LICENSE](LICENSE)), SIL Open Font License 1.1 for the fonts ([OFL.txt](OFL.txt)).
