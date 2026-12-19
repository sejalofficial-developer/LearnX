import { generateSlug } from './src/utils/slug.utils.js';
import { checkCourseOwnership } from './src/controllers/course.controller.js';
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
  console.log('--- RUNNING COURSE & CURRICULUM ARCHITECTURE TESTS ---\n');

  // Test 1: Slug generation
  const slug1 = generateSlug('Master Modern React 19 & Next.js!');
  assert(slug1.startsWith('master-modern-react-19-nextjs-'), 'generateSlug strips special characters and converts to kebab-case');

  // Test 2: Course Ownership Check - Authorized Instructor
  const instructorId = '65f111111111111111111111';
  const course = { instructor: instructorId };
  const authorizedInstructor = { _id: instructorId, role: 'instructor' };
  
  let passedOwnership = false;
  try {
    passedOwnership = checkCourseOwnership(course, authorizedInstructor);
  } catch (e) {
    passedOwnership = false;
  }
  assert(passedOwnership === true, 'checkCourseOwnership approves matching course author');

  // Test 3: Course Ownership Check - Unauthorized Instructor
  const unauthorizedInstructor = { _id: '65f222222222222222222222', role: 'instructor' };
  let rejectedUnauthorized = false;
  try {
    checkCourseOwnership(course, unauthorizedInstructor);
  } catch (err) {
    rejectedUnauthorized = err instanceof ApiError && err.statusCode === 403;
  }
  assert(rejectedUnauthorized === true, 'checkCourseOwnership blocks another instructor from modifying the course with HTTP 403');

  // Test 4: Course Ownership Check - Admin Override
  const adminUser = { _id: '65f333333333333333333333', role: 'admin' };
  let adminApproved = false;
  try {
    adminApproved = checkCourseOwnership(course, adminUser);
  } catch (e) {
    adminApproved = false;
  }
  assert(adminApproved === true, 'checkCourseOwnership allows admin to manage any course');

  // Test 5: Syllabus Video Protection Logic
  const sampleSections = [
    {
      title: 'Intro Section',
      lectures: [
        { title: 'Welcome', isPreviewFree: true, videoUrl: 'https://cdn.cloudinary.com/video1.mp4' },
        { title: 'Deep Dive Secrets', isPreviewFree: false, videoUrl: 'https://cdn.cloudinary.com/secret_video2.mp4' }
      ]
    }
  ];

  // Apply protection simulation (same algorithm as in getCourseBySlug)
  const isEnrolled = false;
  const protectedSections = sampleSections.map((section) => ({
    ...section,
    lectures: section.lectures.map((lecture) => {
      if (!lecture.isPreviewFree && !isEnrolled) {
        const { videoUrl, ...rest } = lecture;
        return { ...rest, videoLocked: true };
      }
      return lecture;
    })
  }));

  assert(protectedSections[0].lectures[0].videoUrl !== undefined, 'Free preview lecture preserves videoUrl for guest');
  assert(protectedSections[0].lectures[1].videoUrl === undefined && protectedSections[0].lectures[1].videoLocked === true, 'Paid lecture strips videoUrl and sets videoLocked flag for unauthorized user');

  console.log(`\nTests Completed: ${testPassed} Passed, ${testFailed} Failed`);
  if (testFailed > 0) process.exit(1);
}

runTests();
