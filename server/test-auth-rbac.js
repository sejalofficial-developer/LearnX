import jwt from 'jsonwebtoken';
import { generateTokens } from './src/utils/token.utils.js';
import { authorizeRoles } from './src/middlewares/role.middleware.js';
import { ApiError } from './src/utils/ApiError.js';
import { ApiResponse } from './src/utils/ApiResponse.js';

process.env.JWT_ACCESS_SECRET = 'test_access_secret_1234567890';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_1234567890';

let testPassed = 0;
let testFailed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`PASS: ${testName}`);
    testPassed++;
  } else {
    console.error(`FAIL: ${testName}`);
    testFailed++;
  }
}

async function runTests() {
  console.log('--- RUNNING AUTH & RBAC VALIDATION TESTS ---\n');

  // Test 1: Token Generation
  const dummyUser = {
    _id: '65f123456789012345678901',
    role: 'instructor',
    email: 'instructor@learnx.com'
  };

  const { accessToken, refreshToken } = generateTokens(dummyUser);
  assert(Boolean(accessToken && refreshToken), 'generateTokens generates both access and refresh tokens');

  // Test 2: Token Decoding & Payload
  const decodedAccess = jwt.verify(accessToken, process.env.JWT_ACCESS_SECRET);
  assert(decodedAccess.id === dummyUser._id, 'Decoded access token contains correct user ID');
  assert(decodedAccess.role === 'instructor', 'Decoded access token contains correct role');

  const decodedRefresh = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  assert(decodedRefresh.id === dummyUser._id, 'Decoded refresh token contains correct user ID');

  // Test 3: Token Expiry / Bad Secret handling
  let tokenRejected = false;
  try {
    jwt.verify(accessToken, 'wrong_secret');
  } catch (err) {
    tokenRejected = true;
  }
  assert(tokenRejected, 'Token verification rejects tokens signed with mismatching secret');

  // Test 4: Role-Based Access Control (RBAC) - Permitted Role
  const mockReqInstructor = { user: { role: 'instructor' } };
  const mockRes = {};
  let nextCalledWith = null;
  const nextCallback = (arg) => { nextCalledWith = arg; };

  const instructorGuard = authorizeRoles('instructor', 'admin');
  instructorGuard(mockReqInstructor, mockRes, nextCallback);
  assert(nextCalledWith === undefined, 'authorizeRoles allows authorized role (instructor)');

  // Test 5: Role-Based Access Control (RBAC) - Forbidden Role
  const mockReqStudent = { user: { role: 'student' } };
  nextCalledWith = null;
  instructorGuard(mockReqStudent, mockRes, nextCallback);
  assert(nextCalledWith instanceof ApiError && nextCalledWith.statusCode === 403, 'authorizeRoles denies unauthorized role (student) with HTTP 403');

  // Test 6: Admin Protection
  const adminGuard = authorizeRoles('admin');
  nextCalledWith = null;
  adminGuard(mockReqInstructor, mockRes, nextCallback);
  assert(nextCalledWith instanceof ApiError && nextCalledWith.statusCode === 403, 'authorizeRoles denies instructor from accessing admin-only endpoint');

  // Test 7: ApiResponse Envelope
  const resObj = new ApiResponse(200, { key: 'value' }, 'All good');
  assert(resObj.statusCode === 200 && resObj.success === true && resObj.data.key === 'value', 'ApiResponse structure formatted correctly');

  console.log(`\nTests Completed: ${testPassed} Passed, ${testFailed} Failed`);
  if (testFailed > 0) process.exit(1);
}

runTests();
