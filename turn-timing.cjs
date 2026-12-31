'use strict';

// A practical subset of the DashScope server VAD range for speaking drills.
const TURN_SILENCE_MIN_MS = 500;
const TURN_SILENCE_MAX_MS = 3000;
const TURN_SILENCE_STEP_MS = 100;
const TURN_SILENCE_DEFAULT_MS = 1300;

function isTurnSilenceMs(value) {
  return Number.isInteger(value) && value >= TURN_SILENCE_MIN_MS &&
    value <= TURN_SILENCE_MAX_MS && (value - TURN_SILENCE_MIN_MS) % TURN_SILENCE_STEP_MS === 0;
}

module.exports = { TURN_SILENCE_MIN_MS, TURN_SILENCE_MAX_MS, TURN_SILENCE_STEP_MS, TURN_SILENCE_DEFAULT_MS, isTurnSilenceMs };
