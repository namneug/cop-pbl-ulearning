/**
 * Assessment definitions for 3 assessment types.
 * These are used for seeding and rendering forms.
 */

export interface AssessmentItem {
  id: number;
  text: string;
  section: string;
}

export interface AssessmentDefinition {
  type: string;
  title: string;
  likertLabels: string[];
  sections: { name: string; itemCount: number }[];
  items: AssessmentItem[];
  allowedRoles: string[];
  requiresTarget: boolean;
}

export const assessmentDefinitions: AssessmentDefinition[] = [
  {
    type: "expert_model",
    title: "แบบประเมินความเหมาะสมของรูปแบบ",
    likertLabels: [
      "เหมาะสมน้อยที่สุด",
      "เหมาะสมน้อย",
      "เหมาะสมปานกลาง",
      "เหมาะสมมาก",
      "เหมาะสมมากที่สุด",
    ],
    sections: [
      { name: "หลักการและเหตุผล", itemCount: 3 },
      { name: "องค์ประกอบ", itemCount: 4 },
      { name: "กระบวนการ", itemCount: 3 },
      { name: "การวัดและประเมินผล", itemCount: 2 },
    ],
    items: [
      { id: 1, text: "หลักการและเหตุผลมีความสอดคล้องกับวัตถุประสงค์", section: "หลักการและเหตุผล" },
      { id: 2, text: "หลักการและทฤษฎีที่ใช้มีความเหมาะสม", section: "หลักการและเหตุผล" },
      { id: 3, text: "กรอบแนวคิดมีความชัดเจนและเป็นระบบ", section: "หลักการและเหตุผล" },
      { id: 4, text: "องค์ประกอบของชุมชนนักปฏิบัติ (CoP) มีความเหมาะสม", section: "องค์ประกอบ" },
      { id: 5, text: "องค์ประกอบของการเรียนรู้โดยใช้โครงการเป็นฐาน (PBL) มีความเหมาะสม", section: "องค์ประกอบ" },
      { id: 6, text: "องค์ประกอบของสภาพแวดล้อมการเรียนรู้แบบ u-Learning มีความเหมาะสม", section: "องค์ประกอบ" },
      { id: 7, text: "ความสัมพันธ์ระหว่างองค์ประกอบมีความเหมาะสม", section: "องค์ประกอบ" },
      { id: 8, text: "ขั้นตอนการเรียนรู้มีความเหมาะสมและเป็นลำดับ", section: "กระบวนการ" },
      { id: 9, text: "กิจกรรมการเรียนรู้สอดคล้องกับวัตถุประสงค์", section: "กระบวนการ" },
      { id: 10, text: "ระยะเวลาในการดำเนินกิจกรรมมีความเหมาะสม", section: "กระบวนการ" },
      { id: 11, text: "เครื่องมือวัดและประเมินผลมีความเหมาะสม", section: "การวัดและประเมินผล" },
      { id: 12, text: "เกณฑ์การประเมินมีความชัดเจนและเหมาะสม", section: "การวัดและประเมินผล" },
    ],
    allowedRoles: ["expert"],
    requiresTarget: false,
  },
  {
    type: "innovation_scoring",
    title: "แบบประเมินผลคะแนนนวัตกรรม",
    likertLabels: ["ปรับปรุง", "พอใช้", "ปานกลาง", "ดี", "ดีมาก"],
    sections: [{ name: "ผลคะแนนนวัตกรรม", itemCount: 8 }],
    items: [
      { id: 1, text: "ความคิดริเริ่มสร้างสรรค์ (Creativity & Originality)", section: "ผลคะแนนนวัตกรรม" },
      { id: 2, text: "ความเป็นไปได้ในการนำไปใช้จริง (Feasibility)", section: "ผลคะแนนนวัตกรรม" },
      { id: 3, text: "การออกแบบและพัฒนา (Design & Development)", section: "ผลคะแนนนวัตกรรม" },
      { id: 4, text: "คุณภาพของนวัตกรรม (Quality of Innovation)", section: "ผลคะแนนนวัตกรรม" },
      { id: 5, text: "การนำเสนอผลงาน (Presentation)", section: "ผลคะแนนนวัตกรรม" },
      { id: 6, text: "ความสามารถในการแก้ปัญหา (Problem-Solving Ability)", section: "ผลคะแนนนวัตกรรม" },
      { id: 7, text: "การทำงานเป็นทีม (Teamwork)", section: "ผลคะแนนนวัตกรรม" },
      { id: 8, text: "การใช้เทคโนโลยีในการพัฒนา (Technology Utilization)", section: "ผลคะแนนนวัตกรรม" },
    ],
    allowedRoles: ["instructor", "expert"],
    requiresTarget: true,
  },
  {
    type: "student_opinion",
    title: "แบบประเมินความคิดเห็นต่อรูปแบบ",
    likertLabels: [
      "เห็นด้วยน้อยที่สุด",
      "เห็นด้วยน้อย",
      "เห็นด้วยปานกลาง",
      "เห็นด้วยมาก",
      "เห็นด้วยมากที่สุด",
    ],
    sections: [
      { name: "เนื้อหาและกิจกรรม", itemCount: 4 },
      { name: "ชุมชนนักปฏิบัติ", itemCount: 3 },
      { name: "การเรียนรู้โดยใช้โครงการเป็นฐาน", itemCount: 3 },
      { name: "สภาพแวดล้อมเทคโนโลยี", itemCount: 3 },
      { name: "ความพึงพอใจโดยรวม", itemCount: 2 },
    ],
    items: [
      { id: 1, text: "เนื้อหาและกิจกรรมมีความเหมาะสมกับการพัฒนาความสามารถด้านนวัตกรรม", section: "เนื้อหาและกิจกรรม" },
      { id: 2, text: "ลำดับขั้นตอนของกิจกรรมเป็นระบบและเข้าใจง่าย", section: "เนื้อหาและกิจกรรม" },
      { id: 3, text: "กิจกรรมส่งเสริมการเรียนรู้ด้วยตนเอง", section: "เนื้อหาและกิจกรรม" },
      { id: 4, text: "ระยะเวลาในการทำกิจกรรมมีความเหมาะสม", section: "เนื้อหาและกิจกรรม" },
      { id: 5, text: "การแลกเปลี่ยนเรียนรู้ข้ามมหาวิทยาลัยเป็นประโยชน์", section: "ชุมชนนักปฏิบัติ" },
      { id: 6, text: "ชุมชนนักปฏิบัติช่วยให้เกิดการแบ่งปันความรู้และประสบการณ์", section: "ชุมชนนักปฏิบัติ" },
      { id: 7, text: "การมีส่วนร่วมในชุมชนช่วยพัฒนาทักษะการสื่อสารและการทำงานร่วมกัน", section: "ชุมชนนักปฏิบัติ" },
      { id: 8, text: "การเรียนรู้ผ่านโครงการช่วยพัฒนาทักษะการคิดเชิงนวัตกรรม", section: "การเรียนรู้โดยใช้โครงการเป็นฐาน" },
      { id: 9, text: "กระบวนการทำโครงการช่วยให้เข้าใจขั้นตอนการพัฒนานวัตกรรม", section: "การเรียนรู้โดยใช้โครงการเป็นฐาน" },
      { id: 10, text: "การทำงานเป็นทีมในโครงการช่วยพัฒนาทักษะการทำงานร่วมกัน", section: "การเรียนรู้โดยใช้โครงการเป็นฐาน" },
      { id: 11, text: "แพลตฟอร์มใช้งานง่ายและสะดวก", section: "สภาพแวดล้อมเทคโนโลยี" },
      { id: 12, text: "สามารถเข้าถึงได้ทุกที่ทุกเวลาผ่านอุปกรณ์ต่างๆ", section: "สภาพแวดล้อมเทคโนโลยี" },
      { id: 13, text: "เครื่องมือในระบบช่วยอำนวยความสะดวกในการเรียนรู้", section: "สภาพแวดล้อมเทคโนโลยี" },
      { id: 14, text: "มีความพึงพอใจต่อรูปแบบการเรียนรู้โดยรวม", section: "ความพึงพอใจโดยรวม" },
      { id: 15, text: "ต้องการให้มีการนำรูปแบบนี้ไปใช้ในรายวิชาอื่นๆ", section: "ความพึงพอใจโดยรวม" },
    ],
    allowedRoles: ["student"],
    requiresTarget: false,
  },
];

export function getDefinitionByType(type: string): AssessmentDefinition | undefined {
  return assessmentDefinitions.find((d) => d.type === type);
}
