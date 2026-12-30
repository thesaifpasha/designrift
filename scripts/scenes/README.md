# How the places of the games were made

The games run on the finished pictures in `components/graphics/scenes`. You only need these scripts to change a scene, such as the camera, the light or what stands in it.

Blender builds each place from code and renders it once for every group of lights, always in white. A second script packs the renders into gray AVIF files. In the browser, a shader multiplies each of them with a color of the theme.

## Tools

- [Blender](https://www.blender.org) 4.5 LTS, with Cycles and OptiX. The scripts expect an NVIDIA card.
- Python 3 with `numpy`, `Pillow` and `OpenEXR`.

## What the scenes need

These files are free, but too large for the repository. `THIRD_PARTY_NOTICES.md` has the credits.

| Put it in     | What                                                                                                                                                                                                                                                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fantasy`     | `mammoth-high.glb`: the file `woolly-mammoth-150k-4096-high.glb` from the [Smithsonian](https://3d.si.edu/object/3d/mammuthus-primigenius-blumbach:341c96cd-f967-4540-8ed1-d3fc56d31f12)                                                                                                                                           |
| `modern/nasa` | Space Exploration Vehicle, RASSOR, Apollo Lunar Module and Deep Space Network 34-meter from [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources), as `.glb`                                                                                                                                                              |
| `modern/tex`  | [Hangar Concrete Floor](https://polyhaven.com/a/hangar_concrete_floor), [Smooth Concrete Floor](https://polyhaven.com/a/smooth_concrete_floor), [Blue Metal Plate](https://polyhaven.com/a/blue_metal_plate) and [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) from Poly Haven, named like `blue_metal_plate_Rough.jpg` |
| `modern/tex`  | `earth.jpg`: [Blue Marble, July 2004](https://visibleearth.nasa.gov/images/73751/july-blue-marble-next-generation-w-topography-and-bathymetry) from NASA                                                                                                                                                                           |

## Steps

The first lines of each script say which arguments it takes.

1. **The pass:** `blender -b -P fantasy/build.py -- <folder> 1 <samples>`, then `python fantasy/plates.py <folder>`.
2. **The hangar:** `blender -b -P modern/hangar.py -- <samples> <scale> <name>`. With `HERO=cannon`, `stinger`, `warden` or `lancer` in the environment, it renders what moves in front of it, in the same light. `cannon_studio.py` does the parts of the loadout. `python modern/comp.py` shows a preview, and `python modern/export.py` writes the plates.

`plates.py` and `export.py` print how bright full white is in each plate. If that changes, update `render.ts` or `plates.ts` next to the pictures.
