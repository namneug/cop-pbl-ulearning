import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database with realistic data...");

  // ============ CLEANUP ============
  await prisma.notification.deleteMany();
  await prisma.assessmentResponse.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.innovationComment.deleteMany();
  await prisma.innovationVote.deleteMany();
  await prisma.innovation.deleteMany();
  await prisma.innovationProposal.deleteMany();
  await prisma.idea.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.postLike.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.communityMember.deleteMany();
  await prisma.community.deleteMany();
  await prisma.user.deleteMany();
  await prisma.university.deleteMany();
  console.log("Cleared existing data.");

  const hashedPassword = await bcrypt.hash("password123", 10);

  // ============ UNIVERSITIES ============
  // 6 student universities + 4 expert-affiliated universities
  const uniData = [
    { name: "มหาวิทยาลัยขอนแก่น", shortName: "KKU" },
    { name: "มหาวิทยาลัยนครพนม", shortName: "NPU" },
    { name: "มหาวิทยาลัยราชภัฏชัยภูมิ", shortName: "CPRU" },
    { name: "มหาวิทยาลัยราชภัฏมหาสารคาม", shortName: "RMU" },
    { name: "มหาวิทยาลัยราชภัฏกาฬสินธุ์", shortName: "KSU" },
    { name: "มหาวิทยาลัยราชภัฏสกลนคร", shortName: "SNRU" },
    { name: "จุฬาลงกรณ์มหาวิทยาลัย", shortName: "CU" },
    { name: "มหาวิทยาลัยเกษตรศาสตร์", shortName: "KU" },
    { name: "มหาวิทยาลัยเทคโนโลยีพระจอมเกล้าธนบุรี", shortName: "KMUTT" },
    { name: "มหาวิทยาลัยศิลปากร", shortName: "SU" },
  ];
  const universities = await Promise.all(
    uniData.map((u) => prisma.university.create({ data: u }))
  );
  console.log(`Created ${universities.length} universities.`);

  // ============ STUDENTS (30) ============
  const studentInfo = [
    // KKU (index 0-4)
    { name: "ธนพล จันทร์สว่าง", email: "thanapol.c@kkumail.com", sid: "67101001", uniIdx: 0 },
    { name: "ปวีณา ศรีสุข", email: "paweena.s@kkumail.com", sid: "67101002", uniIdx: 0 },
    { name: "กิตติศักดิ์ มงคลชัย", email: "kittisak.m@kkumail.com", sid: "67101003", uniIdx: 0 },
    { name: "อรุณี แสงทอง", email: "arunee.s@kkumail.com", sid: "67101004", uniIdx: 0 },
    { name: "ภูมิพัฒน์ วงศ์ประเสริฐ", email: "pumipat.w@kkumail.com", sid: "67101005", uniIdx: 0 },
    // NPU (index 5-9)
    { name: "สุพิชญา ริมโขง", email: "supichaya.r@npu.ac.th", sid: "67102001", uniIdx: 1 },
    { name: "วรากร ดาวเรือง", email: "warakorn.d@npu.ac.th", sid: "67102002", uniIdx: 1 },
    { name: "พิมพ์ชนก ท่าอุเทน", email: "pimchanok.t@npu.ac.th", sid: "67102003", uniIdx: 1 },
    { name: "อนุชา นาคพนม", email: "anucha.n@npu.ac.th", sid: "67102004", uniIdx: 1 },
    { name: "กัลยาณี เมืองศรี", email: "kanlayanee.m@npu.ac.th", sid: "67102005", uniIdx: 1 },
    // CPRU (index 10-14)
    { name: "พีรพัฒน์ ภูทอง", email: "peerapat.p@cpru.ac.th", sid: "67103001", uniIdx: 2 },
    { name: "ณัฐธิดา ชาติชัยภูมิ", email: "nattida.c@cpru.ac.th", sid: "67103002", uniIdx: 2 },
    { name: "ศุภกร ป่าดงดิบ", email: "supakorn.p@cpru.ac.th", sid: "67103003", uniIdx: 2 },
    { name: "รัตนาภรณ์ ทุ่งกว้าง", email: "rattanaporn.t@cpru.ac.th", sid: "67103004", uniIdx: 2 },
    { name: "จิรายุ ภูเขียว", email: "jirayu.p@cpru.ac.th", sid: "67103005", uniIdx: 2 },
    // RMU (index 15-19)
    { name: "ขวัญจิรา สารคามเมือง", email: "khwanjira.s@rmu.ac.th", sid: "67104001", uniIdx: 3 },
    { name: "ณัฐวุฒิ บ้านหนองแวง", email: "nattawut.b@rmu.ac.th", sid: "67104002", uniIdx: 3 },
    { name: "ปาริชาต ทุ่งกุลา", email: "parichat.t@rmu.ac.th", sid: "67104003", uniIdx: 3 },
    { name: "ธีรภัทร กันทรวิชัย", email: "teeraphat.k@rmu.ac.th", sid: "67104004", uniIdx: 3 },
    { name: "จุฬาลักษณ์ แก่นนคร", email: "julalak.k@rmu.ac.th", sid: "67104005", uniIdx: 3 },
    // KSU (index 20-24)
    { name: "วิทวัส แดนสามสิบ", email: "wittawat.d@ksu.ac.th", sid: "67105001", uniIdx: 4 },
    { name: "นภัสสร ลำปาว", email: "napassorn.l@ksu.ac.th", sid: "67105002", uniIdx: 4 },
    { name: "อภิสิทธิ์ สหัสขันธ์", email: "apisit.s@ksu.ac.th", sid: "67105003", uniIdx: 4 },
    { name: "พรนภา ยางตลาด", email: "pornnapa.y@ksu.ac.th", sid: "67105004", uniIdx: 4 },
    { name: "เกียรติศักดิ์ ท่าคันโท", email: "kiattisak.t@ksu.ac.th", sid: "67105005", uniIdx: 4 },
    // SNRU (index 25-29)
    { name: "ชลธิชา หนองหาร", email: "chonticha.n@snru.ac.th", sid: "67106001", uniIdx: 5 },
    { name: "ปฏิพัทธ์ สว่างแดนดิน", email: "patipat.s@snru.ac.th", sid: "67106002", uniIdx: 5 },
    { name: "วรรณิศา พังโคน", email: "wannisa.p@snru.ac.th", sid: "67106003", uniIdx: 5 },
    { name: "อัครพล อากาศอำนวย", email: "akkhaphon.a@snru.ac.th", sid: "67106004", uniIdx: 5 },
    { name: "ภัทรวดี วานรนิวาส", email: "pattarawadee.w@snru.ac.th", sid: "67106005", uniIdx: 5 },
  ];

  const allStudents = await Promise.all(
    studentInfo.map((s) =>
      prisma.user.create({
        data: {
          studentId: s.sid,
          name: s.name,
          email: s.email,
          password: hashedPassword,
          role: "student",
          universityId: universities[s.uniIdx].id,
        },
      })
    )
  );
  console.log(`Created ${allStudents.length} students.`);

  // ============ INSTRUCTOR ============
  const instructor = await prisma.user.create({
    data: {
      studentId: "T001",
      name: "อาจารย์ปิยะนันท์ ปลื้มโชค",
      email: "namneung@snru.ac.th",
      password: hashedPassword,
      role: "instructor",
      universityId: universities[5].id, // SNRU
    },
  });
  console.log("Created instructor.");

  // ============ EXPERTS (5) ============
  const expertInfo = [
    { name: "ผู้เชี่ยวชาญคนที่ 1 (E001)", email: "expert1@kku.ac.th", sid: "EXP001", uniIdx: 0 },
    { name: "ผู้เชี่ยวชาญคนที่ 2 (E002)", email: "expert2@chula.ac.th", sid: "EXP002", uniIdx: 6 },
    { name: "ผู้เชี่ยวชาญคนที่ 3 (E003)", email: "expert3@ku.ac.th", sid: "EXP003", uniIdx: 7 },
    { name: "ผู้เชี่ยวชาญคนที่ 4 (E004)", email: "expert4@kmutt.ac.th", sid: "EXP004", uniIdx: 8 },
    { name: "ผู้เชี่ยวชาญคนที่ 5 (E005)", email: "expert5@su.ac.th", sid: "EXP005", uniIdx: 9 },
  ];
  const experts = await Promise.all(
    expertInfo.map((e) =>
      prisma.user.create({
        data: {
          studentId: e.sid,
          name: e.name,
          email: e.email,
          password: hashedPassword,
          role: "expert",
          universityId: universities[e.uniIdx].id,
        },
      })
    )
  );
  console.log(`Created ${experts.length} experts.`);

  // ============ ADMIN ============
  const admin = await prisma.user.create({
    data: {
      studentId: "ADMIN001",
      name: "แอดมิน ระบบ",
      email: "admin@cop-pbl.ac.th",
      password: hashedPassword,
      role: "admin",
      universityId: universities[5].id,
    },
  });
  console.log("Created admin.");

  const allUsers = [...allStudents, instructor, ...experts, admin];

  // ============ COMMUNITY ============
  const community = await prisma.community.create({
    data: {
      name: "CoP นวัตกรรมการศึกษา 6 สถาบัน",
      description: "ชุมชนหลักสำหรับนักศึกษาทั้ง 30 คน จาก 6 มหาวิทยาลัย แลกเปลี่ยนเรียนรู้ข้ามมหาวิทยาลัย พัฒนาความสามารถด้านนวัตกรรมร่วมกัน",
    },
  });
  await prisma.communityMember.createMany({
    data: allUsers.map((u) => ({
      userId: u.id,
      communityId: community.id,
      role: u.role === "admin" ? "admin" : "member",
    })),
  });
  console.log(`Created community with ${allUsers.length} members.`);

  // ============ FORUM POSTS (15) ============
  const postsData = [
    {
      title: "แนะนำตัว: สวัสดีจาก KKU ครับ!",
      content: "สวัสดีครับทุกคน! ผมธนพลจากมหาวิทยาลัยขอนแก่น สาขาเทคโนโลยีการศึกษาครับ ตอนนี้สนใจเรื่อง Gamification กับ Scenario-Based Learning ยินดีที่ได้ร่วมเรียนรู้กับเพื่อนๆ ทุกมหาวิทยาลัยครับ หวังว่าเราจะได้แลกเปลี่ยนความรู้และประสบการณ์ที่ดีร่วมกัน",
      authorId: allStudents[0].id, category: "general", likes: 18,
      createdAt: new Date("2026-01-06"),
    },
    {
      title: "ไอเดียนวัตกรรมที่อยากทำ - มาแชร์กัน",
      content: "มาแชร์ไอเดียนวัตกรรมกันครับ กลุ่มผมสนใจเรื่องระบบติวเตอร์อัจฉริยะ ที่จับคู่เพื่อนช่วยเพื่อนกับ AI Chatbot เพื่อนๆ มีไอเดียอะไรน่าสนใจบ้าง? อยากเห็นความหลากหลายของไอเดียจากทุกมหาวิทยาลัย มาระดมความคิดกันเถอะ!",
      authorId: allStudents[6].id, category: "discussion", likes: 31,
      createdAt: new Date("2026-01-08"),
    },
    {
      title: "ปัญหาการศึกษาที่เจอในชุมชน",
      content: "สวัสดีครับ ผมศุภกรจาก CPRU ครับ อยากชวนเพื่อนๆ มาพูดคุยเรื่องปัญหาการศึกษาที่พบเจอในชุมชนของแต่ละคน เช่น ปัญหาขยะในมหาวิทยาลัย ปัญหาการเข้าถึงเทคโนโลยี หรือปัญหาอื่นๆ ที่เราอาจนำมาพัฒนาเป็นนวัตกรรมได้",
      authorId: allStudents[12].id, category: "discussion", likes: 22,
      createdAt: new Date("2026-01-10"),
    },
    {
      title: "เทคนิคการระดมความคิดที่ได้ผล",
      content: "แชร์เทคนิค Brainstorming ที่กลุ่มเราใช้แล้วได้ผลดีค่ะ 1) ตั้งเวลา 15 นาที เขียนไอเดียบน Sticky Note 2) จัดกลุ่มไอเดียที่คล้ายกัน 3) โหวตเลือก 3 อันดับแรก 4) ต่อยอดไอเดียที่ได้รับเลือก วิธีนี้ช่วยให้ทุกคนมีส่วนร่วมค่ะ",
      authorId: allStudents[1].id, category: "knowledge", likes: 15,
      createdAt: new Date("2026-01-15"),
    },
    {
      title: "แชร์ประสบการณ์ PBL จาก SNRU",
      content: "สวัสดีค่ะ เป็นชลธิชาจาก SNRU ค่ะ อยากแชร์ประสบการณ์การเรียนรู้แบบ PBL ที่ได้ทำ พบว่าการเริ่มจากปัญหาจริงในชุมชนทำให้มีแรงจูงใจมาก และการทำงานข้ามมหาวิทยาลัยก็ได้มุมมองใหม่ๆ ที่ไม่เคยคิดมาก่อน",
      authorId: allStudents[25].id, category: "general", likes: 20,
      createdAt: new Date("2026-01-18"),
    },
    {
      title: "เครื่องมือออนไลน์ที่น่าสนใจสำหรับทำโปรเจกต์",
      content: "รวมเครื่องมือที่แนะนำสำหรับทำโปรเจกต์ครับ: 1) Figma - ออกแบบ UI/UX 2) GitHub - จัดการโค้ด 3) Notion - จัดการงาน 4) Google Meet - ประชุมออนไลน์ 5) Canva - ทำสไลด์นำเสนอ ใครมีเครื่องมืออื่นแนะนำเพิ่มได้ครับ",
      authorId: allStudents[16].id, category: "resource", likes: 27,
      createdAt: new Date("2026-01-22"),
    },
    {
      title: "ถาม-ตอบ: การเขียนข้อเสนอโครงการนวัตกรรม",
      content: "สำหรับนักศึกษาที่กำลังเขียนข้อเสนอโครงการนวัตกรรม แนะนำให้เริ่มจาก 1) ระบุปัญหาให้ชัดเจน 2) อธิบายแนวทางแก้ไข 3) กำหนดกลุ่มเป้าหมาย 4) วางแผนการดำเนินงาน 5) กำหนดผลลัพธ์ที่คาดหวัง หากมีข้อสงสัย สามารถถามได้ในกระทู้นี้เลยครับ",
      authorId: instructor.id, category: "question", likes: 28,
      createdAt: new Date("2026-01-25"),
    },
    {
      title: "กลุ่ม EduTech Creators: Update ความก้าวหน้า",
      content: "อัปเดตความก้าวหน้าของกลุ่ม EduTech Creators ครับ ตอนนี้เราออกแบบ UI ของ EduQuest เสร็จแล้ว กำลังพัฒนา Frontend ด้วย React Native อยู่ครับ ระบบ Gamification เริ่มทำงานได้แล้ว เพื่อนๆ กลุ่มอื่นเป็นยังไงบ้างครับ?",
      authorId: allStudents[0].id, category: "general", likes: 12,
      createdAt: new Date("2026-02-03"),
    },
    {
      title: "ปัญหาที่เจอในการพัฒนา App และวิธีแก้",
      content: "แชร์ปัญหาที่เจอในการพัฒนาแอปครับ 1) การเชื่อมต่อ API ไม่เสถียร - แก้โดยใช้ retry mechanism 2) UI ไม่ responsive - แก้โดยใช้ Flexbox 3) Performance ช้า - แก้โดยใช้ lazy loading ใครเจอปัญหาอื่นแชร์กันได้ครับ",
      authorId: allStudents[20].id, category: "knowledge", likes: 19,
      createdAt: new Date("2026-02-10"),
    },
    {
      title: "แชร์ตัวอย่างนวัตกรรมที่น่าสนใจจากต่างประเทศ",
      content: "แชร์ตัวอย่างนวัตกรรมการศึกษาจากต่างประเทศค่ะ เช่น Duolingo (สหรัฐฯ) ใช้ Gamification สอนภาษา, Khan Academy ใช้วิดีโอสอนฟรี, Coursera ใช้ MOOCs เราอาจนำแนวคิดเหล่านี้มาปรับใช้กับนวัตกรรมของเราได้ค่ะ",
      authorId: allStudents[11].id, category: "resource", likes: 16,
      createdAt: new Date("2026-02-15"),
    },
    {
      title: "เคล็ดลับ Design Thinking สำหรับมือใหม่",
      content: "สรุปเคล็ดลับ Design Thinking จากที่ได้เรียนรู้ค่ะ: 1) Empathize - ทำความเข้าใจผู้ใช้จริงๆ 2) Define - กำหนดปัญหาให้ชัด 3) Ideate - คิดไอเดียให้เยอะ 4) Prototype - สร้างต้นแบบเร็วๆ 5) Test - ทดสอบกับผู้ใช้จริง อย่ากลัวที่จะล้มเหลวค่ะ!",
      authorId: allStudents[27].id, category: "knowledge", likes: 14,
      createdAt: new Date("2026-02-20"),
    },
    {
      title: "กลุ่ม Smart Learning Squad: ผลงานต้นแบบพร้อมแล้ว!",
      content: "ขอแจ้งข่าวดีครับ! กลุ่ม Smart Learning Squad พัฒนา PeerTutor AI เสร็จแล้ว ระบบจับคู่ผู้เรียนกับเพื่อนติวเตอร์ทำงานได้ดี และ AI Chatbot ตอบคำถามเบื้องต้นได้แม่นยำ ขอบคุณทุกคนในทีมที่ทุ่มเทครับ!",
      authorId: allStudents[6].id, category: "announcement", likes: 25,
      createdAt: new Date("2026-03-08"),
    },
    {
      title: "Reflection: สิ่งที่ได้เรียนรู้จาก CoP",
      content: "อยากแชร์สิ่งที่ได้เรียนรู้จากการเข้าร่วม CoP ค่ะ สิ่งที่ประทับใจที่สุดคือการได้แลกเปลี่ยนกับเพื่อนจากมหาวิทยาลัยอื่น ทำให้เห็นมุมมองที่หลากหลาย ได้เรียนรู้วิธีคิดใหม่ๆ และที่สำคัญคือได้เพื่อนใหม่ที่มีความสนใจคล้ายกันค่ะ",
      authorId: allStudents[23].id, category: "general", likes: 21,
      createdAt: new Date("2026-03-15"),
    },
    {
      title: "เตรียมนำเสนอผลงาน: ขอคำแนะนำ",
      content: "กำลังเตรียมนำเสนอผลงานนวัตกรรมค่ะ อยากขอคำแนะนำจากเพื่อนๆ และอาจารย์ค่ะ ควรเน้นอะไรในการนำเสนอ? ใช้เวลาเท่าไหร่? ควรมี Demo หรือเปล่า? ขอบคุณล่วงหน้าค่ะ",
      authorId: allStudents[13].id, category: "question", likes: 17,
      createdAt: new Date("2026-03-20"),
    },
    {
      title: "สรุปบทเรียน: ประสบการณ์ข้ามมหาวิทยาลัยที่ดีที่สุด",
      content: "ในฐานะอาจารย์ผู้ดูแล ขอสรุปบทเรียนจากกิจกรรม CoP-PBL ครั้งนี้ครับ ประทับใจมากที่นักศึกษาจาก 6 มหาวิทยาลัยสามารถทำงานร่วมกันได้อย่างดีเยี่ยม นวัตกรรมทั้ง 5 โครงการมีคุณภาพสูง สะท้อนถึงศักยภาพของนักศึกษาไทยในการสร้างสรรค์นวัตกรรม ขอแสดงความยินดีกับทุกคนครับ!",
      authorId: instructor.id, category: "announcement", likes: 30,
      createdAt: new Date("2026-03-28"),
    },
  ];

  const posts: { id: string }[] = [];
  for (const p of postsData) {
    const post = await prisma.post.create({
      data: {
        title: p.title,
        content: p.content,
        authorId: p.authorId,
        communityId: community.id,
        category: p.category,
        likes: p.likes,
        createdAt: p.createdAt,
      },
    });
    posts.push(post);
  }
  console.log(`Created ${posts.length} posts.`);

  // ============ COMMENTS (~45) ============
  const commentsData = [
    // F001 (post 0)
    { postId: 0, authorId: allStudents[6].id, content: "สวัสดีครับพี่ธนพล! ผมวรากรจาก NPU ยินดีที่ได้รู้จักครับ" },
    { postId: 0, authorId: allStudents[12].id, content: "สวัสดีครับ ผมศุภกรจาก CPRU ยินดีด้วยครับ!" },
    { postId: 0, authorId: allStudents[25].id, content: "สวัสดีค่ะ ชลธิชาจาก SNRU ค่ะ ยินดีที่ได้ร่วมเรียนรู้ค่ะ" },
    // F002 (post 1)
    { postId: 1, authorId: allStudents[0].id, content: "กลุ่มผมสนใจเรื่อง Gamification ครับ อยากทำแอปเกมจำลองสถานการณ์" },
    { postId: 1, authorId: allStudents[12].id, content: "กลุ่มผมจะทำเรื่อง Smart Campus ครับ เกี่ยวกับจัดการขยะอัจฉริยะ" },
    { postId: 1, authorId: allStudents[18].id, content: "กลุ่มเราอยากทำ AR เรียนรู้วัฒนธรรมท้องถิ่นครับ!" },
    { postId: 1, authorId: allStudents[24].id, content: "กลุ่มเราจะทำ FarmSmart ช่วยเกษตรกรอีสานครับ" },
    { postId: 1, authorId: instructor.id, content: "ไอเดียดีมากทุกกลุ่มเลยครับ ลองเขียนเป็น proposal มาครับ" },
    // F003 (post 2)
    { postId: 2, authorId: allStudents[3].id, content: "เห็นด้วยค่ะ ที่ KKU เจอปัญหาเรื่องนักศึกษาขาดแรงจูงใจเยอะเลย" },
    { postId: 2, authorId: allStudents[16].id, content: "ที่ RMU เจอปัญหาเรื่องการเข้าถึงสื่อการเรียนรู้ครับ" },
    { postId: 2, authorId: allStudents[20].id, content: "ที่ KSU เกษตรกรในชุมชนยังขาดการเข้าถึงเทคโนโลยีมากครับ" },
    // F004 (post 3)
    { postId: 3, authorId: allStudents[6].id, content: "เทคนิคดีมากครับ กลุ่มผมจะลองนำไปใช้" },
    { postId: 3, authorId: allStudents[11].id, content: "เพิ่มเติม: ลอง Mind Mapping ร่วมด้วยก็ช่วยได้ดีค่ะ" },
    // F005 (post 4)
    { postId: 4, authorId: allStudents[0].id, content: "เห็นด้วยครับ PBL ช่วยให้เรียนรู้จากปัญหาจริงได้ดีมาก" },
    { postId: 4, authorId: instructor.id, content: "ดีใจที่นักศึกษาได้เรียนรู้จากประสบการณ์จริงครับ" },
    // F006 (post 5)
    { postId: 5, authorId: allStudents[0].id, content: "ขอเพิ่ม Trello กับ Miro ด้วยครับ ใช้ดีมาก" },
    { postId: 5, authorId: allStudents[11].id, content: "แนะนำ Draw.io สำหรับทำ diagram ด้วยค่ะ ฟรีและใช้ง่าย" },
    { postId: 5, authorId: allStudents[27].id, content: "ขอบคุณมากค่ะ จดไว้หมดเลย!" },
    // F007 (post 6)
    { postId: 6, authorId: allStudents[0].id, content: "ขอบคุณอาจารย์ครับ ขอถามเรื่องการเขียนส่วน Expected Outcome ครับ" },
    { postId: 6, authorId: allStudents[13].id, content: "สงสัยเรื่อง timeline ค่ะ ควรวางแผนละเอียดแค่ไหน?" },
    { postId: 6, authorId: instructor.id, content: "Expected Outcome ให้ระบุผลลัพธ์ที่วัดได้ครับ ส่วน timeline ควรมี milestone หลักๆ" },
    { postId: 6, authorId: allStudents[6].id, content: "ขอบคุณอาจารย์ครับ ชัดเจนมาก!" },
    // F008 (post 7)
    { postId: 7, authorId: allStudents[5].id, content: "เยี่ยมมากครับพี่ธนพล! กลุ่มเราก็กำลัง sprint สุดท้าย" },
    { postId: 7, authorId: allStudents[10].id, content: "ขอดู demo ด้วยครับ น่าสนใจมาก!" },
    // F009 (post 8)
    { postId: 8, authorId: allStudents[6].id, content: "เจอปัญหาคล้ายกันครับ ขอบคุณวิธีแก้!" },
    { postId: 8, authorId: allStudents[14].id, content: "แนะนำเพิ่ม: ลองใช้ React Query จัดการ data fetching ครับ ช่วยได้เยอะ" },
    { postId: 8, authorId: allStudents[27].id, content: "Lazy loading ช่วยได้จริงค่ะ แอปเราเร็วขึ้นเห็นได้ชัด" },
    // F010 (post 9)
    { postId: 9, authorId: allStudents[0].id, content: "Duolingo เป็นแรงบันดาลใจให้ EduQuest ของกลุ่มเราเลยครับ!" },
    { postId: 9, authorId: allStudents[16].id, content: "น่าสนใจมากค่ะ ลองศึกษาเพิ่มเติมดี" },
    // F011 (post 10)
    { postId: 10, authorId: allStudents[1].id, content: "ขอบคุณค่ะ Design Thinking ช่วยได้เยอะจริงๆ" },
    { postId: 10, authorId: allStudents[18].id, content: "Prototype แบบ lo-fi ก็เพียงพอสำหรับ test รอบแรกครับ" },
    // F012 (post 11)
    { postId: 11, authorId: allStudents[0].id, content: "ยินดีด้วยครับ! กลุ่มเราก็ใกล้เสร็จแล้ว" },
    { postId: 11, authorId: allStudents[12].id, content: "เจ๋งมากครับ! อยากเห็น demo" },
    { postId: 11, authorId: instructor.id, content: "ยอดเยี่ยมครับ ทีม Smart Learning Squad ทำได้ดีมาก!" },
    { postId: 11, authorId: allStudents[25].id, content: "สุดยอดค่ะ! ขอชื่นชมทุกคนในทีม" },
    // F013 (post 12)
    { postId: 12, authorId: allStudents[0].id, content: "เห็นด้วยครับ การแลกเปลี่ยนข้ามมหาวิทยาลัยเป็นสิ่งที่ดีมาก" },
    { postId: 12, authorId: allStudents[27].id, content: "รู้สึกเหมือนกันค่ะ ได้เพื่อนใหม่และมุมมองใหม่" },
    // F014 (post 13)
    { postId: 13, authorId: instructor.id, content: "แนะนำ: เน้นปัญหาที่แก้ แสดง Demo สด และเตรียม Q&A ครับ ใช้เวลา 15-20 นาที" },
    { postId: 13, authorId: allStudents[6].id, content: "ลองเตรียม backup plan สำหรับ demo ด้วยนะครับ ป้องกันปัญหาเทคนิค" },
    { postId: 13, authorId: allStudents[11].id, content: "ขอแนะนำให้มีวิดีโอ demo สำรองด้วยค่ะ กันพลาด" },
    // F015 (post 14)
    { postId: 14, authorId: allStudents[0].id, content: "ขอบคุณอาจารย์ครับ ประสบการณ์ครั้งนี้มีค่ามากจริงๆ" },
    { postId: 14, authorId: allStudents[6].id, content: "ขอบคุณอาจารย์และเพื่อนๆ ทุกคนครับ!" },
    { postId: 14, authorId: allStudents[12].id, content: "ประทับใจมากครับ หวังว่าจะได้ร่วมกิจกรรมแบบนี้อีก" },
    { postId: 14, authorId: allStudents[25].id, content: "ขอบคุณทุกคนค่ะ เป็นประสบการณ์ที่ดีที่สุดในชีวิตมหาวิทยาลัย" },
    { postId: 14, authorId: experts[0].id, content: "ชื่นชมผลงานของนักศึกษาทุกคนครับ มีคุณภาพสูงมาก" },
  ];

  await prisma.comment.createMany({
    data: commentsData.map((c) => ({
      content: c.content,
      authorId: c.authorId,
      postId: posts[c.postId].id,
    })),
  });
  console.log(`Created ${commentsData.length} comments.`);

  // ============ PROJECTS (5, all completed) ============
  // Group member indices
  const groupMembers = [
    [0, 5, 10, 15, 20, 25],  // G001: EduTech Creators
    [1, 6, 11, 16, 21, 26],  // G002: Smart Learning Squad
    [2, 7, 12, 17, 22, 27],  // G003: Innovation Hunters
    [3, 8, 13, 18, 23, 28],  // G004: Digital Pioneers
    [4, 9, 14, 19, 24, 29],  // G005: Future Builders
  ];
  // Owner indices within groupMembers: 0, 6, 12, 18, 24
  const ownerIndices = [0, 6, 12, 18, 24];

  const projectsData = [
    {
      name: "EduQuest — แอปเกมจำลองสถานการณ์เพื่อการเรียนรู้",
      description: "แอปพลิเคชันเกมจำลองสถานการณ์ที่ใช้ Gamification และ Scenario-Based Learning ให้ผู้เรียนแก้โจทย์จำลองสถานการณ์จริง เพื่อแก้ปัญหานักศึกษามีแรงจูงใจในการเรียนรู้ต่ำ พัฒนาด้วย React Native, Firebase, Figma",
      ownerId: allStudents[ownerIndices[0]].id,
    },
    {
      name: "PeerTutor AI — ระบบติวเตอร์อัจฉริยะแบบเพื่อนช่วยเพื่อน",
      description: "ระบบจับคู่ผู้เรียนกับเพื่อนติวเตอร์พร้อม AI Chatbot ช่วยตอบคำถามเบื้องต้น แก้ปัญหานักศึกษาที่เรียนอ่อนไม่กล้าถามอาจารย์ พัฒนาด้วย Next.js, OpenAI API, Supabase",
      ownerId: allStudents[ownerIndices[1]].id,
    },
    {
      name: "GreenCampus — แพลตฟอร์มจัดการขยะอัจฉริยะในมหาวิทยาลัย",
      description: "IoT Sensor ตรวจระดับขยะ + แอปแจ้งเตือน + ระบบ Reward สำหรับการรีไซเคิล แก้ปัญหาขยะล้นในมหาวิทยาลัย พัฒนาด้วย Flutter, Node.js, Arduino IoT, MongoDB",
      ownerId: allStudents[ownerIndices[2]].id,
    },
    {
      name: "CultureLens AR — แอปเรียนรู้วัฒนธรรมท้องถิ่นอีสานด้วย AR",
      description: "ใช้ Augmented Reality สแกนสถานที่สำคัญ แสดงเรื่องราวประวัติศาสตร์และวัฒนธรรม 3 มิติ แก้ปัญหาเยาวชนขาดความสนใจในวัฒนธรรมท้องถิ่น พัฒนาด้วย Unity, ARCore/ARKit, Blender 3D, Firebase",
      ownerId: allStudents[ownerIndices[3]].id,
    },
    {
      name: "FarmSmart — ระบบให้คำปรึกษาการเกษตรอัจฉริยะสำหรับเกษตรกรอีสาน",
      description: "LINE Bot + AI วิเคราะห์สภาพดิน/อากาศ แนะนำการปลูกพืชที่เหมาะสม แก้ปัญหาเกษตรกรขาดการเข้าถึงข้อมูลที่ทันสมัย พัฒนาด้วย LINE Messaging API, Python, TensorFlow, OpenWeather API",
      ownerId: allStudents[ownerIndices[4]].id,
    },
  ];

  const projects = [];
  for (const pd of projectsData) {
    const project = await prisma.project.create({
      data: {
        name: pd.name,
        description: pd.description,
        status: "completed",
        progress: 100,
        ownerId: pd.ownerId,
        startDate: new Date("2026-01-06"),
        endDate: new Date("2026-03-26"),
      },
    });
    projects.push(project);
  }
  console.log(`Created ${projects.length} projects.`);

  // Project members
  const pmData: { userId: string; projectId: string; role: string }[] = [];
  for (let g = 0; g < 5; g++) {
    for (const mIdx of groupMembers[g]) {
      pmData.push({
        userId: allStudents[mIdx].id,
        projectId: projects[g].id,
        role: mIdx === ownerIndices[g] ? "owner" : "member",
      });
    }
  }
  await prisma.projectMember.createMany({ data: pmData });
  console.log(`Created ${pmData.length} project members.`);

  // Tasks (5 per project, all done)
  const taskTemplates = [
    ["ออกแบบ UI", "พัฒนา Frontend", "พัฒนา Backend", "ทดสอบระบบ", "นำเสนอผลงาน"],
    ["วิจัยตลาดและผู้ใช้", "ออกแบบ Wireframe", "พัฒนา Matching Algorithm", "พัฒนา AI Integration", "ทดสอบและปรับปรุง"],
    ["สำรวจปัญหาในพื้นที่", "ออกแบบระบบ IoT", "สร้าง IoT Prototype", "พัฒนาแอปพลิเคชัน", "ทดสอบในพื้นที่จริง"],
    ["รวบรวมข้อมูลวัฒนธรรม", "สร้างโมเดล 3D", "พัฒนาระบบ AR", "สร้างเนื้อหาและ Content", "ทดสอบกับกลุ่มตัวอย่าง"],
    ["สัมภาษณ์เกษตรกร", "สร้าง AI Model", "พัฒนา LINE Bot", "ทดสอบภาคสนาม", "ปรับปรุงและสรุปผล"],
  ];

  const allTasks: { title: string; status: string; priority: string; assigneeId: string; projectId: string; order: number }[] = [];
  for (let g = 0; g < 5; g++) {
    const members = groupMembers[g];
    for (let t = 0; t < 5; t++) {
      allTasks.push({
        title: taskTemplates[g][t],
        status: "done",
        priority: t < 2 ? "high" : "medium",
        assigneeId: allStudents[members[t]].id,
        projectId: projects[g].id,
        order: t + 1,
      });
    }
  }
  await prisma.task.createMany({ data: allTasks });
  console.log(`Created ${allTasks.length} tasks.`);

  // Milestones (3 per project, all completed)
  const milestoneTemplates = [
    ["ออกแบบ UI เสร็จสมบูรณ์", "พัฒนาระบบเสร็จสมบูรณ์", "นำเสนอผลงานและส่งมอบ"],
    ["วิจัยตลาดและ Wireframe เสร็จ", "ระบบ Matching + AI เสร็จ", "ทดสอบ + นำเสนอผลงาน"],
    ["สำรวจปัญหาและออกแบบ", "IoT Prototype เสร็จ", "ทดสอบ + นำเสนอผลงาน"],
    ["รวบรวมข้อมูล + โมเดล 3D", "AR App เสร็จสมบูรณ์", "ทดสอบ + นำเสนอผลงาน"],
    ["สัมภาษณ์ + วิเคราะห์ข้อมูล", "LINE Bot + AI เสร็จ", "ทดสอบภาคสนาม + นำเสนอ"],
  ];
  const milestoneDates = [
    new Date("2026-02-01"),
    new Date("2026-02-28"),
    new Date("2026-03-25"),
  ];

  const allMilestones: { title: string; dueDate: Date; completed: boolean; projectId: string }[] = [];
  for (let g = 0; g < 5; g++) {
    for (let m = 0; m < 3; m++) {
      allMilestones.push({
        title: milestoneTemplates[g][m],
        dueDate: milestoneDates[m],
        completed: true,
        projectId: projects[g].id,
      });
    }
  }
  await prisma.milestone.createMany({ data: allMilestones });
  console.log(`Created ${allMilestones.length} milestones.`);

  // Submissions (1 per project — final)
  const submissionData = [
    { title: "EduQuest — ส่งผลงานขั้นสุดท้าย", projectId: projects[0].id, submitterId: allStudents[0].id },
    { title: "PeerTutor AI — ส่งผลงานขั้นสุดท้าย", projectId: projects[1].id, submitterId: allStudents[6].id },
    { title: "GreenCampus — ส่งผลงานขั้นสุดท้าย", projectId: projects[2].id, submitterId: allStudents[12].id },
    { title: "CultureLens AR — ส่งผลงานขั้นสุดท้าย", projectId: projects[3].id, submitterId: allStudents[18].id },
    { title: "FarmSmart — ส่งผลงานขั้นสุดท้าย", projectId: projects[4].id, submitterId: allStudents[24].id },
  ];
  await prisma.submission.createMany({
    data: submissionData.map((s) => ({
      title: s.title,
      description: "ผลงานนวัตกรรมฉบับสมบูรณ์พร้อมเอกสารประกอบ",
      version: 1,
      projectId: s.projectId,
      submitterId: s.submitterId,
    })),
  });
  console.log("Created 5 submissions.");

  // ============ IDEAS (sticky notes) ============
  const ideasData = [
    { content: "ใช้ Gamification ทำให้การเรียนสนุกขึ้น", color: "yellow", category: "education", authorId: allStudents[0].id },
    { content: "AI Chatbot ช่วยตอบคำถามนักศึกษา 24 ชม.", color: "blue", category: "technology", authorId: allStudents[6].id },
    { content: "IoT ตรวจสอบระดับขยะอัตโนมัติ", color: "green", category: "environment", authorId: allStudents[12].id },
    { content: "AR แสดงข้อมูลวัฒนธรรมท้องถิ่น 3D", color: "purple", category: "culture", authorId: allStudents[18].id },
    { content: "LINE Bot ให้คำปรึกษาเกษตรกรอัจฉริยะ", color: "orange", category: "agriculture", authorId: allStudents[24].id },
    { content: "แพลตฟอร์มแลกเปลี่ยนความรู้ข้ามมหาวิทยาลัย", color: "yellow", category: "education", authorId: allStudents[1].id },
    { content: "ระบบ Peer Review สำหรับโครงงานนักศึกษา", color: "blue", category: "education", authorId: allStudents[11].id },
    { content: "แอปติดตามสุขภาพจิตนักศึกษา", color: "green", category: "health", authorId: allStudents[16].id },
    { content: "ระบบจัดการเวลาเรียนอัจฉริยะด้วย AI", color: "purple", category: "education", authorId: allStudents[20].id },
    { content: "แอปรวมแหล่งทุนวิจัยสำหรับนักศึกษา", color: "orange", category: "research", authorId: allStudents[27].id },
  ];
  await prisma.idea.createMany({ data: ideasData });
  console.log(`Created ${ideasData.length} ideas.`);

  // ============ INNOVATION PROPOSALS (5) ============
  const proposalData = [
    {
      title: "EduQuest — แอปเกมจำลองสถานการณ์เพื่อการเรียนรู้",
      problem: "นักศึกษามีแรงจูงใจในการเรียนรู้ต่ำ เนื่องจากเนื้อหาไม่น่าสนใจ",
      approach: "ใช้ Gamification + Scenario-Based Learning ให้ผู้เรียนแก้โจทย์จำลองสถานการณ์จริง",
      targetGroup: "นักศึกษาระดับอุดมศึกษา",
      expectedOutcome: "นักศึกษามีแรงจูงใจและผลการเรียนรู้ดีขึ้น",
      resources: "React Native, Firebase, Figma, ทีมพัฒนา 6 คน",
      timeline: "มกราคม - มีนาคม",
      status: "approved", projectId: projects[0].id, authorId: allStudents[0].id,
    },
    {
      title: "PeerTutor AI — ระบบติวเตอร์อัจฉริยะ",
      problem: "นักศึกษาที่เรียนอ่อนไม่กล้าถามอาจารย์ ต้องการระบบช่วยเหลือที่เข้าถึงง่าย",
      approach: "ระบบจับคู่ผู้เรียนกับเพื่อนติวเตอร์ + AI Chatbot ช่วยตอบคำถามเบื้องต้น",
      targetGroup: "นักศึกษาที่ต้องการติวเพิ่มเติม",
      expectedOutcome: "นักศึกษาเข้าถึงการช่วยเหลือได้ง่ายขึ้น ผลการเรียนดีขึ้น",
      resources: "Next.js, OpenAI API, Supabase, ทีมพัฒนา 6 คน",
      timeline: "มกราคม - มีนาคม",
      status: "approved", projectId: projects[1].id, authorId: allStudents[6].id,
    },
    {
      title: "GreenCampus — แพลตฟอร์มจัดการขยะอัจฉริยะ",
      problem: "ปัญหาขยะล้นในมหาวิทยาลัย ขาดระบบคัดแยกที่มีประสิทธิภาพ",
      approach: "IoT Sensor ตรวจระดับขยะ + แอปแจ้งเตือน + ระบบ Reward สำหรับการรีไซเคิล",
      targetGroup: "นักศึกษาและบุคลากรในมหาวิทยาลัย",
      expectedOutcome: "ลดปริมาณขยะ เพิ่มอัตราการรีไซเคิลในมหาวิทยาลัย",
      resources: "Flutter, Node.js, Arduino IoT, MongoDB, ทีมพัฒนา 6 คน",
      timeline: "มกราคม - มีนาคม",
      status: "approved", projectId: projects[2].id, authorId: allStudents[12].id,
    },
    {
      title: "CultureLens AR — แอปเรียนรู้วัฒนธรรมท้องถิ่นอีสาน",
      problem: "เยาวชนขาดความสนใจในวัฒนธรรมท้องถิ่น ข้อมูลกระจัดกระจาย",
      approach: "ใช้ AR สแกนสถานที่สำคัญ แสดงเรื่องราวประวัติศาสตร์และวัฒนธรรม 3 มิติ",
      targetGroup: "เยาวชนและนักท่องเที่ยวในภาคอีสาน",
      expectedOutcome: "เยาวชนสนใจวัฒนธรรมท้องถิ่นมากขึ้น เกิดการอนุรักษ์",
      resources: "Unity, ARCore/ARKit, Blender 3D, Firebase, ทีมพัฒนา 6 คน",
      timeline: "มกราคม - มีนาคม",
      status: "approved", projectId: projects[3].id, authorId: allStudents[18].id,
    },
    {
      title: "FarmSmart — ระบบให้คำปรึกษาการเกษตรอัจฉริยะ",
      problem: "เกษตรกรขาดการเข้าถึงข้อมูลที่ทันสมัย พยากรณ์ผลผลิตไม่แม่นยำ",
      approach: "LINE Bot + AI วิเคราะห์สภาพดิน/อากาศ แนะนำการปลูกพืชที่เหมาะสม",
      targetGroup: "เกษตรกรในภาคอีสาน",
      expectedOutcome: "เกษตรกรเข้าถึงข้อมูลง่ายขึ้น ผลผลิตดีขึ้น",
      resources: "LINE Messaging API, Python, TensorFlow, OpenWeather API, ทีมพัฒนา 6 คน",
      timeline: "มกราคม - มีนาคม",
      status: "approved", projectId: projects[4].id, authorId: allStudents[24].id,
    },
  ];
  await prisma.innovationProposal.createMany({ data: proposalData });
  console.log("Created 5 innovation proposals.");

  // ============ INNOVATIONS (showcase, 5) ============
  const innovationTitles = [
    "EduQuest — แอปเกมจำลองสถานการณ์เพื่อการเรียนรู้",
    "PeerTutor AI — ระบบติวเตอร์อัจฉริยะแบบเพื่อนช่วยเพื่อน",
    "GreenCampus — แพลตฟอร์มจัดการขยะอัจฉริยะ",
    "CultureLens AR — แอปเรียนรู้วัฒนธรรมท้องถิ่นด้วย AR",
    "FarmSmart — ระบบให้คำปรึกษาการเกษตรอัจฉริยะ",
  ];
  const innovCategories = ["education", "education", "environment", "culture", "agriculture"];
  const innovDescriptions = [
    "แอปพลิเคชันเกมจำลองสถานการณ์ที่ใช้ Gamification และ Scenario-Based Learning ช่วยเพิ่มแรงจูงใจและผลการเรียนรู้ของนักศึกษา",
    "ระบบจับคู่ผู้เรียนกับเพื่อนติวเตอร์พร้อม AI Chatbot ช่วยให้นักศึกษาเข้าถึงการช่วยเหลือได้ง่ายและสะดวก",
    "แพลตฟอร์มจัดการขยะอัจฉริยะด้วย IoT Sensor แอปแจ้งเตือน และระบบ Reward ช่วยลดปัญหาขยะในมหาวิทยาลัย",
    "แอปพลิเคชัน Augmented Reality เรียนรู้วัฒนธรรมท้องถิ่นอีสานผ่านการสแกนสถานที่สำคัญ แสดงผล 3 มิติ",
    "LINE Bot อัจฉริยะวิเคราะห์สภาพดินและอากาศ ให้คำแนะนำการปลูกพืชที่เหมาะสมแก่เกษตรกรอีสาน",
  ];
  const innovVotes = [24, 28, 20, 26, 22];

  const innovations = [];
  for (let i = 0; i < 5; i++) {
    const innov = await prisma.innovation.create({
      data: {
        title: innovationTitles[i],
        description: innovDescriptions[i],
        category: innovCategories[i],
        projectId: projects[i].id,
        authorId: allStudents[ownerIndices[i]].id,
        votes: innovVotes[i],
      },
    });
    innovations.push(innov);
  }
  console.log(`Created ${innovations.length} innovations.`);

  // Innovation votes (some from students)
  const voteData: { userId: string; innovationId: string }[] = [];
  for (const innov of innovations) {
    // Each innovation gets votes from random students
    for (let s = 0; s < 20; s++) {
      voteData.push({ userId: allStudents[s].id, innovationId: innov.id });
    }
  }
  await prisma.innovationVote.createMany({ data: voteData });
  console.log(`Created innovation votes.`);

  // Innovation comments
  const innovComments = [
    { innovationId: innovations[0].id, authorId: experts[0].id, content: "นวัตกรรมมีความคิดสร้างสรรค์สูง Gamification ออกแบบได้ดีมาก" },
    { innovationId: innovations[0].id, authorId: allStudents[6].id, content: "เจ๋งมากครับ! อยากลองใช้จริง" },
    { innovationId: innovations[1].id, authorId: experts[1].id, content: "ระบบ AI Matching ทำได้ดี มีศักยภาพในการพัฒนาต่อ" },
    { innovationId: innovations[1].id, authorId: instructor.id, content: "ผลงานยอดเยี่ยม ทีม Smart Learning Squad ทำได้ดีมากครับ" },
    { innovationId: innovations[2].id, authorId: experts[2].id, content: "การผสมผสาน IoT กับแอปทำได้ลงตัว มีประโยชน์ต่อสิ่งแวดล้อมจริง" },
    { innovationId: innovations[3].id, authorId: experts[3].id, content: "AR มีคุณภาพสูง เนื้อหาวัฒนธรรมครบถ้วน น่าชื่นชม" },
    { innovationId: innovations[3].id, authorId: allStudents[0].id, content: "สุดยอดครับ! โมเดล 3D สวยมาก" },
    { innovationId: innovations[4].id, authorId: experts[4].id, content: "ตอบโจทย์ความต้องการของเกษตรกรได้ดี LINE Bot ใช้งานง่าย" },
    { innovationId: innovations[4].id, authorId: allStudents[25].id, content: "ดีมากค่ะ เกษตรกรที่บ้านบอกว่าใช้งานง่ายจริง" },
  ];
  await prisma.innovationComment.createMany({ data: innovComments });
  console.log(`Created ${innovComments.length} innovation comments.`);

  // ============ RESOURCES (10) ============
  const resourcesData = [
    { title: "คู่มือการใช้รูปแบบ CoP-PBL-uL", type: "document", url: "/resources/cop-pbl-ul-guide.pdf", category: "learning", uploaderId: instructor.id, downloads: 30, createdAt: new Date("2026-01-05") },
    { title: "เอกสารประกอบ: แนวคิด CoP", type: "document", url: "/resources/cop-concept.pdf", category: "academic", uploaderId: instructor.id, downloads: 28, createdAt: new Date("2026-01-05") },
    { title: "วิดีโอ: Design Thinking 101", type: "video", url: "https://example.com/design-thinking-101", category: "learning", uploaderId: instructor.id, downloads: 26, createdAt: new Date("2026-01-08") },
    { title: "Template: ข้อเสนอโครงการนวัตกรรม", type: "template", fileUrl: "/resources/innovation-proposal-template.docx", category: "academic", uploaderId: instructor.id, downloads: 30, createdAt: new Date("2026-01-10") },
    { title: "ตัวอย่างนวัตกรรม: แอป ChatGPT ในห้องเรียน", type: "document", url: "/resources/chatgpt-classroom.pdf", category: "innovation", uploaderId: allStudents[0].id, downloads: 22, createdAt: new Date("2026-01-20") },
    { title: "บทความ: PBL Best Practices", type: "document", url: "/resources/pbl-best-practices.pdf", category: "research", uploaderId: allStudents[6].id, downloads: 19, createdAt: new Date("2026-01-25") },
    { title: "เอกสาร: เทคนิคการนำเสนอผลงาน", type: "document", url: "/resources/presentation-techniques.pdf", category: "learning", uploaderId: allStudents[11].id, downloads: 24, createdAt: new Date("2026-02-01") },
    { title: "วิดีโอ: สอนใช้ Figma เบื้องต้น", type: "video", url: "https://example.com/figma-tutorial", category: "technology", uploaderId: allStudents[20].id, downloads: 18, createdAt: new Date("2026-02-05") },
    { title: "Template: รายงานความก้าวหน้าโครงการ", type: "template", fileUrl: "/resources/progress-report-template.docx", category: "academic", uploaderId: instructor.id, downloads: 25, createdAt: new Date("2026-02-10") },
    { title: "คู่มือ: การเขียน Business Model Canvas", type: "document", url: "/resources/bmc-guide.pdf", category: "innovation", uploaderId: allStudents[16].id, downloads: 21, createdAt: new Date("2026-02-15") },
  ];
  for (const r of resourcesData) {
    await prisma.resource.create({ data: { ...r, description: `${r.title} - ทรัพยากรสำหรับ CoP-PBL u-Learning` } });
  }
  console.log(`Created ${resourcesData.length} resources.`);

  // ============ ASSESSMENTS ============
  // 3 types matching assessment-definitions.ts
  const expertModelItems = JSON.stringify([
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
  ]);

  const innovScoringItems = JSON.stringify([
    { id: 1, text: "ความคิดริเริ่มสร้างสรรค์ (Creativity & Originality)", section: "ผลคะแนนนวัตกรรม" },
    { id: 2, text: "ความเป็นไปได้ในการนำไปใช้จริง (Feasibility)", section: "ผลคะแนนนวัตกรรม" },
    { id: 3, text: "การออกแบบและพัฒนา (Design & Development)", section: "ผลคะแนนนวัตกรรม" },
    { id: 4, text: "คุณภาพของนวัตกรรม (Quality of Innovation)", section: "ผลคะแนนนวัตกรรม" },
    { id: 5, text: "การนำเสนอผลงาน (Presentation)", section: "ผลคะแนนนวัตกรรม" },
    { id: 6, text: "ความสามารถในการแก้ปัญหา (Problem-Solving Ability)", section: "ผลคะแนนนวัตกรรม" },
    { id: 7, text: "การทำงานเป็นทีม (Teamwork)", section: "ผลคะแนนนวัตกรรม" },
    { id: 8, text: "การใช้เทคโนโลยีในการพัฒนา (Technology Utilization)", section: "ผลคะแนนนวัตกรรม" },
  ]);

  const studentOpinionItems = JSON.stringify([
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
  ]);

  const expertAssessment = await prisma.assessment.create({
    data: { type: "expert_model", title: "แบบประเมินความเหมาะสมของรูปแบบ", items: expertModelItems },
  });
  const innovAssessment = await prisma.assessment.create({
    data: { type: "innovation_scoring", title: "แบบประเมินผลคะแนนนวัตกรรม", items: innovScoringItems },
  });
  const opinionAssessment = await prisma.assessment.create({
    data: { type: "student_opinion", title: "แบบประเมินความคิดเห็นต่อรูปแบบ", items: studentOpinionItems },
  });
  console.log("Created 3 assessments.");

  // ============ ASSESSMENT RESPONSES ============
  const allResponses: {
    assessmentId: string;
    respondentId: string;
    targetId: string | null;
    scores: string;
    comment: string | null;
  }[] = [];

  // --- Expert Model: 5 experts, 12 items each ---
  // Exact scores from research data [E1,E2,E3,E4,E5] per item
  const expertScoresByItem = [
    [5, 5, 4, 5, 5], // item 1
    [5, 4, 5, 5, 4], // item 2
    [4, 5, 5, 4, 5], // item 3
    [5, 5, 4, 5, 4], // item 4
    [5, 4, 5, 5, 5], // item 5
    [4, 5, 4, 5, 5], // item 6
    [5, 4, 5, 4, 5], // item 7
    [5, 5, 5, 4, 5], // item 8
    [4, 5, 4, 5, 4], // item 9
    [5, 4, 5, 5, 5], // item 10
    [4, 5, 5, 4, 5], // item 11
    [5, 4, 4, 5, 5], // item 12
  ];
  const expertComments = [
    "รูปแบบมีความสมบูรณ์ดี หลักการชัดเจน องค์ประกอบเหมาะสม",
    "ภาพรวมดีมาก ควรเพิ่มรายละเอียดในส่วนการวัดผลเพิ่มเติม",
    "กรอบแนวคิดชัดเจน กระบวนการเป็นระบบ แนะนำให้เพิ่มกิจกรรม Reflection",
    "องค์ประกอบครบถ้วน ความสัมพันธ์ระหว่างส่วนต่างๆ เหมาะสม",
    "รูปแบบมีคุณภาพสูง สามารถนำไปใช้ได้จริง",
  ];
  for (let e = 0; e < 5; e++) {
    const scores = expertScoresByItem.map((row) => row[e]);
    allResponses.push({
      assessmentId: expertAssessment.id,
      respondentId: experts[e].id,
      targetId: null,
      scores: JSON.stringify(scores),
      comment: expertComments[e],
    });
  }

  // --- Innovation Scoring: 5 experts evaluate 30 students (8 items) ---
  // Group means per criterion
  const innovGroupMeans = [
    [4.60, 4.20, 4.40, 4.20, 4.40, 4.60, 4.80, 4.40], // G001
    [4.80, 4.60, 4.40, 4.60, 4.20, 4.40, 4.60, 4.80], // G002
    [4.40, 4.00, 4.20, 4.00, 4.60, 4.40, 4.80, 4.20], // G003
    [4.80, 3.80, 4.60, 4.40, 4.80, 4.20, 4.40, 4.60], // G004
    [4.60, 4.80, 4.20, 4.40, 4.00, 4.60, 4.60, 4.40], // G005
  ];

  // Helper: generate score for a position given target mean (5 evaluators)
  function scoreForMean(mean: number, position: number): number {
    const total = Math.round(mean * 5);
    if (total >= 20) {
      const numFives = total - 20;
      return position < numFives ? 5 : 4;
    } else {
      const numThrees = 20 - total;
      if (position >= 5 - numThrees) return 3;
      return 4;
    }
  }

  for (let g = 0; g < 5; g++) {
    const members = groupMembers[g];
    for (let m = 0; m < 6; m++) {
      for (let e = 0; e < 5; e++) {
        const scores = innovGroupMeans[g].map((mean) =>
          scoreForMean(mean, (e + m) % 5)
        );
        allResponses.push({
          assessmentId: innovAssessment.id,
          respondentId: experts[e].id,
          targetId: allStudents[members[m]].id,
          scores: JSON.stringify(scores),
          comment: null,
        });
      }
    }
  }

  // --- Student Opinion: 30 students, 15 items ---
  // Number of 5s per item (rest are 4s) to approximate target means
  const numFivesPerItem = [16, 18, 14, 4, 20, 22, 16, 18, 20, 16, 12, 14, 16, 20, 18];
  const studentComments = [
    "ได้เรียนรู้เยอะมาก ประทับใจกิจกรรม CoP ข้ามมหาวิทยาลัย",
    "ระบบใช้งานง่าย อยากให้มีกิจกรรมแบบนี้อีก",
    "การทำโครงการจริงช่วยพัฒนาทักษะได้ดีมาก",
    "เพื่อนต่างมหาวิทยาลัยมีมุมมองที่น่าสนใจ",
    "อยากให้เพิ่มเวลาในการทำกิจกรรมมากกว่านี้",
  ];

  for (let s = 0; s < 30; s++) {
    const scores = numFivesPerItem.map((nf, i) =>
      (s + i * 7) % 30 < nf ? 5 : 4
    );
    allResponses.push({
      assessmentId: opinionAssessment.id,
      respondentId: allStudents[s].id,
      targetId: null,
      scores: JSON.stringify(scores),
      comment: s < 5 ? studentComments[s] : null,
    });
  }

  // Batch insert all assessment responses
  await prisma.assessmentResponse.createMany({ data: allResponses });
  console.log(`Created ${allResponses.length} assessment responses.`);

  // ============ NOTIFICATIONS ============
  const notifTemplates = [
    { title: "กระทู้ใหม่", message: "อาจารย์ปิยะนันท์ โพสต์กระทู้ใหม่: \"สรุปบทเรียน: ประสบการณ์ข้ามมหาวิทยาลัยที่ดีที่สุด\"", type: "forum", read: false, createdAt: new Date("2026-03-28T14:30:00") },
    { title: "โครงการเสร็จสิ้น", message: "กลุ่ม Future Builders นำเสนอผลงาน FarmSmart เสร็จสิ้น", type: "project", read: true, createdAt: new Date("2026-03-26T10:15:00") },
    { title: "ผลการประเมิน", message: "คุณได้รับคะแนนประเมินนวัตกรรม: 4.45/5.00", type: "assessment", read: true, createdAt: new Date("2026-03-25T16:00:00") },
    { title: "ประกาศ", message: "เริ่มการนำเสนอผลงานนวัตกรรม วันที่ 25-26 มีนาคม", type: "announcement", read: true, createdAt: new Date("2026-03-25T09:00:00") },
    { title: "ตอบกลับกระทู้", message: "รัตนาภรณ์ ตอบกลับกระทู้ \"เตรียมนำเสนอผลงาน: ขอคำแนะนำ\"", type: "forum", read: true, createdAt: new Date("2026-03-20T11:30:00") },
    { title: "ประกาศใหม่", message: "กำหนดการนำเสนอผลงาน: วันที่ 25-26 มีนาคม ผ่าน Zoom", type: "announcement", read: true, createdAt: new Date("2026-03-15T14:00:00") },
    { title: "อัปเดตโครงการ", message: "กลุ่ม Smart Learning Squad อัปเดตความก้าวหน้า: 100%", type: "project", read: true, createdAt: new Date("2026-03-08T17:45:00") },
    { title: "ไฟล์ใหม่", message: "วรากร แชร์ไฟล์ใหม่: \"PeerTutor_Demo.pdf\"", type: "resource", read: true, createdAt: new Date("2026-03-05T09:20:00") },
    { title: "ประกาศ", message: "ส่งรายงานความก้าวหน้าภายใน 8 มีนาคม", type: "announcement", read: true, createdAt: new Date("2026-03-01T08:00:00") },
    { title: "กระทู้ใหม่", message: "วรรณิศา โพสต์กระทู้ใหม่: \"เคล็ดลับ Design Thinking สำหรับมือใหม่\"", type: "forum", read: true, createdAt: new Date("2026-02-20T13:15:00") },
  ];

  // Create notifications for all students
  const allNotifs: { userId: string; title: string; message: string; type: string; read: boolean; createdAt: Date }[] = [];
  for (const student of allStudents) {
    for (const tmpl of notifTemplates) {
      allNotifs.push({ userId: student.id, ...tmpl });
    }
  }
  // Also for instructor
  for (const tmpl of notifTemplates) {
    allNotifs.push({ userId: instructor.id, ...tmpl });
  }
  await prisma.notification.createMany({ data: allNotifs });
  console.log(`Created ${allNotifs.length} notifications.`);

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
