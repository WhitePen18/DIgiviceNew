# Digivice New — Design Brainstorm

## Three stylistic approaches

### Theme Name: Pocket Observatory
Very Brief Intro: เกมสัตว์เลี้ยงดิจิทัลที่ทำให้เครื่องพกพาดูเหมือนกล่องสังเกตการณ์ขนาดเล็ก ใช้พื้นผิวพลาสติกอุ่น สีหมึกเข้ม และแสงหน้าจอสีฟ้าเพื่อความรู้สึกของของเล่นสะสมยุคใหม่
Probability: 0.07

### Theme Name: Arcade Signal
Very Brief Intro: อินเทอร์เฟซเสมือนเครื่องเกมอาร์เคดจิ๋วที่กระฉับกระเฉง ใช้สีตัดแรง เส้นสแกน และจังหวะตอบสนองเร็ว เหมาะกับการฝึกและมินิเกมที่เน้นคะแนน
Probability: 0.03

### Theme Name: Field Journal
Very Brief Intro: สมุดบันทึกนักสำรวจดิจิทัลที่เล่าเรื่องการเติบโตของมอนสเตอร์ผ่านกระดาษโน้ต แสตมป์ และแผนที่ เหมาะกับประสบการณ์ที่เน้นการสะสมและความผูกพัน
Probability: 0.05

## Chosen direction: Pocket Observatory

### Design Movement
Neo-retro industrial toy design ผสม editorial interface แบบอุปกรณ์สำรวจภาคสนาม ให้ความรู้สึกเป็นเครื่องเล่นที่หยิบจับได้จริง ไม่ใช่แดชบอร์ดเว็บทั่วไป

### Core Principles
1. **Tactile first:** ปุ่มและแผงข้อมูลต้องดูเหมือนชิ้นส่วนบนเครื่องจริง มีขอบ พลาสติก และเงาที่บอกลำดับชั้นชัดเจน
2. **Playful utility:** ข้อมูลสถานะต้องอ่านเร็ว แต่ทุกค่ามีตัวละคร สี และคำสั้น ๆ ทำให้รู้สึกว่ากำลังดูแลสิ่งมีชีวิต
3. **Asymmetric hardware layout:** ใช้ซ้ายเป็นห้องเลี้ยงดูขนาดใหญ่ ขวาเป็นแผงควบคุมแบบคอนโซล แทนการจัดทุกอย่างไว้กึ่งกลางเท่ากัน
4. **Earned color:** สีฟ้าเครื่องมือเป็นสีหลัก ส่วนสีส้มจะสงวนไว้สำหรับการกระทำและสัญญาณสำคัญ เพื่อให้ทุก interaction รู้สึกมีน้ำหนัก

### Color Philosophy
พื้นหลังใช้สีงาช้างอมเทาเหมือนพลาสติกของเล่นที่ผ่านการใช้งาน และใช้หมึก navy เป็นโครงสร้างที่มั่นคง สี signature คือ **Signal Cobalt (#2F66F6)** ให้ความรู้สึกเป็นแสงจากจอ LCD รุ่นเก่า ขณะที่ **Action Tangerine (#FF7B38)** ทำหน้าที่เป็นพลังงานและรางวัล ไม่ใช้ gradient ม่วงหรือ black-box neon ที่ทำให้เครื่องดูเหมือนแอปไซไฟทั่วไป

### Layout Paradigm
หน้าจอหลักจัดเป็นเครื่องแนวนอนแบบ split-shell: แผงจอเลี้ยงดูขนาดใหญ่เยื้องซ้ายเล็กน้อย มีสถานะอยู่ที่ขอบบน และแผงคำสั่งแนวตั้งด้านขวา ปุ่มการกระทำเป็นแถบเตี้ย ๆ ต่อกันเหมือนแผงปุ่มจริง ส่วนบันทึกเหตุการณ์ไหลเป็น log rail ด้านล่าง ไม่ใช้ hero หรือ dashboard card ที่เรียงสมมาตรเต็มหน้า

### Signature Elements
1. ขอบคอนโซลแบบ **double-outline bezel** และมุมตัดเล็ก ๆ ที่ใช้ซ้ำกับป้าย stage และกล่องมินิเกม
2. แถบ **signal ticks** แนวนอนที่แสดงค่า hunger, strength และการซิงก์เวลาแบบมองครั้งเดียวรู้เรื่อง
3. **Caretaker log strip** ที่เลื่อนข้อความสั้น ๆ แบบเครื่องบันทึกภาคสนาม เช่น “FEED REGISTERED” และ “TRAINING COMPLETE”

### Interaction Philosophy
ทุก action ต้องให้ผลตอบสนองสามชั้น: ปุ่มกดลงด้วย transform สั้น ๆ, ค่าบนเครื่องเปลี่ยนทันที, และ log บันทึกเหตุการณ์ด้วยข้อความเฉพาะ การกระทำที่ต้องคิด เช่น Lights Out และการฝึก จะมีสถานะ disabled ที่อธิบายเหตุผลแทนการเงียบหาย

### Animation
ใช้การขยับแบบเครื่องกล: ปุ่มตอบสนองภายใน 160ms, panel เปิดด้วย slide สั้น ๆ ไม่เกิน 240ms, sprite หายใจด้วยการขยับขึ้นลง 2–3px และ bounce ตอนให้อาหาร มินิเกมใช้ไฟกระพริบหนึ่งรอบเมื่อชนะ และต้องเคารพ `prefers-reduced-motion` โดยลด animation เหลือ crossfade

### Typography System
หัวข้อใช้ **Space Grotesk** น้ำหนัก 700–800 เพื่อให้คำสั่งดูเหมือน label บนอุปกรณ์ ส่วนข้อความอ่านใช้ **DM Sans** น้ำหนัก 400–600 และตัวเลขสถานะใช้ **IBM Plex Mono** น้ำหนัก 600 เพื่อทำให้ค่าต่าง ๆ ดูเป็นข้อมูลจากเครื่องจริง ลำดับชั้นคือ eyebrow 11px uppercase + tracking, title 28–44px, section 13–16px, body 13–15px, telemetry 12px monospace

### Brand Essence
เครื่องเลี้ยงดิจิทัลสำหรับคนที่อยากเห็นการดูแลกลายเป็นการผจญภัยเล็ก ๆ ในทุกวัน แตกต่างด้วยการผสานความรู้สึกของของเล่นพกพากับข้อมูลที่อ่านง่าย

Personality: tactile, optimistic, observant

### Brand Voice
หัวข้อและ CTA ต้องสั้น ชัด และมีศัพท์จากเครื่องมือ เช่น “KEEP THE SIGNAL ALIVE” และ “RUN A TRAINING LOOP” หลีกเลี่ยง filler อย่าง “Welcome to our website” หรือ “Get started today”

Example lines:
- “Your partner is waiting for a signal.”
- “One clean feed. One step closer to evolution.”

### Wordmark & Logo
โลโก้เป็นสัญลักษณ์รูปวงแหวนสัญญาณที่มีเขี้ยวเล็กสี่ด้านและช่องกลางเป็น pixel eye ใช้เป็น favicon และ badge บนตัวเครื่อง ห้ามใช้ชื่อแบรนด์พิมพ์ด้วยฟอนต์ธรรมดาแทน mark

### Signature Brand Color
**Signal Cobalt — `#2F66F6`** เป็นสีที่ต้องจดจำได้ทันทีว่าเป็นระบบสัญญาณของ Digivice New ใช้กับจอ สถานะ active และเส้นนำสายตาเท่านั้น

## Build guardrails

เกมจะเป็น functional browser game ใน React + Babylon.js โดยมี mock sprite sheet แบบ local/generated asset, ระบบ state ของ virtual pet, offline catch-up แบบจำลองจากเวลาที่บันทึกใน localStorage, feed/train/clean/lights out, mini training loop และ evolution path Rookie → Champion พร้อมโหมด `?demo` สำหรับ visual verification. จะไม่อ้างว่าเป็น Digimon ที่เป็นเครื่องหมายการค้าในเนื้อหาเกม และจะใช้ชื่อมอนสเตอร์ mock ของโครงการเอง.

## Style Decisions

- The habitat screen must read as an active cobalt LCD chamber, with signal ticks, telemetry labels, scan texture, and a visible partner silhouette even while generated assets are still loading.
- The signal-ring / pixel-eye emblem appears in the header and as a stamped badge inside the command console; the wordmark is not the only brand cue.
- Signal Cobalt is reserved for active system signal, screen light, selected state, and guidance lines. Action Tangerine is reserved for actions, rewards, and checkpoint progress.
