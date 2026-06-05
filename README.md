# Unit Spawn

A simple client-side utility mod for Mindustry that allows spawning units at a selected location through an in-game UI.

## Features

- Spawn any available unit type.
- Select the number of units to spawn.
- Configure spawn position randomness.
- Choose the team for spawned units.
- Pick a spawn location directly from the map.
- Supports both singleplayer and multiplayer environments.

## Usage

1. Open the Unit Spawn button from the HUD.
2. Select a unit type.
3. Choose the amount to spawn.
4. Adjust the randomness radius if desired.
5. Click Set Position and select a location on the map.
6. Choose a team if needed.
7. Press Spawn.

## Multiplayer

In singleplayer, units are spawned directly.

When connected to a server, the mod generates equivalent JavaScript and sends it through "/js" commands. This only works on servers where JavaScript execution is available and where you have sufficient permissions.

Some servers may disable or restrict this functionality.

## Installation

### From GitHub

1. Download the latest release or clone this repository.
2. Place the mod folder inside your Mindustry "mods" directory.
3. Launch Mindustry and enable the mod.

### Mods Directory

#### Windows

```
%AppData%\Mindustry\mods
```

#### Linux

```
~/.local/share/Mindustry/mods
```

#### Android

```
Android/data/io.anuke.mindustry/files/mods
```

## Disclaimer

This mod is intended for sandbox gameplay, testing, map creation, and experimentation.

Always respect server rules when using it in multiplayer.

## Acknowledgement

Credits for deltanedas for making Unit Factory.
