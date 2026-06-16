// migrate-i18n.js
// Migration script to convert existing string fields in Course and Lesson documents
// to a localized structure { vi: <Vietnamese>, en: <English> }.
// This script assumes that current data is in Vietnamese. It copies the existing
// value into both language variants as a placeholder. After migration, you can
// manually edit the English fields via the admin UI.

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');

// Import models (fallback for default export)
const CourseModel = require('../src/models/course.models/course.model.ts').default || require('../src/models/course.models/course.model.ts');
const LessonModel = require('../src/models/course.models/lesson.model.ts').default || require('../src/models/course.models/lesson.model.ts');

const MONGO_URL = process.env.MONGO_URL;

// Helper to wrap string fields
function wrapLocalized(doc, fields) {
  const update = {};
  fields.forEach((field) => {
    if (typeof doc[field] === 'string') {
      // Preserve current value as Vietnamese; duplicate for English placeholder
      update[field] = { vi: doc[field], en: doc[field] };
    }
  });
  return update;
}

async function migrateCourses() {
  const courses = await CourseModel.find({});
  for (const course of courses) {
    const localized = wrapLocalized(course, [
      'title',
      'shortDescription',
      'description',
      'instructor.name', // nested object handling below
    ]);
    // Handle nested instructor name separately
    if (course.instructor && typeof course.instructor.name === 'string') {
      localized['instructor.name'] = { vi: course.instructor.name, en: course.instructor.name };
    }
    if (Object.keys(localized).length > 0) {
      await CourseModel.updateOne({ _id: course._id }, { $set: localized });
      console.log(`✔️ Updated Course ${course._id}`);
    }
  }
}

async function migrateLessons() {
  const lessons = await LessonModel.find({});
  for (const lesson of lessons) {
    const localized = wrapLocalized(lesson, ['title', 'description']);
    if (Object.keys(localized).length > 0) {
      await LessonModel.updateOne({ _id: lesson._id }, { $set: localized });
      console.log(`✔️ Updated Lesson ${lesson._id}`);
    }
  }
}

async function run() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 10000, family: 4 });
    console.log('✅ Connected');
    await migrateCourses();
    await migrateLessons();
    console.log('🚀 Migration completed');
  } catch (err) {
    console.error('❌ Migration error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

run();
