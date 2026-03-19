import { prisma } from "@/lib/prisma";

interface CreateNotificationParams {
  userId: string;
  title: string;
  message: string;
  type: string;
  link?: string;
}

export async function createNotification({
  userId,
  title,
  message,
  type,
  link,
}: CreateNotificationParams) {
  return prisma.notification.create({
    data: { userId, title, message, type, link },
  });
}

export async function notifyPostComment(
  postAuthorId: string,
  commenterName: string,
  postTitle: string,
  postId: string
) {
  return createNotification({
    userId: postAuthorId,
    title: "มีคนตอบกระทู้ของคุณ",
    message: `${commenterName} แสดงความคิดเห็นใน "${postTitle}"`,
    type: "comment",
    link: `/community/forum/${postId}`,
  });
}

export async function notifyTaskAssigned(
  assigneeId: string,
  taskTitle: string,
  projectId: string
) {
  return createNotification({
    userId: assigneeId,
    title: "คุณได้รับมอบหมายงาน",
    message: `งาน "${taskTitle}" ถูก assign ให้คุณ`,
    type: "task",
    link: `/projects/${projectId}`,
  });
}

export async function notifyNewAssessment(
  userId: string,
  assessmentTitle: string
) {
  return createNotification({
    userId,
    title: "มีแบบประเมินใหม่",
    message: `แบบประเมิน "${assessmentTitle}" พร้อมให้กรอกแล้ว`,
    type: "assessment",
    link: "/assessments",
  });
}
