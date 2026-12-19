import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from './config/db.js';
import { User } from './models/user.model.js';
import { Course } from './models/course.model.js';
import { Section } from './models/section.model.js';
import { Lecture } from './models/lecture.model.js';
import { generateSlug } from './utils/slug.utils.js';

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB for seeding...');
    await connectDB();

    console.log('Clearing existing test data...');
    await User.deleteMany({});
    await Course.deleteMany({});
    await Section.deleteMany({});
    await Lecture.deleteMany({});

    console.log('Seeding demo users for 3 core roles...');

    // 1. Admin
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@learnx.com',
      password: 'Password@123',
      role: 'admin',
      status: 'active'
    });

    // 2. Instructor
    const instructor = await User.create({
      name: 'Dr. John Doe',
      email: 'instructor@learnx.com',
      password: 'Password@123',
      role: 'instructor',
      status: 'active',
      bio: 'Senior Software Architect with 15+ years of experience leading engineering teams.'
    });

    // 3. Student
    const student = await User.create({
      name: 'Alex Johnson',
      email: 'student@learnx.com',
      password: 'Password@123',
      role: 'student',
      status: 'active'
    });

    console.log('Seeding sample published courses with video & audio tracks...');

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
      const course = await Course.create({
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
      }
      await section.save();

      course.sections.push(section._id);
      await course.save();

      student.enrolledCourses.push(course._id);
    }
    await student.save();

    console.log('\n=========================================');
    console.log('🌱 DEMO DATABASE SEEDED SUCCESSFULLY!');
    console.log('=========================================');
    console.log('Demo Accounts Created:');
    console.log('  1. Admin:      admin@learnx.com      / Password@123');
    console.log('  2. Instructor: instructor@learnx.com / Password@123');
    console.log('  3. Student:    student@learnx.com    / Password@123');
    console.log('=========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
