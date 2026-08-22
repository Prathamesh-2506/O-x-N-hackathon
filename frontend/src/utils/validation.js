const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[0-9\s-]{7,15}$/;

export function validateEmail(email) {
  if (!email || email.trim() === '') {
    return { valid: false, message: 'Email address is required.' };
  }
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }
  return { valid: true, message: '' };
}

export function validatePassword(password) {
  if (!password) {
    return { valid: false, message: 'Password is required.' };
  }
  if (password.length < 8) {
    return { valid: false, message: 'Password must contain at least 8 characters.' };
  }
  const hasNumber = /\d/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  if (!hasNumber || !hasUpper) {
    return { valid: false, message: 'Password must contain at least one uppercase letter and one number.' };
  }
  return { valid: true, message: '' };
}

export function validatePhone(phone) {
  if (phone && !phoneRegex.test(phone)) {
    return { valid: false, message: 'Please enter a valid phone number.' };
  }
  return { valid: true, message: '' };
}

export function validateRequired(value, fieldName) {
  if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) {
    return { valid: false, message: `${fieldName} is required.` };
  }
  return { valid: true, message: '' };
}

export function validateLeaveDates(startDate, endDate) {
  if (!startDate) {
    return { valid: false, message: 'Start date is required.' };
  }
  if (!endDate) {
    return { valid: false, message: 'End date is required.' };
  }
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (end < start) {
    return { valid: false, message: 'End date cannot be before start date.' };
  }
  
  return { valid: true, message: '' };
}

export function validateSalaryFields(basicSalary, allowances, deductions) {
  const basic = parseFloat(basicSalary);
  if (isNaN(basic) || basic < 0) {
    return { valid: false, message: 'Basic salary must be a positive number.' };
  }
  if (allowances !== undefined && allowances !== '') {
    const allow = parseFloat(allowances);
    if (isNaN(allow) || allow < 0) {
      return { valid: false, message: 'Allowances must be a positive number.' };
    }
  }
  if (deductions !== undefined && deductions !== '') {
    const ded = parseFloat(deductions);
    if (isNaN(ded) || ded < 0) {
      return { valid: false, message: 'Deductions must be a positive number.' };
    }
  }
  return { valid: true, message: '' };
}
