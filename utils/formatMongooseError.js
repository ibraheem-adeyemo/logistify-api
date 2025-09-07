// utils/formatMongooseError.js
export const formatMongooseError = (error) => {
  if (!error.errors) return null;

  const formattedErrors = {};
  for (const key in error.errors) {
    if (error.errors[key].message) {
      formattedErrors[key] = error.errors[key].message;
    }
  }
  return formattedErrors;
};
