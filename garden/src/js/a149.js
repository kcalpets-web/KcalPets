/* ===== a149 ผักไม่โตในเกมใหม่ (m102) =====
   cropTick ทำงานระหว่างสร้างเกาะ ตอนนั้น S.gt ยังเป็นเวลาจริง (วินาที epoch) → S.cday ≈ 1.2 ล้าน
   lockIsle ตั้ง S.gt=480 ใหม่ → dawnIdx() ≈ 0 < S.cday → steps ไม่เคยเป็นบวก ผักไม่โตตลอดไป
   แก้: ล็อกเกาะใหม่แล้วตั้ง S.cday ใหม่ · เซฟเก่าที่ S.cday ล้ำหน้าวันเกม → ดึงกลับมาเป็นวันนี้ */
{
const cdFix=()=>{try{if(!S||S.cday===undefined||S.creating)return false;const di=dawnIdx();if(S.cday>di+1){S.cday=di;save();return true}}catch(e){}return false};
{const l0=lockIsle;lockIsle=function(){const isNew=!!S.creating;const r=l0.apply(this,arguments);if(isNew){try{S.cday=dawnIdx();save()}catch(e){}}return r}}
setTimeout(cdFix,800);setInterval(cdFix,5000);
window.__g149={cdFix};
}
