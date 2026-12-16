import axios from "axios";

const CLOUD = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const PRESET_IMAGEN = import.meta.env.VITE_CLOUDINARY_PRESET_IMAGEN;
const PRESET_VIDEO = import.meta.env.VITE_CLOUDINARY_PRESET_VIDEO;

export const subirArchivo = async (archivo, onProgreso) => {
  const esVideo = archivo.type.startsWith("video/");
  const tipo = esVideo ? "video" : "image";

  const formData = new FormData();
  formData.append("file", archivo);
  formData.append("upload_preset", esVideo ? PRESET_VIDEO : PRESET_IMAGEN);

  const respuesta = await axios.post(
    `https://api.cloudinary.com/v1_1/${CLOUD}/${tipo}/upload`,
    formData,
    {
      onUploadProgress: (e) => {
        if (e.total) onProgreso?.(Math.round((e.loaded * 100) / e.total));
      },
    },
  );

  return { tipo, url: respuesta.data.secure_url, bytes: respuesta.data.bytes };
};