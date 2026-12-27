// ปุ่มที่กดได้ทันทีแม้อีกนิ้วคุมจอยอยู่: 'click' บนมือถือส่งให้เฉพาะนิ้วแรก และหายไปถ้าปุ่มถูกสร้างใหม่ระหว่างกด จึงใช้ pointerdown
// click ที่ detail 0 = คีย์บอร์ด / element.click() ยังใช้ได้
export function press(e, f) { e.style.touchAction = 'none'; e.addEventListener('touchstart', v => v.preventDefault(), { passive: false }); /* ไม่ให้มีคลิกตามหลังไปโดนปุ่มที่เพิ่งโผล่ */ e.onpointerdown = v => { if (v.button > 0) return; v.preventDefault(); f(v); }; e.onclick = v => { if (v.detail === 0) f(v); }; return e; }
