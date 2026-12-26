import api from '@/services/api';

/** Large photos are made smaller first, so uploads are quick and emails stay light. */
const shrink = async (file) => {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // PNG keeps transparency; photos become JPEG
    const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise((done) => canvas.toBlob(done, type, 0.85));
    return blob && blob.size < file.size ? new File([blob], file.name, { type }) : file;
  } catch {
    return file; // let the server judge it
  }
};

export default async function uploadPicture(file, onPercent) {
  const body = new FormData();
  body.append('image', await shrink(file));
  const { data } = await api.post('/admin/newsletter/image', body, {
    onUploadProgress: (e) => e.total && onPercent(Math.round((e.loaded / e.total) * 100)),
  });
  return data.url;
}
