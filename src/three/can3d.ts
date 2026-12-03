import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { paintLabel, THEMES, type ThemeName } from './label'

/*
 * A soda can modelled from scratch: a lathed aluminium shell (domed foot,
 * straight wall, tapered neck, rolled rim, recessed lid), a printed label
 * sleeve, a pull tab and a rivet. Units: radius 0.5, height ~1.95.
 */

const R = 0.5
const LABEL_BOTTOM = 0.2
const LABEL_TOP = 1.62
const LABEL_H = LABEL_TOP - LABEL_BOTTOM

const PROFILE: [number, number][] = [
  [0, 0.06],
  [0.28, 0.05],
  [0.34, 0.01],
  [0.38, 0],
  [0.42, 0.02],
  [0.46, 0.07],
  [0.49, 0.13],
  [R, 0.19],
  [R, 1.63],
  [0.497, 1.67],
  [0.478, 1.73],
  [0.448, 1.8],
  [0.418, 1.86],
  [0.404, 1.895],
  [0.408, 1.91],
  [0.414, 1.927],
  [0.41, 1.942],
  [0.396, 1.946],
  [0.385, 1.934],
  [0.381, 1.905],
  [0, 1.905],
]

