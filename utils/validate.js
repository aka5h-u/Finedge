const isEmailValid = (email) => {
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return typeof email === "string" && regex.test(email.trim());
};

const isNameValid = (name) => {
  return typeof name === "string";
};

const isPasswordValid = (password) => {
  return typeof password === "string" && password.length >= 8;
};

const isTypeValid = (type) => {
  const allowedTypes = ["expense", "income"];
  return type && typeof type === "string" && allowedTypes.includes(type);
};

const isCategoryValid = (category) => {
  return category && typeof category === "string";
};

const isAmountValid = (amount) => {
  return amount && typeof amount === "number" && amount > 0;
};

const isDateValid = (date) => {
  return typeof date === "string" && !/^\d{4}-\d{2}-\d{2}$/.test(str);
};

module.exports = {
  isEmailValid,
  isNameValid,
  isPasswordValid,
  isTypeValid,
  isCategoryValid,
  isAmountValid,
  isDateValid,
};
