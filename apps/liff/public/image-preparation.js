(() => {
  const supported = /^(image\/(jpeg|png|webp|heic|heif|heic-sequence|heif-sequence))$/i;
  const extension = /\.(jpe?g|png|webp|heic|heif)$/i;
  const heif = /^(image\/(heic|heif|heic-sequence|heif-sequence))$/i;
  let converterPromise;

  function loadConverter() {
    if (!converterPromise) converterPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/vendor/heic2any/heic2any.min.js';
      script.onload = () => typeof window.heic2any === 'function' ? resolve(window.heic2any) : reject(new Error('ไม่สามารถโหลดตัวแปลงภาพได้'));
      script.onerror = () => reject(new Error('ไม่สามารถโหลดตัวแปลงภาพได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'));
      document.head.appendChild(script);
    }).catch(error => { converterPromise = null; throw error; });
    return converterPromise;
  }

  function readImage(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
      image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('ไม่สามารถอ่านรูปภาพได้')); };
      image.src = url;
    });
  }

  async function prepare(file) {
    const type = (file.type || '').toLowerCase();
    if (!(supported.test(type) || (!type && extension.test(file.name || '')) || (type === 'application/octet-stream' && extension.test(file.name || '')))) {
      throw new Error('รองรับไฟล์ JPEG, PNG, WebP, HEIC และ HEIF');
    }
    if (file.size > 30 * 1024 * 1024) throw new Error('รูปมีขนาดเกิน 30 MB กรุณาเลือกภาพที่เล็กกว่า');
    let image;
    try {
      image = await readImage(file);
    } catch (error) {
      if (!(heif.test(type) || /\.(heic|heif)$/i.test(file.name || ''))) throw error;
      try {
        const convert = await loadConverter();
        let converted = await convert({ blob: file, toType: 'image/jpeg', quality: 0.9 });
        if (Array.isArray(converted)) converted = converted[0];
        image = await readImage(converted);
      } catch (_) {
        throw new Error('ไม่สามารถแปลงรูป HEIC/HEIF ได้ กรุณาลองภาพอื่นหรือแปลงเป็น JPEG ก่อน');
      }
    }
    const max = 1600, scale = Math.min(1, max / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('ไม่สามารถเตรียมรูปภาพได้ กรุณาลองใหม่');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let quality = .82, dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (dataUrl.length > 2650000 && quality > .45) { quality -= .1; dataUrl = canvas.toDataURL('image/jpeg', quality); }
    if (dataUrl.length > 2750000) throw new Error('รูปมีขนาดใหญ่เกินไป กรุณาเลือกภาพที่เล็กกว่า');
    return { mimeType: 'image/jpeg', base64: dataUrl.split(',')[1], dataUrl };
  }
  window.MDImage = { prepare };
})();
