import crypto from 'crypto';
import razorpayInstance from '../config/razorpay.js';
import { Order } from '../models/order.model.js';
import { Course } from '../models/course.model.js';
import { User } from '../models/user.model.js';
import { Progress } from '../models/progress.model.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Initialize Razorpay Order
 * POST /api/v1/orders/create
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { courseId } = req.body;

  if (!courseId) {
    throw new ApiError(400, 'Course ID is required');
  }

  const course = await Course.findById(courseId);
  if (!course || course.status !== 'published') {
    throw new ApiError(404, 'Course not found or is currently not available for purchase');
  }

  // Check if student is already enrolled
  const isAlreadyEnrolled = req.user.enrolledCourses?.some(
    (cId) => cId.toString() === courseId.toString()
  );
  if (isAlreadyEnrolled) {
    throw new ApiError(400, 'You are already enrolled in this course');
  }

  // Calculate final price (respecting discount price if set)
  const payableAmount =
    course.discountedPrice !== undefined && course.discountedPrice !== null
      ? course.discountedPrice
      : course.price;

  const receiptNumber = `rcpt_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;

  // Handle Free Course instant enrollment
  if (payableAmount === 0) {
    const freeOrder = await Order.create({
      user: req.user._id,
      course: courseId,
      amount: 0,
      currency: 'INR',
      razorpayOrderId: `free_${Date.now()}`,
      status: 'paid',
      receiptNumber
    });

    // Enroll user
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { enrolledCourses: courseId }
    });

    // Increment enrolled students
    await Course.findByIdAndUpdate(courseId, {
      $inc: { enrolledStudentsCount: 1 }
    });

    // Initialize progress record
    await Progress.findOneAndUpdate(
      { userId: req.user._id, courseId },
      { $setOnInsert: { userId: req.user._id, courseId, completedLectures: [], progressPercentage: 0 } },
      { upsert: true }
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        { isFree: true, order: freeOrder },
        'Successfully enrolled in free course'
      )
    );
  }

  // Create Razorpay Order (amount in paise: 1 INR = 100 paise)
  const razorpayOptions = {
    amount: Math.round(payableAmount * 100),
    currency: 'INR',
    receipt: receiptNumber
  };

  const razorpayOrder = await razorpayInstance.orders.create(razorpayOptions);

  // Store order in database with status 'created'
  const newOrder = await Order.create({
    user: req.user._id,
    course: courseId,
    amount: payableAmount,
    currency: 'INR',
    razorpayOrderId: razorpayOrder.id,
    status: 'created',
    receiptNumber
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        orderId: razorpayOrder.id,
        amount: payableAmount,
        amountInPaise: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        course: {
          id: course._id,
          title: course.title,
          thumbnail: course.thumbnail?.url
        }
      },
      'Razorpay order created successfully'
    )
  );
});

/**
 * Verify Razorpay payment signature & complete enrollment
 * POST /api/v1/orders/verify
 */
export const verifyPayment = asyncHandler(async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    courseId
  } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !courseId) {
    throw new ApiError(400, 'Missing payment verification details');
  }

  // Cryptographic HMAC-SHA256 signature verification
  const secret = process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder';
  const generatedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const isSignatureValid = generatedSignature === razorpay_signature;

  const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
  if (!order) {
    throw new ApiError(404, 'Associated order record not found');
  }

  if (!isSignatureValid) {
    order.status = 'failed';
    await order.save();
    throw new ApiError(400, 'Payment verification failed: Invalid cryptographic signature');
  }

  // Update order status
  order.status = 'paid';
  order.razorpayPaymentId = razorpay_payment_id;
  order.razorpaySignature = razorpay_signature;
  await order.save();

  // Enroll student
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { enrolledCourses: courseId }
  });

  // Increment course student count
  await Course.findByIdAndUpdate(courseId, {
    $inc: { enrolledStudentsCount: 1 }
  });

  // Initialize or ensure Progress record
  await Progress.findOneAndUpdate(
    { userId: req.user._id, courseId },
    {
      $setOnInsert: {
        userId: req.user._id,
        courseId,
        completedLectures: [],
        progressPercentage: 0
      }
    },
    { upsert: true }
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        orderId: order.razorpayOrderId,
        paymentId: order.razorpayPaymentId,
        enrolled: true
      },
      'Payment verified successfully. Enrolled in course!'
    )
  );
});

/**
 * Get current user's order history
 * GET /api/v1/orders/my-orders
 */
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('course', 'title slug thumbnail price')
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, orders, 'Order history retrieved successfully'));
});
