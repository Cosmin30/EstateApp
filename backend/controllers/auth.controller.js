import {
  getCurrentUser,
  loginUser,
  registerUser,
} from '../services/auth.service.js';
import {
  validateLoginInput,
  validateRegisterInput,
} from '../validators/auth.validators.js';

export async function register(req, res) {
  const input = validateRegisterInput(req.body);
  const result = await registerUser(input);

  res.status(201).json({
    success: true,
    data: result,
  });
}

export async function login(req, res) {
  const input = validateLoginInput(req.body);
  const result = await loginUser(input);

  res.json({
    success: true,
    data: result,
  });
}

export async function me(req, res) {
  const user = await getCurrentUser(req.auth.userId);

  res.json({
    success: true,
    data: { user },
  });
}
