import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  File as FileIcon,
  X,
  FileText,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";
import { processFile } from "../utils/fileUtils";
import { toast } from "react-hot-toast";

export default function FileUploader({ onFileProcessed, onFileRemoved }) {
  const [fileData, setFileData] = useState(null);
  const [processing, setProcessing] = useState(false);

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0]; // Solo permitimos un archivo por ahora para MVP
      if (!file) return;

      setProcessing(true);
      try {
        const processed = await processFile(file);
        setFileData(processed);
        if (onFileProcessed) {
          onFileProcessed(processed);
        }
        toast.success("Archivo procesado correctamente");
      } catch (error) {
        toast.error(error.message);
        console.error(error);
      } finally {
        setProcessing(false);
      }
    },
    [onFileProcessed],
  );

  const removeFile = (e) => {
    e.stopPropagation();
    setFileData(null);
    if (onFileRemoved) {
      onFileRemoved();
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
  });

  const getIcon = (type) => {
    if (type.includes("image"))
      return <ImageIcon className="h-8 w-8 text-purple-500" />;
    if (type.includes("pdf"))
      return <FileText className="h-8 w-8 text-red-500" />;
    return <FileIcon className="h-8 w-8 text-blue-500" />;
  };

  if (fileData) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              {getIcon(fileData.type)}
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900 truncate max-w-[200px]">
                {fileData.name}
              </h4>
              <p className="text-xs text-gray-500">
                {(fileData.size / 1024 / 1024).toFixed(2)} MB • {fileData.pages}{" "}
                página{fileData.pages !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <button
            onClick={removeFile}
            className="text-gray-400 hover:text-red-500 transition-colors p-1"
            title="Eliminar archivo"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {fileData.pages > 1 && (
          <div className="mt-3 bg-blue-50 text-blue-700 text-xs px-3 py-2 rounded-md">
            ✨ Detectamos <strong>{fileData.pages} páginas</strong> y
            actualizamos el precio.
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`
        relative rounded-lg border-2 border-dashed p-8 text-center cursor-pointer transition-all
        ${
          isDragActive
            ? "border-primary-500 bg-primary-50"
            : "border-gray-300 hover:border-primary-400 hover:bg-gray-50"
        }
        ${processing ? "opacity-50 pointer-events-none" : ""}
      `}
    >
      <input {...getInputProps()} />

      {processing ? (
        <div className="flex flex-col items-center justify-center py-4">
          <Loader2 className="h-10 w-10 text-primary-500 animate-spin mb-3" />
          <p className="text-sm font-medium text-gray-600">
            Procesando archivo...
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center">
          <div className="h-16 w-16 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mb-4">
            <Upload className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">
            {isDragActive ? "Suelta el archivo aquí" : "Sube tus archivos aquí"}
          </h3>
          <p className="mt-2 text-sm text-gray-500 max-w-xs mx-auto">
            Arrastra y suelta o haz clic para seleccionar
            <br />
            (PDF, DOCX, JPG, PNG hasta 50MB)
          </p>
        </div>
      )}
    </div>
  );
}
