import mongoose from 'mongoose';
import { User } from '../models/user.model.js';
import { Course } from '../models/course.model.js';
import { Section } from '../models/section.model.js';
import { Lecture } from '../models/lecture.model.js';
import { Order } from '../models/order.model.js';
import { Progress } from '../models/progress.model.js';
import { generateSlug } from '../utils/slug.utils.js';

let mongodInstance = null;

export const autoSeedData = async () => {
  try {
    // 1. Admin
    let admin = await User.findOne({ email: 'admin@learnx.com' });
    if (!admin) {
      admin = await User.create({
        name: 'System Administrator',
        email: 'admin@learnx.com',
        password: 'Password@123',
        role: 'admin',
        status: 'active'
      });
    }

    // 2. Instructor
    let instructor = await User.findOne({ email: 'instructor@learnx.com' });
    if (!instructor) {
      instructor = await User.create({
        name: 'Dr. John Doe',
        email: 'instructor@learnx.com',
        password: 'Password@123',
        role: 'instructor',
        status: 'active',
        bio: 'Senior Software Architect with 15+ years of experience leading engineering teams.'
      });
    }

    // 3. Student
    let student = await User.findOne({ email: 'student@learnx.com' });
    if (!student) {
      student = await User.create({
        name: 'Alex Johnson',
        email: 'student@learnx.com',
        password: 'Password@123',
        role: 'student',
        status: 'active'
      });
    }

    // Multi-Course Seed Array with Video and Audio Tracks
    const coursesData = [
      {
        title: 'Production Full-Stack MERN Architecture',
        subtitle: 'Build scalable enterprise systems with MongoDB, Express, React, and Node.js',
        description: 'A complete end-to-end masterclass on architecting, testing, and deploying enterprise applications using the MERN stack.',
        category: 'Web Development',
        level: 'Advanced',
        language: 'English',
        price: 999,
        discountedPrice: 499,
        thumbnail: {
          url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
          publicId: 'sample_thumb_1'
        },
        sectionTitle: 'Module 1: Foundations & Microservice Setup',
        lectures: [
          {
            title: '1.1 System Architecture Overview',
            videoUrl: 'https://www.youtube-nocookie.com/embed/7CqJlxBYj-M',
            audioUrl: '/audios/mern-audio.mp3',
            videoPublicId: 'sample_video_1',
            duration: 2400,
            isPreviewFree: true,
            order: 1
          },
          {
            title: '1.2 High-Throughput Database Indexing',
            videoUrl: 'https://www.youtube-nocookie.com/embed/Oe421EPjeBE',
            audioUrl: '/audios/mern-audio.mp3',
            videoPublicId: 'sample_video_2',
            duration: 3600,
            isPreviewFree: false,
            order: 2
          }
        ]
      },
      {
        title: 'Complete Python & AI / Machine Learning Bootcamp',
        subtitle: 'Master Python 3, Deep Learning, PyTorch, and Large Language Models from scratch',
        description: 'Learn industry-grade Python programming, Data Science with Pandas/NumPy, Computer Vision, and Building Real-World Generative AI Applications with LangChain and HuggingFace.',
        category: 'Data Science & AI',
        level: 'Beginner',
        language: 'English',
        price: 1299,
        discountedPrice: 599,
        thumbnail: {
          url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800',
          publicId: 'sample_thumb_python'
        },
        sectionTitle: 'Module 1: Python Core & Neural Network Foundations',
        lectures: [
          {
            title: '1.1 Python Setup & AI Pipelines Overview',
            videoUrl: 'https://www.youtube-nocookie.com/embed/rfscVS0vtbw',
            audioUrl: '/audios/python-audio.mp3',
            videoPublicId: 'python_vid_1',
            duration: 2700,
            isPreviewFree: true,
            order: 1
          },
          {
            title: '1.2 Training Your First Neural Network with PyTorch',
            videoUrl: 'https://www.youtube-nocookie.com/embed/i_LwzRVP7bg',
            audioUrl: '/audios/python-audio.mp3',
            videoPublicId: 'python_vid_2',
            duration: 3600,
            isPreviewFree: false,
            order: 2
          }
        ]
      },
      {
        title: 'Mastering Modern UI/UX Design & Figma to Code',
        subtitle: 'Design intuitive interfaces, design systems, and transform Figma into React components',
        description: 'Master wireframing, high-fidelity UI design, user research, typography, color theory, and responsive component libraries in Figma with handoff to React Tailwind code.',
        category: 'Design & UI/UX',
        level: 'Intermediate',
        language: 'English',
        price: 899,
        discountedPrice: 399,
        thumbnail: {
          url: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800',
          publicId: 'sample_thumb_uiux'
        },
        sectionTitle: 'Module 1: Figma Design Systems & Prototyping',
        lectures: [
          {
            title: '1.1 Design Principles & Visual Hierarchy',
            videoUrl: 'https://www.youtube-nocookie.com/embed/c9Wg6Cb_YlU',
            audioUrl: '/audios/uiux-audio.mp3',
            videoPublicId: 'uiux_vid_1',
            duration: 2100,
            isPreviewFree: true,
            order: 1
          },
          {
            title: '1.2 Translating Figma Tokens to Tailwind CSS',
            videoUrl: 'https://www.youtube-nocookie.com/embed/jwCmIBJ8Jtc',
            audioUrl: '/audios/uiux-audio.mp3',
            videoPublicId: 'uiux_vid_2',
            duration: 3300,
            isPreviewFree: false,
            order: 2
          }
        ]
      },
      {
        title: 'Cloud DevOps, Docker & Kubernetes Masterclass',
        subtitle: 'From zero to production CI/CD pipelines, container orchestration, and AWS deployment',
        description: 'Master Linux shell scripting, Docker containerization, Kubernetes clusters, Helm charts, GitHub Actions CI/CD workflows, and production monitoring with Prometheus & Grafana.',
        category: 'Cloud & DevOps',
        level: 'Advanced',
        language: 'English',
        price: 1499,
        discountedPrice: 699,
        thumbnail: {
          url: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800',
          publicId: 'sample_thumb_devops'
        },
        sectionTitle: 'Module 1: Container Orchestration & Microservices',
        lectures: [
          {
            title: '1.1 Docker Containers & Cloud Infrastructure',
            videoUrl: 'https://www.youtube-nocookie.com/embed/fqMOX6JJhGo',
            audioUrl: '/audios/devops-audio.mp3',
            videoPublicId: 'devops_vid_1',
            duration: 3000,
            isPreviewFree: true,
            order: 1
          },
          {
            title: '1.2 Kubernetes Pods, Services & Ingress Deployment',
            videoUrl: 'https://www.youtube-nocookie.com/embed/X48VuDVv0do',
            audioUrl: '/audios/devops-audio.mp3',
            videoPublicId: 'devops_vid_2',
            duration: 3600,
            isPreviewFree: false,
            order: 2
          }
        ]
      }
    ];

    for (const cData of coursesData) {
      let course = await Course.findOne({ title: cData.title });
      let createdLectures = [];

      if (!course) {
        course = await Course.create({
          title: cData.title,
          slug: generateSlug(cData.title),
          subtitle: cData.subtitle,
          description: cData.description,
          instructor: instructor._id,
          category: cData.category,
          level: cData.level,
          language: cData.language,
          price: cData.price,
          discountedPrice: cData.discountedPrice,
          thumbnail: cData.thumbnail,
          status: 'published',
          isApproved: true,
          enrolledStudentsCount: 1,
          averageRating: 4.8,
          totalRatings: 18,
          totalDuration: cData.lectures.reduce((acc, l) => acc + l.duration, 0)
        });

        const section = await Section.create({
          title: cData.sectionTitle,
          courseId: course._id,
          order: 1,
          lectures: []
        });

        for (const lData of cData.lectures) {
          const lec = await Lecture.create({
            title: lData.title,
            sectionId: section._id,
            courseId: course._id,
            videoUrl: lData.videoUrl,
            audioUrl: lData.audioUrl,
            videoPublicId: lData.videoPublicId,
            duration: lData.duration,
            isPreviewFree: lData.isPreviewFree,
            order: lData.order
          });
          section.lectures.push(lec._id);
          createdLectures.push(lec);
        }
        await section.save();

        course.sections.push(section._id);
        await course.save();
      } else {
        createdLectures = await Lecture.find({ courseId: course._id }).sort({ order: 1 });
        for (let i = 0; i < createdLectures.length; i++) {
          const lData = cData.lectures[i];
          if (lData) {
            createdLectures[i].videoUrl = lData.videoUrl;
            createdLectures[i].audioUrl = lData.audioUrl;
            await createdLectures[i].save();
          }
        }
      }

      // Auto-enroll demo student in all courses
      if (!student.enrolledCourses.some((cId) => cId.toString() === course._id.toString())) {
        student.enrolledCourses.push(course._id);
        await student.save();
      }

      // Ensure verified Order Receipt exists for demo student
      const existingOrder = await Order.findOne({ user: student._id, course: course._id });
      if (!existingOrder) {
        await Order.create({
          user: student._id,
          course: course._id,
          amount: cData.discountedPrice || cData.price,
          currency: 'INR',
          razorpayOrderId: `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          razorpayPaymentId: `pay_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          razorpaySignature: 'sig_seed_verified_demo',
          status: 'paid',
          receiptNumber: `rcpt_${Date.now()}_${Math.floor(Math.random() * 1000)}`
        });
      }

      // Ensure Progress with 100% completion so Certificate is immediately unlocked
      let existingProgress = await Progress.findOne({ userId: student._id, courseId: course._id });
      if (!existingProgress) {
        await Progress.create({
          userId: student._id,
          courseId: course._id,
          completedLectures: createdLectures.map((l) => ({
            lectureId: l._id,
            completedAt: new Date()
          })),
          progressPercentage: 100,
          isCompleted: true,
          certificateUrl: `/api/v1/progress/${course._id}/certificate/download`,
          certificateIssuedAt: new Date()
        });
      }
    }

    console.log('[Database] Auto-seeding complete! Ready accounts: student@learnx.com, instructor@learnx.com, admin@learnx.com (Password: Password@123)');
  } catch (err) {
    console.error('[Database Auto-Seed Error]:', err.message);
  }
};

const connectDB = async () => {
  const configuredURI = process.env.MONGO_URI;
  const isDefaultLocal =
    !configuredURI ||
    configuredURI.includes('127.0.0.1:27017') ||
    configuredURI.includes('localhost:27017');

  let connected = false;

  // 1. If an explicit cloud MongoDB URI is configured, try it first
  if (configuredURI && !isDefaultLocal) {
    try {
      console.log(`[Database] Attempting connection to configured MongoDB URI...`);
      const conn = await mongoose.connect(configuredURI, { serverSelectionTimeoutMS: 5000 });
      console.log(`[Database] MongoDB Connected to host: ${conn.connection.host}`);
      connected = true;
    } catch (err) {
      console.warn(`[Database Warning] Could not connect to configured MONGO_URI: ${err.message}`);
    }
  }

  // 2. If default local URI, check if local mongod is active
  if (!connected && isDefaultLocal && configuredURI) {
    try {
      console.log(`[Database] Checking for local MongoDB service...`);
      const conn = await mongoose.connect(configuredURI, { serverSelectionTimeoutMS: 2000 });
      console.log(`[Database] Local MongoDB Connected to host: ${conn.connection.host}`);
      connected = true;
    } catch (err) {
      console.log(`[Database] No local MongoDB daemon on 27017. Falling back to embedded MongoMemoryServer...`);
    }
  }

  // 3. Fallback: Automatically start embedded MongoMemoryServer
  if (!connected) {
    try {
      console.log(`[Database] Starting Embedded MongoMemoryServer...`);
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongodInstance = await MongoMemoryServer.create({
        instance: { dbName: 'lms_db' }
      });
      const memoryUri = mongodInstance.getUri();
      console.log(`[Database] Embedded MongoMemoryServer active at ${memoryUri}`);

      const conn = await mongoose.connect(memoryUri);
      console.log(`[Database] Successfully connected to Embedded MongoDB (${conn.connection.host})!`);
      connected = true;
    } catch (memErr) {
      console.error(`[Database Error] Embedded MongoMemoryServer failed: ${memErr.message}`);
    }
  }

  if (connected) {
    await autoSeedData();
  }
};

// Cleanup on shutdown
process.on('SIGTERM', async () => {
  if (mongodInstance) await mongodInstance.stop();
});

process.on('SIGINT', async () => {
  if (mongodInstance) await mongodInstance.stop();
});

export default connectDB;
