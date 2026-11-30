'use strict';

const REGISTERED_PROFILE_IDS = Object.freeze([
  'mece',
  'minto-pyramid',
  'pyramid',
  'pws-bono',
  'pws-bono-validation',
  'pws-combining-tools',
  'pws-knowns-and-unknowns',
  'pws-knowns-unknowns',
  'pws-mece',
  'pws-mece-partition',
  'pws-pyramid-principle',
  'pws-systems',
  'pws-systems-map',
  'pws-value-proposition',
  'pws-value-proposition-build',
  'pws-value-proposition-screen',
]);

function isRegisteredProfile(profile) {
  return typeof profile === 'string' && REGISTERED_PROFILE_IDS.includes(profile.trim().toLowerCase());
}

module.exports = {
  REGISTERED_PROFILE_IDS: REGISTERED_PROFILE_IDS,
  isRegisteredProfile: isRegisteredProfile,
};
