const test = require('node:test');
const assert = require('node:assert/strict');
const {
  signAccessToken,
  verifyAccessToken,
  signFileDownloadToken,
  verifyFileDownloadToken,
} = require('../src/utils/tokens');

test('JWT access token signs and verifies payload', () => {
  const token = signAccessToken({ _id: '507f1f77bcf86cd799439011', role: 'customer', email: 'a@b.com' });
  const decoded = verifyAccessToken(token);
  assert.equal(decoded.sub, '507f1f77bcf86cd799439011');
  assert.equal(decoded.role, 'customer');
});

test('Signed file download token validates authentic signature and rejects tampering', () => {
  const { exp, sig } = signFileDownloadToken('doc123', 'user456', 120);
  assert.equal(verifyFileDownloadToken('doc123', 'user456', exp, sig), true);
  assert.equal(verifyFileDownloadToken('doc999', 'user456', exp, sig), false);
  assert.equal(verifyFileDownloadToken('doc123', 'user456', exp - 1000, sig), false);
});
