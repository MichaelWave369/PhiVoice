// Explicitly saved vocabulary and display preferences only. No conversation data.
const PROFILE_KEY = 'phivoice.profile.v1';
const PROFILE_MAX_BYTES = 65536;
const PROFILE_MAX_PHRASES = 48;
const PROFILE_PHRASE_BYTES = 256;
function emptyProfile() {
  return {schema:1, phrases:[], display:{large:false, contrast:false}};
}
function validateProfile(value) {
  const exact = (obj, names) => obj !== null && typeof obj === 'object' &&
    !Array.isArray(obj) && Object.keys(obj).length === names.length &&
    names.every(n=>Object.prototype.hasOwnProperty.call(obj,n));
  const bytes = s => new TextEncoder().encode(s).length;
  const validPhrase = s => typeof s === 'string' && s.trim() === s && s.length > 0 &&
    !/[\u0000-\u001f\u007f]/u.test(s) && !/[\ud800-\udfff]/u.test(s) &&
    bytes(s) <= PROFILE_PHRASE_BYTES;
  if (!exact(value,['schema','phrases','display']) || value.schema !== 1 ||
      !Array.isArray(value.phrases) || value.phrases.length > PROFILE_MAX_PHRASES ||
      !value.phrases.every(validPhrase) || new Set(value.phrases).size !== value.phrases.length ||
      !exact(value.display,['large','contrast']) ||
      typeof value.display.large !== 'boolean' || typeof value.display.contrast !== 'boolean') {
    throw new Error('Invalid or unsupported profile. Nothing was changed.');
  }
  return {schema:1,phrases:[...value.phrases],display:{large:value.display.large,contrast:value.display.contrast}};
}
function parseProfile(text) {
  if(typeof text !== 'string' || text.length > PROFILE_MAX_BYTES ||
      new TextEncoder().encode(text).length > PROFILE_MAX_BYTES) throw new Error('Profile exceeds size limit.');
  return validateProfile(JSON.parse(text));
}
function encodeProfile(profile) {return JSON.stringify(validateProfile(profile),null,2);}
function createProfileStore(getStorage) {
  return {
    save(profile) {getStorage().setItem(PROFILE_KEY,encodeProfile(profile));},
    load() {const text=getStorage().getItem(PROFILE_KEY);return text===null?null:parseProfile(text);},
    remove() {getStorage().removeItem(PROFILE_KEY);}
  };
}
