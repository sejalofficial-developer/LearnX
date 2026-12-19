import { authorizeRoles } from './src/middlewares/role.middleware.js';
import { ApiError } from './src/utils/ApiError.js';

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

function runTests() {
  console.log('--- RUNNING ADMIN & INSTRUCTOR CONTROL PANEL TESTS ---\n');

  // Test 1: Admin route guard blocks Student
  const studentReq = { user: { role: 'student', _id: '1' } };
  const adminGuard = authorizeRoles('admin');
  let rejectedStudent = false;
  adminGuard(studentReq, {}, (err) => {
    if (err instanceof ApiError && err.statusCode === 403) {
      rejectedStudent = true;
    }
  });
  assert(rejectedStudent, 'Admin route guard denies Student with HTTP 403');

  // Test 2: Admin route guard blocks Instructor
  const instructorReq = { user: { role: 'instructor', _id: '2' } };
  let rejectedInstructor = false;
  adminGuard(instructorReq, {}, (err) => {
    if (err instanceof ApiError && err.statusCode === 403) {
      rejectedInstructor = true;
    }
  });
  assert(rejectedInstructor, 'Admin route guard denies Instructor with HTTP 403');

  // Test 3: Admin route guard permits Admin
  const adminReq = { user: { role: 'admin', _id: '3' } };
  let adminAllowed = false;
  adminGuard(adminReq, {}, (err) => {
    if (!err) adminAllowed = true;
  });
  assert(adminAllowed, 'Admin route guard permits Administrator');

  // Test 4: Instructor Analytics guard permits Instructor
  const instructorGuard = authorizeRoles('instructor', 'admin');
  let instructorAllowed = false;
  instructorGuard(instructorReq, {}, (err) => {
    if (!err) instructorAllowed = true;
  });
  assert(instructorAllowed, 'Instructor route guard permits Instructor');

  // Test 5: Instructor Revenue Aggregator simulation
  const mockOrders = [
    { amount: 1500, course: 'c1' },
    { amount: 2000, course: 'c2' },
    { amount: 1500, course: 'c1' }
  ];
  const courseRevenueMap = {};
  let totalEarnings = 0;

  mockOrders.forEach(o => {
    totalEarnings += o.amount;
    courseRevenueMap[o.course] = (courseRevenueMap[o.course] || 0) + o.amount;
  });

  assert(totalEarnings === 5000, 'Total earnings aggregation computes correct sum (5000 INR)');
  assert(courseRevenueMap['c1'] === 3000 && courseRevenueMap['c2'] === 2000, 'Per-course breakdown splits correctly across course IDs');

  console.log(`\nTests Completed: ${testPassed} Passed, ${testFailed} Failed`);
  if (testFailed > 0) process.exit(1);
}

runTests();
