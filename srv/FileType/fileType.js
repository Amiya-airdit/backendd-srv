const mimeType = {
    // Images
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/bmp': 'bmp',
    'image/tiff': 'tiff',
    'image/webp': 'webp',
    'image/svg+xml': 'svg',
  
    // Audio
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'audio/ogg': 'ogg',
    'audio/webm': 'webm',
    'audio/aac': 'aac',
    'audio/midi': 'midi',
    'audio/x-wav': 'wav',
  
    // Video
    'video/mp4': 'mp4',
    'video/ogg': 'ogv',
    'video/webm': 'webm',
    'video/x-msvideo': 'avi',
    'video/mpeg': 'mpeg',
    'video/quicktime': 'mov',
    'video/x-ms-wmv': 'wmv',
  
    // Documents
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-powerpoint': 'ppt',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
    'application/rtf': 'rtf',
  
    // Text
    'text/plain': 'txt',
    'text/html': 'html',
    'text/css': 'css',
    'text/csv': 'csv',
    'text/xml': 'xml',
    
    // Archives
    'application/zip': 'zip',
    'application/x-rar-compressed': 'rar',
    'application/x-7z-compressed': '7z',
    'application/gzip': 'gz',
    'application/x-tar': 'tar',
  
    // JSON & JavaScript
    'application/json': 'json',
    'application/javascript': 'js',
  
    // Other formats
    'application/octet-stream': 'bin',  // For binary files or unknown formats
    'application/x-www-form-urlencoded': 'form',
    'application/x-httpd-php': 'php',
    'application/x-sh': 'sh',
    'application/sql': 'sql',
    'application/x-csh': 'csh',
    'application/ld+json': 'jsonld',
    'application/x-bzip': 'bz',
    'application/x-bzip2': 'bz2',
    'application/x-iso9660-image': 'iso',
    'application/x-msdownload': 'exe',
    'application/x-dosexec': 'exe'
  };

  module.exports={
    mimeType
  }