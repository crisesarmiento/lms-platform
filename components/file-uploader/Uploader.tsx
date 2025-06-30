"use client";

import { useCallback } from "react";
import { FileRejection, useDropzone } from "react-dropzone";
import { Card, CardContent } from "../ui/card";
import { cn } from "@/lib/utils";
import { RenderEmptyState, RenderErrorState } from "./RenderState";
import { toast } from "sonner";
import { useState } from "react";
import { v4 as uuidv4 } from "uuid";

interface UploaderState {
  id: string | null;
  file: File | null;
  uploading: boolean;
  progress: number;
  key?: string;
  isDeleting: boolean;
  error: boolean;
  objectUrl?: string;
  fileType: "image" | "video";
}

export function Uploader() {
  const [file, setFile] = useState<UploaderState>({
    id: null,
    file: null,
    uploading: false,
    progress: 0,
    key: undefined,
    isDeleting: false,
    error: false,
    fileType: "image",
  });

  async function uploadFile(file: File) {
    setFile((prev) => ({
      ...prev,
      uploading: true,
      progress: 0,
    }));
    try {
      const presignedResponse = await fetch("/api/s3/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          size: file.size,
          isImage: true,
        }),
      });

      if (!presignedResponse.ok) {
        toast.error("Failed to get presigned URL");
        setFile((prev) => ({
          ...prev,
          uploading: false,
          progress: 0,
          error: true,
        }));
        return;
      }

      const { presignedUrl, key } = await presignedResponse.json();

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const progress = (event.loaded / event.total) * 100;
            setFile((prev) => ({
              ...prev,
              progress: Math.round(progress),
            }));
          }
        };
        xhr.onload = () => {
          if (xhr.status === 200 || xhr.status === 204) {
            setFile((prev) => ({
              ...prev,
              uploading: false,
              progress: 100,
              key,
            }));

            toast.success("File uploaded successfully");
            resolve();
          } else {
            toast.error("Failed to upload file");
            reject(new Error("Failed to upload file"));
          }
        };
        xhr.onerror = () => {
          toast.error("Failed to upload file");
          reject(new Error("Failed to upload file"));
        };

        xhr.open("PUT", presignedUrl);
        xhr.setRequestHeader("Content-Type", file.type);
        xhr.send(file);
      });
    } catch (error) {
      toast.error("Failed to upload file");
      setFile((prev) => ({
        ...prev,
        progress: 0,
        error: true,
        uploading: false,
      }));
    }
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setFile({
        id: uuidv4(),
        file: file,
        uploading: false,
        progress: 0,
        isDeleting: false,
        error: false,
        fileType: "image",
        objectUrl: URL.createObjectURL(file),
      });

      uploadFile(file);
    }
  }, []);

  const rejectedFiles = useCallback((rejectedFiles: FileRejection[]) => {
    if (rejectedFiles.length) {
      const tooManyFiles = rejectedFiles.find(
        (rejection) => rejection.errors[0].code === "too-many-files"
      );
      const tooLargeFiles = rejectedFiles.filter(
        (rejection) => rejection.errors[0].code === "file-too-large"
      );
      const invalidFiles = rejectedFiles.filter(
        (rejection) => rejection.errors[0].code === "file-invalid-type"
      );

      if (tooManyFiles) {
        toast.error("Too many files selected, max 1 file");
      }
      if (tooLargeFiles) {
        toast.error("File exceeds the maximum size of 5mb");
      }
      if (invalidFiles) {
        toast.error("Invalid file type, only images are allowed");
      }
    }
  }, []);

  const renderContent = () => {
    if (file.uploading) {
      return <h1>Uploading...</h1>;
    }

    if (file.error) {
      return <RenderErrorState />;
    }

    if (file.objectUrl) {
      return <h1>File uploaded successfully</h1>;
    }

    return <RenderEmptyState isDragActive={isDragActive} />;
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": ["image/jpeg", "image/png"] },
    maxFiles: 1,
    multiple: false,
    maxSize: 5 * 1024 * 1024, // 5mb calculation
    onDropRejected: (fileRejections) => {
      rejectedFiles(fileRejections);
    },
  });

  return (
    <Card
      {...getRootProps()}
      className={cn(
        "relative border-2 border-dashed transition-colors duration-200  ease-in-out w-full h-64",
        isDragActive
          ? "border-primary bg-primary/10 border-solid"
          : "border-border hover:border-primary"
      )}
    >
      <CardContent className="flex items-center justify-center h-full w-full p-4">
        <input {...getInputProps()} />
        {renderContent()}
      </CardContent>
    </Card>
  );
}
