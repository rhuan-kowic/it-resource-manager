export const isValidString = (value, numberOfCharacters = 3) => {
  if(typeof value !== "string" || value.trim().length < numberOfCharacters) {
    return false;
  }
  return true;
}
export const isValidCEP = (value) => {
  return /^(\d{5})-?\d{3}$/.test(value)
}
