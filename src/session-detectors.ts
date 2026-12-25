export type SessionContext = {
  securityLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  reason?: string;
};

export function detectSessionContext(
  fileSize?: number,
  fileType?: string,
  userPreference?: string
): SessionContext {
  // User preference takes priority
  if (userPreference) {
    return { 
      securityLevel: userPreference as any, 
      reason: 'User defined' 
    };
  }
  
  // File type based detection
  if (fileType) {
    const extension = fileType.toLowerCase();
    if (['txt', 'log', 'tmp', 'temp'].includes(extension)) {
      return { securityLevel: 'LOW', reason: 'Non-sensitive file type' };
    }
    if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'png', 'jpg', 'mp3'].includes(extension)) {
      return { securityLevel: 'MEDIUM', reason: 'Standard document/media file' };
    }
    if (['db', 'key', 'pem', 'sql', 'env'].includes(extension)) {
      return { securityLevel: 'HIGH', reason: 'Sensitive file type' };
    }
  }
  
  // Size based fallback
  if (fileSize) {
    if (fileSize < 1024 * 1024) { // < 1MB
      return { securityLevel: 'LOW', reason: 'Small file size' };
    }
    if (fileSize < 10 * 1024 * 1024) { // < 10MB
      return { securityLevel: 'MEDIUM', reason: 'Medium file size' };
    }
    return { securityLevel: 'HIGH', reason: 'Large file size' };
  }
  
  // Default
  return { securityLevel: 'MEDIUM', reason: 'Default security level' };
}