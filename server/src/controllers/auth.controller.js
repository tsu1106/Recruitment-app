import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

export const register = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !['company', 'jobseeker'].includes(role)) {
    return res.status(400).json({ message: 'Missing or invalid fields' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  if (await User.findOne({ email })) {
    return res.status(409).json({ message: 'Email already in use' });
  }

  const user = await User.create({
    name, email, role,
    password: await bcrypt.hash(password, 10),
  });

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({ token: signToken(user), user: publicUser(user) });
};

export const me = (req, res) => res.json(publicUser(req.user));