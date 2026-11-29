import { Course } from "@/types/course";

const CourseMeta = ({ course }: { course: Course }) => {
  const totalLessons = course?.total_lessons ?? 0;

  return (
    <div className="tw:flex tw:flex-wrap tw:items-center tw:gap-1 tw:text-sm tw:text-gray-600">
      <span>{totalLessons} Lessons</span>
    </div>
  );
};

export default CourseMeta;
