const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const createToken = require('../utils/token');

function authResponse(user) {
  return {
    token: createToken(user.id),
    user: { id: user.id, name: user.name, email: user.email }
  };
}

async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email, and password are required');
  }
  const user = await User.create({ name, email, password });
  res.status(201).json(authResponse(user));
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.passwordMatches(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  res.json(authResponse(user));
}

async function me(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, me };
