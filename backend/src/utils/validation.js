const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[0-9\s-]{7,15}$/;

function validateEmail(email) {
  if (!email) {
    return { valid: false, message: 'Email address is required.' };
  }
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

function validatePassword(password) {
  if (!password) {
    return { valid: false, message: 'Password is required.' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Password must contain at least 8 characters.' };
  }
  // Check for number and uppercase letter to ensure some basic strength
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  if (!hasNumber || !hasUpper) {
    return { valid: false, message: 'Password must contain at least one uppercase letter and one number.' };
  }
  return { valid: true };
}

function validatePhone(phone) {
  if (phone && !phoneRegex.test(phone)) {
    return { valid: false, message: 'Please enter a valid phone number.' };
  }
  return { valid: true };
}

function validateRegisterInput({ employeeCode, firstName, lastName, email, password, confirmPassword }) {
  const errors = {};

  if (!employeeCode || employeeCode.trim() === '') {
    errors.employeeCode = 'Employee code is required.';
  } else if (!/^EMP-[0-9]+$/.test(employeeCode)) {
    errors.employeeCode = 'Employee code must be in the format EMP-XXX (e.g. EMP-003).';
  }

  if (!firstName || firstName.trim() === '') {
    errors.firstName = 'First name is required.';
  }

  if (!lastName || lastName.trim() === '') {
    errors.lastName = 'Last name is required.';
  }

  const emailVal = validateEmail(email);
  if (!emailVal.valid) {
    errors.email = emailVal.message;
  }

  const passVal = validatePassword(password);
  if (!passVal.valid) {
    errors.password = passVal.message;
  }

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

function validateLoginInput({ email, password }) {
  const errors = {};

  const emailVal = validateEmail(email);
  if (!emailVal.valid) {
    errors.email = emailVal.message;
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  validateRegisterInput,
  validateLoginInput
};
