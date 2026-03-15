export interface CvDocumentProps {
  id?: number;
  storagePath: string;
  originalFilename: string;
  mimeType: string;
  fileSize: number;
  uploadedAt?: Date;
}

export class CvDocument {
  readonly id?: number;
  readonly storagePath: string;
  readonly originalFilename: string;
  readonly mimeType: string;
  readonly fileSize: number;
  readonly uploadedAt?: Date;

  constructor(props: CvDocumentProps) {
    this.id = props.id;
    this.storagePath = props.storagePath;
    this.originalFilename = props.originalFilename;
    this.mimeType = props.mimeType;
    this.fileSize = props.fileSize;
    this.uploadedAt = props.uploadedAt;
  }
}
