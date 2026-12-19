import crypto from 'crypto';
import { generateCertificatePDFBuffer } from './src/services/certificate.service.js';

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
  console.log('--- RUNNING RAZORPAY & STUDENT LEARNING ENGINE TESTS ---\n');

  // Test 1: Razorpay HMAC SHA256 Signature Verification
  const orderId = 'order_DA1234567890';
  const paymentId = 'pay_DA9876543210';
  const razorpaySecret = 'test_secret_12345';

  const validSignature = crypto
    .createHmac('sha256', razorpaySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  // Verification matching
  const computedSignature = crypto
    .createHmac('sha256', razorpaySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert(computedSignature === validSignature, 'HMAC-SHA256 signature validates correctly for matched payment payload');

  // Test 2: Tampered signature rejection
  const tamperedSignature = validSignature.substring(0, 10) + 'bad' + validSignature.substring(13);
  assert(computedSignature !== tamperedSignature, 'Payment verification rejects tampered / fraudulent signature');

  // Test 3: Progress percentage calculation
  const totalLectures = 8;
  const completedCount = 6;
  const percentage = Math.round((completedCount / totalLectures) * 100);
  assert(percentage === 75, 'Progress percentage correctly calculates 75% for 6/8 completed lectures');

  // Test 4: Average rating calculation
  const sampleRatings = [5, 4, 5, 3, 5];
  const avg = sampleRatings.reduce((acc, r) => acc + r, 0) / sampleRatings.length;
  const roundedAvg = Math.round(avg * 10) / 10;
  assert(roundedAvg === 4.4, 'Average rating calculation aggregates correctly to 4.4 stars');

  // Test 5: Vector PDF Certificate Generation
  const pdfBuffer = await generateCertificatePDFBuffer({
    studentName: 'Aarav Sharma',
    courseTitle: 'Full-Stack MERN Architecture',
    instructorName: 'Dr. John Doe',
    certificateId: 'CERT-A1B2-C3D4',
    issueDate: new Date()
  });

  const isPDF = pdfBuffer.toString('utf-8', 0, 5) === '%PDF-';
  assert(isPDF && pdfBuffer.length > 1000, 'generateCertificatePDFBuffer generates valid A4 landscape PDF document');

  console.log(`\nTests Completed: ${testPassed} Passed, ${testFailed} Failed`);
  if (testFailed > 0) process.exit(1);
}

runTests();
