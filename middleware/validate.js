// Validation helpers

const validateName = (name) => {
  if (!name || name.length < 20) {
    return "Name must be at least 20 characters";
  }
  if (name.length > 60) {
    return "Name must not exceed 60 characters";
  }
  return null;
};

const validateEmail = (email) => {
  if (!email) {
    return "Email is required";
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return "Please provide a valid email address";
  }
  return null;
};

const validatePassword = (password) => {
  if (!password) {
    return "Password is required";
  }
  if (password.length < 8 || password.length > 16) {
    return "Password must be between 8 and 16 characters";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter";
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return "Password must contain at least one special character";
  }
  return null;
};

const validateAddress = (address) => {
  if (address && address.length > 400) {
    return "Address must not exceed 400 characters";
  }
  return null;
};

exports.validateRegistration = (req, res, next) => {
  const { name, email, password, address } = req.body;
  const errors = [];

  const nameErr = validateName(name);
  if (nameErr) errors.push(nameErr);

  const emailErr = validateEmail(email);
  if (emailErr) errors.push(emailErr);

  const passErr = validatePassword(password);
  if (passErr) errors.push(passErr);

  const addrErr = validateAddress(address);
  if (addrErr) errors.push(addrErr);

  if (errors.length > 0) {
    return res.status(400).json({ message: errors.join(". ") });
  }
  next();
};

exports.validateUserCreation = (req, res, next) => {
  const { name, email, password, address } = req.body;
  const errors = [];

  const nameErr = validateName(name);
  if (nameErr) errors.push(nameErr);

  const emailErr = validateEmail(email);
  if (emailErr) errors.push(emailErr);

  const passErr = validatePassword(password);
  if (passErr) errors.push(passErr);

  const addrErr = validateAddress(address);
  if (addrErr) errors.push(addrErr);

  if (errors.length > 0) {
    return res.status(400).json({ message: errors.join(". ") });
  }
  next();
};

exports.validatePasswordChange = (req, res, next) => {
  const { newPassword } = req.body;
  const passErr = validatePassword(newPassword);
  if (passErr) {
    return res.status(400).json({ message: passErr });
  }
  next();
};

exports.validateStore = (req, res, next) => {
  const { name, email, address } = req.body;
  const errors = [];

  const nameErr = validateName(name);
  if (nameErr) errors.push(nameErr);

  const emailErr = validateEmail(email);
  if (emailErr) errors.push(emailErr);

  const addrErr = validateAddress(address);
  if (addrErr) errors.push(addrErr);

  if (errors.length > 0) {
    return res.status(400).json({ message: errors.join(". ") });
  }
  next();
};