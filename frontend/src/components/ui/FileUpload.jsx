import { useRef, useState } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';

const FileUpload = ({ file, onChange, accept = 'application/pdf' }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = (fileList) => {
    const selected = fileList?.[0];
    if (selected) onChange(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  if (file) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center gap-3">
          <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          <div className="text-left">
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {file.name}
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {(file.size / 1024).toFixed(0)} KB
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="rounded-full p-1.5 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          aria-label="Remove file"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragging
          ? 'border-purple-500 bg-purple-50 dark:bg-purple-500/5'
          : 'border-neutral-300 hover:border-purple-400 dark:border-neutral-700'
      }`}
    >
      <UploadCloud className="h-8 w-8 text-neutral-400" />
      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
        Drag & drop your resume, or click to browse
      </p>
      <p className="text-xs text-neutral-400">PDF only, up to 5MB</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
};

export default FileUpload;
